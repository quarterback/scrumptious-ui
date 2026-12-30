#!/usr/bin/env node
// Generate color, font and type options that pass WCAG 2.2 AA by construction.
// The seed comes from the project, so the same project always gets the same options.
// Node 18 or later. No dependencies.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const HELP = `Usage: node style.cjs [options]

Prints three style options for this project: a light and dark palette, a font
pairing and a type scale. Every text and control color is checked against WCAG 2.2 AA.

  --name=NAME        Project name for the seed. Defaults to package.json "name",
                     then the folder name.
  --seed=TEXT        Use a different seed on purpose to get different options.
  --option=1|2|3     Print one option in the chosen format.
  --format=FORMAT    report (default), css, shadcn, tailwind, tokens or json.
  --source=SOURCE    any (default), fontshare or fontsource.
  --ground=MODE      Force the default ground: light, field or dark.
  --allow=LIST       Lift a ban the owner asked to lift: purple, cream.
  --help             Show this message.`;

// Seeded random numbers: FNV-1a hash into mulberry32.
function seeded(text) {
  let hash = 2166136261;
  for (const ch of text) { hash ^= ch.codePointAt(0); hash = Math.imul(hash, 16777619); }
  let state = hash >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const between = (rand, lo, hi) => lo + rand() * (hi - lo);
const pick = (rand, list) => list[Math.floor(rand() * list.length)];
const round = (value, places) => Number(value.toFixed(places));
const wrapHue = h => ((h % 360) + 360) % 360;

// OKLCH and sRGB conversions (Björn Ottosson's OKLab).
function oklabToLinear(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}
function linearToOklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
}
const encode = x => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const decode = x => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
function linearFromLch(L, C, H) {
  const h = (H * Math.PI) / 180;
  return oklabToLinear(L, C * Math.cos(h), C * Math.sin(h));
}
const inGamut = rgb => rgb.every(v => v >= -0.0001 && v <= 1.0001);
function maxChroma(L, H) {
  let lo = 0, hi = 0.4;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(linearFromLch(L, mid, H))) lo = mid; else hi = mid;
  }
  return lo;
}
function hexToLab(hex) {
  const n = parseInt(hex.slice(1), 16);
  return linearToOklab([n >> 16, (n >> 8) & 255, n & 255].map(v => decode(v / 255)));
}

// A color rounded to what the CSS will say, so every contrast figure is exact.
function color(L, C, H) {
  L = Math.min(1, Math.max(0, L));
  C = Math.min(Math.max(0, C), maxChroma(L, H));
  L = round(L, 3); C = Math.floor(C * 1000) / 1000; H = round(wrapHue(H), 1);
  while (C > 0 && !inGamut(linearFromLch(L, C, H))) C = round(C - 0.001, 3);
  const channels = linearFromLch(L, C, H).map(v => Math.round(Math.min(1, Math.max(0, encode(v))) * 255));
  const hex = '#' + channels.map(v => v.toString(16).padStart(2, '0')).join('');
  const [r, g, b] = channels.map(v => decode(v / 255));
  return { l: L, c: C, h: H, hex, lum: 0.2126 * r + 0.7152 * g + 0.0722 * b, oklch: `oklch(${L} ${C} ${H})` };
}
function contrast(a, b) {
  const [hi, lo] = a.lum > b.lum ? [a.lum, b.lum] : [b.lum, a.lum];
  return (hi + 0.05) / (lo + 0.05);
}
const passes = (fg, backs, target) => backs.every(bg => contrast(fg, bg) >= target);

// Walk lightness away from the backgrounds until the color passes against all of them.
function fit(hue, chromaShare, backs, target, darker) {
  const step = darker ? -0.002 : 0.002;
  for (let L = backs[0].l; L >= 0 && L <= 1; L += step) {
    const candidate = color(L, maxChroma(L, hue) * chromaShare, hue);
    if (passes(candidate, backs, target)) return candidate;
  }
  return color(darker ? 0 : 1, 0, hue);
}
// Lightness where a hue reaches its strongest color.
function cusp(hue) {
  let best = 0.6, most = 0;
  for (let L = 0.3; L <= 0.95; L += 0.01) {
    const c = maxChroma(L, hue);
    if (c > most) { most = c; best = L; }
  }
  return best;
}
// A fill strong enough to carry text in one of the two inks.
function fill(hue, shift, share, dark, light) {
  let L = Math.min(0.92, Math.max(0.36, cusp(hue) + shift));
  for (let i = 0; i < 400; i++) {
    const swatch = color(L, maxChroma(L, hue) * share, hue);
    const on = contrast(dark, swatch) >= contrast(light, swatch) ? dark : light;
    if (contrast(on, swatch) >= 4.5) return { fill: swatch, on };
    L += on === dark ? 0.004 : -0.004;
  }
  const swatch = color(0.25, maxChroma(0.25, hue) * share, hue);
  return { fill: swatch, on: light };
}

// Colors people already read as the generic AI look. Matches within this OKLab distance are rejected.
const STAPLES = {
  'indigo-500': '#6366f1', 'indigo-600': '#4f46e5', 'violet-500': '#8b5cf6', 'violet-600': '#7c3aed',
  'purple-500': '#a855f7', 'blue-500': '#3b82f6', 'blue-600': '#2563eb', 'sky-500': '#0ea5e9',
  'emerald-500': '#10b981', 'teal-500': '#14b8a6', 'rose-500': '#f43f5e', 'coral': '#ff6b6b',
  'terracotta': '#d97757', 'clay': '#c96442', 'slate-900': '#0f172a', 'zinc-900': '#18181b',
  'cream': '#faf7f2', 'paper': '#f5f0e8', 'solarized': '#fdf6e3', 'beige': '#f5f5dc',
};
const STAPLE_LAB = Object.entries(STAPLES).map(([name, hex]) => [name, hexToLab(hex)]);
function staple(swatch) {
  const lab = hexToLab(swatch.hex);
  // Near neutrals only clash when they are almost the same value. Brand colors clash from further away.
  const hit = STAPLE_LAB.find(([, other]) => Math.hypot(lab[0] - other[0], lab[1] - other[1], lab[2] - other[2]) <
    (Math.hypot(other[1], other[2]) < 0.05 ? 0.012 : 0.045));
  return hit && hit[0];
}
const isPurple = h => h >= 262 && h <= 318;
const isCream = s => s.l > 0.86 && s.h >= 45 && s.h <= 115 && s.c > 0.005 && s.c < 0.06;

function hueName(h) {
  const names = [[10, 'pink'], [40, 'red'], [70, 'orange'], [105, 'yellow'], [130, 'lime'], [165, 'green'],
    [195, 'teal'], [222, 'cyan'], [262, 'blue'], [290, 'violet'], [318, 'purple'], [345, 'magenta'], [361, 'pink']];
  return names.find(([limit]) => h < limit)[1];
}
function describe(s) {
  if (s.c < 0.02) return s.l > 0.94 ? 'near white' : s.l < 0.3 ? 'near black' : 'gray';
  const tone = s.l > 0.85 ? 'pale ' : s.l > 0.72 ? 'bright ' : s.l < 0.32 ? 'dark ' : s.l < 0.5 ? 'deep ' : s.c > 0.14 ? 'vivid ' : '';
  return tone + hueName(s.h);
}

// One theme from fixed choices, so the light and dark themes of an option match.
function theme(dark, groundSwatch, p) {
  const ground = groundSwatch;
  const surface = color(ground.l + (dark ? 0.05 : -0.035), ground.c + 0.006, ground.h);
  const backs = [ground, surface];
  const down = !dark;
  const ink = fit(p.inkHue, p.inkShare, backs, p.inkTarget, down);
  const inkMuted = fit(p.inkHue, p.inkShare * 1.3, backs, 5, down);
  const darkInk = dark ? color(0.2, 0.02, p.inkHue) : ink;
  const lightInk = dark ? ink : color(0.985, 0.008, p.inkHue);
  const primary = fill(p.primaryHue, p.primaryShift, p.primaryShare, darkInk, lightInk);
  const secondary = fill(p.secondaryHue, p.secondaryShift, p.secondaryShare, darkInk, lightInk);
  const link = fit(p.primaryHue, 1, backs, 4.6, down);
  const accentText = fit(p.secondaryHue, 1, backs, 4.6, down);
  const hairline = color(ground.l + (dark ? 0.1 : -0.1), ground.c, ground.h);
  const controlBorder = fit(p.inkHue, p.inkShare, backs, 3.2, down);
  const focusOptions = [secondary.fill, link, primary.fill, ink];
  const focus = focusOptions.find(c => passes(c, [ground, surface, primary.fill], 3)) ||
    focusOptions.find(c => passes(c, backs, 3)) || ink;
  const status = {};
  for (const [name, hue] of [['danger', 27], ['success', 150], ['warning', 75]]) {
    const tint = color(ground.l + (dark ? 0.06 : -0.025), 0.05, hue);
    const text = fit(hue, 1, [ground, surface, tint], 4.6, down);
    status[name] = { text, tint };
  }
  const danger = fill(27, 0, 1, darkInk, lightInk);
  const accentTint = color(ground.l + (dark ? 0.08 : -0.05), Math.max(0.03, ground.c + 0.025), p.secondaryHue);
  const chart = p.chartHues.map(h => fit(h, 1, backs, 3, down));
  const roles = {
    ground, surface, ink, 'ink-muted': inkMuted, hairline, 'control-border': controlBorder,
    primary: primary.fill, 'on-primary': primary.on, secondary: secondary.fill, 'on-secondary': secondary.on,
    link, 'accent-text': accentText, 'accent-tint': accentTint, focus,
    'danger': status.danger.text, 'danger-tint': status.danger.tint, 'danger-fill': danger.fill, 'on-danger': danger.on,
    'success': status.success.text, 'success-tint': status.success.tint,
    'warning': status.warning.text, 'warning-tint': status.warning.tint,
  };
  chart.forEach((c, i) => { roles['chart-' + (i + 1)] = c; });
  const checks = [
    ['ink', 'ground', 4.5], ['ink', 'surface', 4.5], ['ink-muted', 'ground', 4.5], ['ink-muted', 'surface', 4.5],
    ['link', 'ground', 4.5], ['link', 'surface', 4.5], ['accent-text', 'ground', 4.5], ['ink', 'accent-tint', 4.5],
    ['on-primary', 'primary', 4.5], ['on-secondary', 'secondary', 4.5], ['on-danger', 'danger-fill', 4.5],
    ['danger', 'ground', 4.5], ['danger', 'danger-tint', 4.5], ['success', 'ground', 4.5], ['success', 'success-tint', 4.5],
    ['warning', 'ground', 4.5], ['warning', 'warning-tint', 4.5],
    ['control-border', 'ground', 3], ['control-border', 'surface', 3], ['focus', 'ground', 3], ['focus', 'surface', 3],
    ...chart.map((_, i) => ['chart-' + (i + 1), 'ground', 3]),
  ].map(([fg, bg, need]) => ({ fg, bg, need, ratio: round(contrast(roles[fg], roles[bg]), 2) }));
  checks.push({ fg: 'focus', bg: 'primary', need: null, ratio: round(contrast(focus, primary.fill), 2) });
  return { roles, checks };
}

function chooseFonts(rand, library, source, used) {
  const pool = library.fonts.filter(f => source === 'any' || f.source === source);
  const serif = f => f.category === 'serif' || f.category === 'slab';
  const displays = pool.filter(f => f.roles.includes('display') && !used.has(f.name));
  const display = pick(rand, displays.length ? displays : pool.filter(f => f.roles.includes('display')));
  used.add(display.name);
  let text;
  if (display.roles.includes('text') && rand() < 0.25) text = display;
  else {
    const wantSerif = rand() < (serif(display) ? 0.25 : 0.4);
    const texts = pool.filter(f => f.roles.includes('text') && f.name !== display.name);
    const matching = texts.filter(f => serif(f) === wantSerif);
    text = pick(rand, matching.length ? matching : texts);
  }
  const monos = pool.filter(f => f.roles.includes('mono'));
  const mono = monos.length ? pick(rand, monos) : library.fonts.find(f => f.roles.includes('mono'));
  return { display, text, mono };
}
function family(font) {
  const css = font.source === 'fontsource' && font.variable ? font.name + ' Variable' : font.name;
  const fallback = font.category === 'mono' ? 'ui-monospace, SFMono-Regular, Menlo, monospace'
    : font.category === 'sans' ? 'ui-sans-serif, system-ui, sans-serif' : 'ui-serif, Georgia, serif';
  return { css, stack: `'${css}', ${fallback}` };
}
function nearestWeight(font, wanted) {
  const w = font.weights;
  if (w.length === 2 && w[1] - w[0] >= 100 && (font.source === 'fontshare' || font.variable)) {
    return Math.min(w[1], Math.max(w[0], wanted));
  }
  return w.reduce((best, v) => (Math.abs(v - wanted) < Math.abs(best - wanted) ? v : best), w[0]);
}
function install(font, used = []) {
  if (font.source === 'fontshare') {
    const spec = font.weights.length === 2 ? '1' : String(font.weights[0]);
    const url = `https://api.fontshare.com/v2/css?f[]=${font.slug}@${spec}&display=swap`;
    return { from: 'Fontshare', url, link: `<link rel="stylesheet" href="${url}">`,
      selfHost: `Download from https://www.fontshare.com/fonts/${font.slug} and declare @font-face with font-display: swap.` };
  }
  const pkg = (font.variable ? '@fontsource-variable/' : '@fontsource/') + font.slug;
  const weights = used.length ? [...new Set(used)].sort((a, b) => a - b) : [nearestWeight(font, 400)];
  const imports = font.variable ? [pkg] : weights.map(w => `${pkg}/${w}.css`);
  return { from: 'Fontsource', npm: `npm install ${pkg}`, imports: imports.map(i => `import '${i}';`) };
}

// Seven sizes. Phones use a gentle ratio, wide screens the chosen one, with fluid steps between.
function typeScale(rand, fonts) {
  const base = pick(rand, [1, 1, 1.0625, 1.125]);
  const wide = pick(rand, [1.25, 1.333, 1.414, 1.5]);
  const narrow = 1.2;
  // Caps keep the largest sizes usable on wide screens with steep ratios.
  const caps = { 5: 6, 4: 4.5, 3: 3.25 };
  const fluid = step => {
    const min = base * narrow ** step, max = Math.max(min, Math.min(base * wide ** step, caps[step] || Infinity));
    const slope = (max - min) / (90 - 22.5); // rem per rem of viewport, from 360px to 1440px
    const intercept = min - slope * 22.5;
    return { min: round(min, 3), max: round(max, 3), css: `clamp(${round(min, 3)}rem, ${round(intercept, 3)}rem + ${round(slope * 100, 3)}vw, ${round(max, 3)}rem)` };
  };
  const strongDisplay = nearestWeight(fonts.display, pick(rand, [600, 700, 800]));
  const headText = nearestWeight(fonts.text, 650);
  const bodyLeading = pick(rand, [1.5, 1.55, 1.6]);
  const roles = {
    display: { font: 'display', size: fluid(5), leading: 1.05, tracking: '-0.02em', weight: strongDisplay },
    h1: { font: 'display', size: fluid(4), leading: 1.1, tracking: '-0.015em', weight: strongDisplay },
    h2: { font: 'display', size: fluid(3), leading: 1.15, tracking: '-0.01em', weight: nearestWeight(fonts.display, 600) },
    h3: { font: 'text', size: fluid(2), leading: 1.25, tracking: '0', weight: headText },
    lede: { font: 'text', size: fluid(1), leading: 1.45, tracking: '0', weight: nearestWeight(fonts.text, 400) },
    body: { font: 'text', size: { min: base, max: base, css: base + 'rem' }, leading: bodyLeading, tracking: '0', weight: nearestWeight(fonts.text, 400) },
    h4: { font: 'text', size: { min: base, max: base, css: base + 'rem' }, leading: 1.3, tracking: '0', weight: headText },
    small: { font: 'text', size: { min: 0.875, max: 0.875, css: '0.875rem' }, leading: 1.45, tracking: '0', weight: nearestWeight(fonts.text, 400) },
    label: { font: 'text', size: { min: 0.875, max: 0.875, css: '0.875rem' }, leading: 1.3, tracking: '0', weight: nearestWeight(fonts.text, 600) },
    code: { font: 'mono', size: { min: 0.9375, max: 0.9375, css: '0.9375em' }, leading: bodyLeading, tracking: '0', weight: nearestWeight(fonts.mono, 400) },
  };
  return { base, narrow, wide, measure: '65ch', strong: nearestWeight(fonts.text, 700), roles };
}

function makeOption(rand, index, ctx) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const allowed = h => ctx.allow.has('purple') || !isPurple(wrapHue(h));
    // Move a banned hue out of the purple band, spread across blue, pink and red.
    const settle = h => { h = wrapHue(h); return allowed(h) ? h : h < 280 ? h - 40 : h < 299 ? h + 60 : wrapHue(h + 80); };
    const primaryHue = settle(ctx.baseHue + index * 120 + between(rand, -25, 25) + attempt * 23);
    const relation = pick(rand, [180, 150, -150, 120, -120, 45, -45]);
    // Keep the two accents at least 40 degrees apart, also after a banned hue moves.
    const apart = h => Math.abs(((h - primaryHue + 540) % 360) - 180) >= 40;
    const secondaryHue = [primaryHue + relation + between(rand, -12, 12), primaryHue + 150, primaryHue - 150]
      .map(settle).find(apart) ?? wrapHue(primaryHue + 180);
    const mode = ctx.ground || ctx.modes[index];
    const groundHue = settle(pick(rand, [primaryHue, secondaryHue, between(rand, 0, 360)]));
    let groundLight;
    if (mode === 'field') {
      const L = between(rand, 0.87, 0.94);
      // Warm fields need real color, or they read as cream.
      const floor = groundHue >= 45 && groundHue <= 115 ? 0.1 : 0.065;
      groundLight = color(L, Math.max(floor, maxChroma(L, groundHue) * between(rand, 0.45, 0.75)), groundHue);
    } else {
      groundLight = color(between(rand, 0.975, 0.995), rand() < 0.3 ? 0 : between(rand, 0.006, 0.02), groundHue);
    }
    if (isCream(groundLight) && !ctx.allow.has('cream')) groundLight = color(groundLight.l, 0, groundLight.h);
    const groundDark = color(between(rand, 0.17, 0.23), between(rand, 0.015, 0.045), groundHue);
    const spread = between(rand, 0, 360);
    const p = {
      primaryHue, secondaryHue,
      inkHue: rand() < 0.5 ? primaryHue : groundHue,
      inkShare: between(rand, 0.15, 0.4),
      inkTarget: between(rand, 11, 15),
      primaryShift: between(rand, -0.12, 0.05), primaryShare: between(rand, 0.85, 1),
      secondaryShift: between(rand, -0.1, 0.08), secondaryShare: between(rand, 0.75, 1),
      chartHues: [primaryHue, secondaryHue, settle(spread), settle(spread + 72), settle(spread + 144)],
    };
    const light = theme(false, groundLight, p);
    const darkTheme = theme(true, groundDark, p);
    const watched = ['ground', 'primary', 'secondary', 'link'].flatMap(r => [light.roles[r], darkTheme.roles[r]]);
    const clash = watched.map(staple).find(Boolean);
    const purple = !ctx.allow.has('purple') && watched.some(s => s.c > 0.04 && isPurple(s.h));
    const cream = !ctx.allow.has('cream') && isCream(light.roles.ground);
    const failed = [...light.checks, ...darkTheme.checks].some(c => c.need && c.ratio < c.need);
    if (clash || purple || cream || failed) continue;
    const fonts = chooseFonts(rand, ctx.library, ctx.source, ctx.usedFonts);
    const type = typeScale(rand, fonts);
    const radius = pick(rand, ['0', '0.125rem', '0.25rem', '0.375rem', '0.5rem']);
    const lead = mode === 'dark' ? 'dark' : 'light';
    const shown = lead === 'dark' ? darkTheme.roles : light.roles;
    const title = `${describe(shown.primary)} and ${describe(shown.secondary)} on ${describe(shown.ground)}`;
    return { option: index + 1, title, ground: mode, defaultTheme: lead, radius, light, dark: darkTheme, fonts, type };
  }
  throw Error('Could not build option ' + (index + 1) + ' for this seed. Try another --seed.');
}

function projectName(cwd) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(cwd, 'package.json'), 'utf8'));
    if (pkg.name) return String(pkg.name);
  } catch { /* fall back to the folder name */ }
  return path.basename(cwd);
}

function generate({ name, seed, source = 'any', ground, allow = [] } = {}) {
  const library = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/fonts.json'), 'utf8'));
  const label = name || projectName(process.cwd());
  const seedText = seed || label;
  const rand = seeded('scrumptious-ui:' + seedText);
  const modes = ['light', 'field', 'dark'];
  for (let i = modes.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [modes[i], modes[j]] = [modes[j], modes[i]];
  }
  const ctx = { library, source, ground, allow: new Set(allow), baseHue: rand() * 360, modes, usedFonts: new Set() };
  const options = [0, 1, 2].map(i => makeOption(rand, i, ctx));
  return { project: label, seed: seedText, options };
}

// Output formats.
const ROLE_ORDER = ['ground', 'surface', 'ink', 'ink-muted', 'hairline', 'control-border', 'primary', 'on-primary',
  'secondary', 'on-secondary', 'link', 'accent-text', 'accent-tint', 'focus', 'danger', 'danger-tint',
  'danger-fill', 'on-danger', 'success', 'success-tint', 'warning', 'warning-tint',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'];
const vars = (roles, prefix, indent = '  ') => ROLE_ORDER.map(r => `${indent}--${prefix}${r}: ${roles[r].oklch};`).join('\n');
function fontVars(o) {
  return ['display', 'text', 'mono'].map(k => `  --family-${k}: ${family(o.fonts[k]).stack};`).join('\n');
}
function typeVars(o) {
  const lines = [];
  for (const [name, r] of Object.entries(o.type.roles)) {
    lines.push(`  --type-${name}-size: ${r.size.css};`, `  --type-${name}-leading: ${r.leading};`,
      `  --type-${name}-tracking: ${r.tracking};`, `  --type-${name}-weight: ${r.weight};`);
  }
  lines.push(`  --type-strong-weight: ${o.type.strong};`, `  --measure: ${o.type.measure};`, `  --radius: ${o.radius};`);
  return lines.join('\n');
}
function baseRules() {
  const role = (selector, name, extra = '') =>
    `:where(${selector}) { font-family: var(--family-${name === 'code' ? 'mono' : ['display', 'h1', 'h2'].includes(name) ? 'display' : 'text'}); font-size: var(--type-${name}-size); line-height: var(--type-${name}-leading); letter-spacing: var(--type-${name}-tracking); font-weight: var(--type-${name}-weight);${extra} }`;
  return [
    `:where(body) { margin: 0; background: var(--ground); color: var(--ink); font-family: var(--family-text); font-size: var(--type-body-size); line-height: var(--type-body-leading); }`,
    role('.display', 'display'), role('h1', 'h1'), role('h2', 'h2'), role('h3', 'h3'), role('h4', 'h4'),
    role('.lede', 'lede'), role('small, .small', 'small'), role('label, .label', 'label'), role('code, kbd, samp, pre', 'code'),
    `:where(p, li, dd, blockquote) { max-inline-size: var(--measure); }`,
    `:where(strong, b) { font-weight: var(--type-strong-weight); }`,
    `:where(table, .tabular) { font-variant-numeric: tabular-nums; }`,
    `:where(a) { color: var(--link); text-underline-offset: 0.15em; }`,
    `:where(:focus-visible) { outline: 2px solid var(--focus); outline-offset: 2px; }`,
    `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }`,
  ].join('\n');
}
function header(result, o) {
  const load = ['display', 'text', 'mono'].map(k => {
    const how = install(o.fonts[k], weightsFor(o, k));
    const label = k === 'mono' ? `${o.fonts[k].name} (code, only if needed)` : o.fonts[k].name;
    return `   ${label}: ${how.npm ? how.npm + ', then ' + how.imports.join(' ') : how.link}`;
  });
  return `/* Scrumptious UI style, option ${o.option} for ${result.project} (seed "${result.seed}"): ${o.title}.
   Every text pair passes WCAG 2.2 AA. Run style.cjs without --format to see the contrast table.
   Load the fonts once, in the app's root layout or entry file:
${[...new Set(load)].join('\n')} */`;
}
function cssFormat(result, o) {
  const light = o.light.roles, dark = o.dark.roles;
  return `${header(result, o)}
:root {
  color-scheme: ${o.defaultTheme};
${vars(o.defaultTheme === 'dark' ? dark : light, '')}
${fontVars(o)}
${typeVars(o)}
}
[data-theme="light"] {
  color-scheme: light;
${vars(light, '')}
}
[data-theme="dark"] {
  color-scheme: dark;
${vars(dark, '')}
}
@media (prefers-color-scheme: ${o.defaultTheme === 'dark' ? 'light' : 'dark'}) {
  :root:not([data-theme]) {
    color-scheme: ${o.defaultTheme === 'dark' ? 'light' : 'dark'};
${vars(o.defaultTheme === 'dark' ? light : dark, '', '    ')}
  }
}
${baseRules()}
`;
}
function shadcnVars(roles, indent = '  ') {
  const map = {
    background: 'ground', foreground: 'ink', card: 'surface', 'card-foreground': 'ink', popover: 'surface',
    'popover-foreground': 'ink', primary: 'primary', 'primary-foreground': 'on-primary', secondary: 'secondary',
    'secondary-foreground': 'on-secondary', muted: 'surface', 'muted-foreground': 'ink-muted', accent: 'accent-tint',
    'accent-foreground': 'ink', destructive: 'danger-fill', 'destructive-foreground': 'on-danger', border: 'hairline',
    input: 'control-border', ring: 'focus', 'chart-1': 'chart-1', 'chart-2': 'chart-2', 'chart-3': 'chart-3',
    'chart-4': 'chart-4', 'chart-5': 'chart-5', sidebar: 'surface', 'sidebar-foreground': 'ink',
    'sidebar-primary': 'primary', 'sidebar-primary-foreground': 'on-primary', 'sidebar-accent': 'accent-tint',
    'sidebar-accent-foreground': 'ink', 'sidebar-border': 'hairline', 'sidebar-ring': 'focus',
  };
  return Object.entries(map).map(([k, r]) => `${indent}--${k}: ${roles[r].oklch};`).join('\n');
}
function themeInline(o, extraColors) {
  const colors = extraColors.map(r => `  --color-${r}: var(--${r});`).join('\n');
  const type = Object.keys(o.type.roles).map(name =>
    `  --text-${name}: var(--type-${name}-size);\n  --text-${name}--line-height: var(--type-${name}-leading);\n  --text-${name}--letter-spacing: var(--type-${name}-tracking);\n  --text-${name}--font-weight: var(--type-${name}-weight);`).join('\n');
  return `@theme inline {
${colors}
  --font-display: var(--family-display);
  --font-sans: var(--family-text);
  --font-mono: var(--family-mono);
${type}
  --radius-sm: calc(var(--radius) * 0.5);
  --radius-md: var(--radius);
  --radius-lg: calc(var(--radius) * 1.5);
}`;
}
function shadcnFormat(result, o) {
  const light = o.light.roles, dark = o.dark.roles;
  const first = o.defaultTheme === 'dark' ? dark : light;
  const second = o.defaultTheme === 'dark' ? light : dark;
  const keys = ['background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground', 'primary',
    'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground', 'accent',
    'accent-foreground', 'destructive', 'destructive-foreground', 'border', 'input', 'ring',
    'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'sidebar', 'sidebar-foreground', 'sidebar-primary',
    'sidebar-primary-foreground', 'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring'];
  return `${header(result, o)}
/* Replace the matching variables in globals.css. The ${o.defaultTheme} theme is the default.
   ${o.defaultTheme === 'dark' ? 'Add the .light class to <html> for the light theme.' : 'Add the .dark class to <html> for the dark theme.'} */
:root {
  --radius: ${o.radius};
${shadcnVars(first)}
${vars(first, '')}
${fontVars(o)}
${typeVars(o).split('\n').filter(l => !l.includes('--radius')).join('\n')}
}
.${o.defaultTheme === 'dark' ? 'light' : 'dark'} {
${shadcnVars(second)}
${vars(second, '')}
}
${themeInline(o, [...keys, 'ground', 'surface', 'ink', 'link', 'accent-text', 'focus', 'success', 'success-tint', 'warning', 'warning-tint', 'danger', 'danger-tint'])}
@layer base {
${baseRules().split('\n').map(l => '  ' + l).join('\n')}
}
`;
}
function tailwindFormat(result, o) {
  const light = o.light.roles, dark = o.dark.roles;
  const first = o.defaultTheme === 'dark' ? dark : light;
  const second = o.defaultTheme === 'dark' ? light : dark;
  return `${header(result, o)}
/* Tailwind CSS v4. Put this after @import "tailwindcss". ${o.defaultTheme === 'dark' ? 'The .light class switches to the light theme.' : 'The .dark class switches to the dark theme.'} */
:root {
${vars(first, '')}
${fontVars(o)}
${typeVars(o)}
}
.${o.defaultTheme === 'dark' ? 'light' : 'dark'} {
${vars(second, '')}
}
${themeInline(o, ROLE_ORDER)}
@layer base {
${baseRules().split('\n').map(l => '  ' + l).join('\n')}
}
`;
}
function tokensFormat(result, o) {
  const colorToken = (s, checks, role) => ({
    $type: 'color',
    $value: { colorSpace: 'oklch', components: [s.l, s.c, s.h], hex: s.hex },
    ...(checks.length ? { $description: checks.map(c => `${c.ratio}:1 on ${c.bg}`).join(', ') } : {}),
  });
  const group = t => Object.fromEntries(ROLE_ORDER.map(r => [r, colorToken(t.roles[r], t.checks.filter(c => c.fg === r && c.need), r)]));
  const fontToken = f => ({ $type: 'fontFamily', $value: family(f).stack.split(', ').map(v => v.replace(/'/g, '')) });
  const typography = Object.fromEntries(Object.entries(o.type.roles).map(([name, r]) => [name, {
    $type: 'typography',
    $value: {
      fontFamily: `{font.${r.font}}`,
      fontSize: { value: r.size.max, unit: r.size.css.endsWith('em') && !r.size.css.endsWith('rem') ? 'em' : 'rem' },
      fontWeight: r.weight, lineHeight: r.leading,
      letterSpacing: { value: parseFloat(r.tracking) || 0, unit: 'em' },
    },
    $description: `Fluid size: ${r.size.css}`,
  }]));
  return JSON.stringify({
    $description: `Scrumptious UI style, option ${o.option} for ${result.project} (seed "${result.seed}"): ${o.title}`,
    color: { light: group(o.light), dark: group(o.dark) },
    font: { display: fontToken(o.fonts.display), text: fontToken(o.fonts.text), mono: fontToken(o.fonts.mono) },
    typography,
    radius: { $type: 'dimension', $value: { value: parseFloat(o.radius) || 0, unit: 'rem' } },
  }, null, 2) + '\n';
}
function weightsFor(o, key) {
  const used = Object.values(o.type.roles).filter(r => r.font === key).map(r => r.weight);
  if (key === 'text') used.push(o.type.strong);
  return used;
}
function report(result) {
  const out = [`# Style options for ${result.project}`, '',
    `Seed: "${result.seed}". The same seed always gives these three options. Pass --seed only when the owner wants different ones.`, ''];
  for (const o of result.options) {
    out.push(`## Option ${o.option}: ${o.title}`, '');
    out.push(`Default theme: ${o.defaultTheme}. Corner radius: ${o.radius}.`, '');
    for (const k of ['display', 'text', 'mono']) {
      const f = o.fonts[k];
      const how = install(f, weightsFor(o, k));
      out.push(`- ${k === 'mono' ? 'Code (only if the project shows code or fixed width data)' : k === 'display' ? 'Display and large headings' : 'Text, small headings and labels'}: ${f.name}, ${f.category}, from ${how.from}. ${how.npm ? how.npm + ', then ' + how.imports.join(' ') : how.link}`);
    }
    out.push('', `Type: body ${o.type.base}rem, scale ${o.type.narrow} on phones to ${o.type.wide} on wide screens, line length ${o.type.measure}.`, '');
    out.push('| Role | Font | Size | Line height | Weight |', '| --- | --- | --- | --- | --- |');
    for (const [name, r] of Object.entries(o.type.roles)) {
      const size = r.size.min === r.size.max ? r.size.css : `${r.size.min} to ${r.size.max}rem`;
      out.push(`| ${name} | ${o.fonts[r.font].name} | ${size} | ${r.leading} | ${r.weight} |`);
    }
    out.push('', '| Role | Light | Dark |', '| --- | --- | --- |');
    for (const r of ROLE_ORDER) out.push(`| ${r} | ${o.light.roles[r].hex} | ${o.dark.roles[r].hex} |`);
    out.push('', '| Pair | Needs | Light | Dark |', '| --- | --- | --- | --- |');
    o.light.checks.forEach((c, i) => {
      const d = o.dark.checks[i];
      out.push(`| ${c.fg} on ${c.bg} | ${c.need ? c.need + ':1' : 'only if the ring touches the button'} | ${c.ratio}:1 | ${d.ratio}:1 |`);
    });
    out.push('');
  }
  out.push('Print one option for the project stack with --option=N and --format=css, shadcn, tailwind or tokens.', '');
  return out.join('\n');
}

function parse(args) {
  const opts = { format: 'report', source: 'any', allow: [] };
  for (const arg of args) {
    if (arg === '--help' || arg === '-h') { opts.help = true; continue; }
    const m = /^--([a-z]+)=(.+)$/.exec(arg);
    if (!m) throw Error('Unknown option ' + arg);
    const [, key, value] = m;
    if (key === 'name' || key === 'seed') opts[key] = value;
    else if (key === 'option' && /^[123]$/.test(value)) opts.option = Number(value);
    else if (key === 'format' && ['report', 'css', 'shadcn', 'tailwind', 'tokens', 'json'].includes(value)) opts.format = value;
    else if (key === 'source' && ['any', 'fontshare', 'fontsource'].includes(value)) opts.source = value;
    else if (key === 'ground' && ['light', 'field', 'dark'].includes(value)) opts.ground = value;
    else if (key === 'allow') opts.allow = value.split(',').filter(v => ['purple', 'cream'].includes(v));
    else throw Error('Invalid option ' + arg);
  }
  if (opts.format !== 'report' && opts.format !== 'json' && !opts.option) throw Error('Choose an option with --option=1, 2 or 3');
  return opts;
}

function main(args) {
  const opts = parse(args);
  if (opts.help) { console.log(HELP); return; }
  const result = generate(opts);
  if (opts.format === 'report') { console.log(report(result)); return; }
  if (opts.format === 'json') {
    const data = opts.option ? result.options[opts.option - 1] : result;
    console.log(JSON.stringify(data, (k, v) => (k === 'lum' ? undefined : v), 2));
    return;
  }
  const o = result.options[opts.option - 1];
  const writers = { css: cssFormat, shadcn: shadcnFormat, tailwind: tailwindFormat, tokens: tokensFormat };
  process.stdout.write(writers[opts.format](result, o));
}

module.exports = { generate, contrast, color, install, family };
if (require.main === module) {
  try { main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
