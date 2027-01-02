#!/usr/bin/env node
// Run from the application so a separately installed skill can use its Playwright.
const { createRequire } = require('node:module');
const { mkdir } = require('node:fs/promises');
const path = require('node:path');
const inventory = require('./inventory.cjs');
const { options, help } = require('./policy.cjs');
const { readBaseline, snapshot, compare } = require('./compare.cjs');
const { publishResults, save } = require('./reports.cjs');

// Runs inside each rendered frame. Report locations without copying page text.
function findArrowGlyphs() {
  // Unicode arrow blocks, dingbats, directional emoji and triangle substitutes.
  const arrows = /[\u2190-\u21ff\u2794\u2798-\u27af\u27b1-\u27be\u27f0-\u27ff\u2900-\u297f\u2b00-\u2b11\u2b30-\u2b4c\u2b60-\u2b73\u2b76-\u2b95\u{1f800}-\u{1f8ff}]/u;
  const icons = /[\u{1f519}-\u{1f51d}\u{1f53a}-\u{1f53d}\u{1f500}-\u{1f504}\u25b2-\u25c5\u25e2-\u25e5\u276e\u276f\u2770\u2771\u2329\u232a\u2303\u2304\u23e9-\u23ec\u23f4-\u23f7]/u;
  // Don't mistake paired quotation marks or comparisons with numbers for navigation.
  const substitutes = /[-=]+>|<[-=]+(?!\s*\d)|^\s*[<>\u2039\u203a\u00ab\u00bb]+\s*$/u;
  const hits = [];
  function inspect(root) {
    for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) inspect(el.shadowRoot);
      if (el.closest('script,style,template,pre,code,noscript,textarea')) continue;
      if (!el.checkVisibility({ visibilityProperty: true }) && getComputedStyle(el).display !== 'contents') continue;
      const flag = (source, value) => {
        if (value && (arrows.test(value) || icons.test(value) || substitutes.test(value))) {
          hits.push({ element: el.localName, source });
        }
      };
      for (const child of el.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) flag('text', child.nodeValue);
      }
      for (const attr of ['aria-label', 'alt', 'title', 'placeholder']) flag(attr, el.getAttribute(attr));
      if (el.matches('input[type=button],input[type=submit],input[type=reset]')) flag('value', el.value);
      for (const pseudo of ['::before', '::after']) {
        const style = getComputedStyle(el, pseudo);
        if (style.display !== 'none' && style.visibility === 'visible') {
          flag(pseudo, style.content.replace(/^"|"$/g, ''));
        }
      }
    }
  }
  inspect(document);
  return hits;
}

// Runs inside each rendered frame. Measures text contrast, control edges and target sizes
// against WCAG 2.2 AA. Reports element names and figures without copying page text.
function findAccessIssues() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const paint = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = value => {
    paint.clearRect(0, 0, 1, 1);
    paint.fillStyle = '#000';
    paint.fillStyle = value;
    paint.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const over = (top, under) => {
    const a = top[3];
    return [0, 1, 2].map(i => top[i] * a + under[i] * (1 - a)).concat(1);
  };
  const lum = c => {
    const [r, g, b] = c.slice(0, 3).map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
  };
  const hex = c => '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const name = el => el.localName + (el.id ? '#' + el.id : '') +
    (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  // The color behind an element, or null when an image or gradient makes it unknowable.
  function backdrop(el) {
    const layers = [];
    for (let node = el; node && node.nodeType === 1; node = node.parentElement || (node.getRootNode() && node.getRootNode().host)) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== 'none') return null;
      const bg = rgba(style.backgroundColor);
      if (bg[3] > 0) layers.push(bg);
      if (bg[3] >= 1) break;
    }
    let base = rgba(getComputedStyle(document.documentElement).backgroundColor);
    if (base[3] < 1) base = over(base, [255, 255, 255, 1]);
    return layers.reverse().reduce((under, top) => over(top, under), base);
  }
  const opacity = el => {
    let value = 1;
    for (let node = el; node && node.nodeType === 1; node = node.parentElement) value *= Number(getComputedStyle(node).opacity);
    return value;
  };
  const contrast = [], unknown = [], edges = [], targets = [], images = [];
  const sizes = new Set(), headings = [];
  const seen = new Set();
  function visit(root) {
    for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) visit(el.shadowRoot);
      if (el.closest('script,style,template,noscript,svg')) continue;
      if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const disabled = el.closest(':disabled,[aria-disabled="true"],[inert]');
      // Every image needs a text alternative. Decorative images say so with alt="".
      if ((el.matches('img,input[type=image],area') && !el.hasAttribute('alt')) ||
        (el.matches('[role=img],svg[role=img]') && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.querySelector(':scope > title'))) {
        images.push({ element: name(el) });
      }
      const hasText = [...el.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim()) ||
        (el.matches('input:not([type=hidden],[type=checkbox],[type=radio],[type=range],[type=color],[type=file]),textarea,select') && (el.value || el.placeholder));
      if (hasText) {
        const style = getComputedStyle(el);
        sizes.add(Math.round(parseFloat(style.fontSize) * 2) / 2);
        if (/^h[1-6]$/.test(el.localName)) {
          const lines = Math.round(el.getBoundingClientRect().height / (parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2));
          if (lines > 3) headings.push({ element: name(el), lines });
        }
      }
      if (hasText && !disabled) {
        const style = getComputedStyle(el);
        const fg = rgba(style.color);
        const back = backdrop(el);
        const size = parseFloat(style.fontSize);
        const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
        const need = large ? 3 : 4.5;
        if (fg[3] === 0) { /* text drawn by a background clip, checked by eye */ }
        else if (!back) unknown.push({ element: name(el) });
        else {
          const text = over([fg[0], fg[1], fg[2], fg[3] * opacity(el)], back);
          const value = ratio(text, back);
          const key = [name(el), hex(text), hex(back)].join(' ');
          if (value < need && !seen.has(key)) {
            seen.add(key);
            contrast.push({ element: name(el), ratio: value, need, color: hex(text), background: hex(back), fontSize: size });
          }
        }
      }
      if (el.matches('input:not([type=hidden],[type=checkbox],[type=radio],[type=range],[type=color],[type=submit],[type=button],[type=reset],[type=image]),select,textarea') && !disabled) {
        const style = getComputedStyle(el);
        const parent = el.parentElement ? backdrop(el.parentElement) : null;
        if (parent) {
          const own = over(rgba(style.backgroundColor), parent);
          const sides = ['Top', 'Right', 'Bottom', 'Left']
            .filter(side => parseFloat(style['border' + side + 'Width']) > 0 && style['border' + side + 'Style'] !== 'none')
            .map(side => ratio(over(rgba(style['border' + side + 'Color']), parent), parent));
          const best = Math.max(ratio(own, parent), ...sides, 0);
          if (best < 3) edges.push({ element: name(el), ratio: best, need: 3 });
        }
      }
      if (el.matches('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=checkbox],[role=radio],[role=switch],[role=menuitem]') && !disabled) {
        const box = el.getBoundingClientRect();
        const inline = el.localName === 'a' && getComputedStyle(el).display === 'inline' &&
          el.parentElement && el.parentElement.textContent.trim().length > el.textContent.trim().length;
        // A checkbox or radio button counts its label as part of the target.
        const labelled = el.labels && [...el.labels].some(label => {
          const area = label.getBoundingClientRect();
          return area.width >= 24 && area.height >= 24;
        });
        if (!inline && !labelled && box.width > 0 && (box.width < 24 || box.height < 24)) {
          targets.push({ element: name(el), width: Math.round(box.width), height: Math.round(box.height) });
        }
      }
    }
  }
  visit(document);
  return { contrast, unknown: unknown.length, edges, targets, images, sizes: [...sizes].sort((a, b) => a - b), headings };
}

async function run([target, ...args]) {
  if (target === '--help' || target === '-h' || args.includes('--help')) return console.log(help);
  if (!target) throw Error('Provide a page URL. Run check --help for examples.');
  const url = new URL(target);
  if (!['http:', 'https:', 'file:'].includes(url.protocol)) throw Error('Use http, https or file');
  const opts = options(args);
  const { out, scheme, screens, components, decision } = opts;
  const baseline = readBaseline(opts.compare, opts);
  if (out) await mkdir(out, { recursive: true });
  const project = createRequire(path.resolve('package.json'));
  const { chromium } = project('playwright');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const results = [];
  try {
    for (const { width, height } of screens) {
      const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme });
      page.setDefaultTimeout(15000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const response = await page.goto(url.href);
      if (response && !response.ok()) throw Error('Page returned HTTP ' + response.status());
      await page.waitForFunction(() => document.fonts.status === 'loaded', null, { timeout: 10000, polling: 50 });
      const metrics = await page.evaluate(() => {
        const root = document.documentElement;
        return { title: document.title, overflow: root.scrollWidth - root.clientWidth, height: root.scrollHeight };
      });
      const arrowGlyphs = [], controls = [], positions = [];
      const access = { contrast: [], unknownBackgrounds: 0, controlEdges: [], smallTargets: [], missingAlt: [], fontSizes: [], longHeadings: [] };
      for (const [frame, context] of page.frames().entries()) {
        for (const hit of await context.evaluate(findArrowGlyphs)) arrowGlyphs.push({ frame, ...hit });
        const items = await context.evaluate(inventory, { components, facts: frame === 0 && decision ? decision.facts : {} });
        controls.push(...items.controls.map(item => ({frame,...item})));
        positions.push(...items.positions);
        const found = await context.evaluate(findAccessIssues);
        access.contrast.push(...found.contrast.map(hit => ({ frame, ...hit })));
        access.controlEdges.push(...found.edges.map(hit => ({ frame, ...hit })));
        access.smallTargets.push(...found.targets.map(hit => ({ frame, ...hit })));
        access.unknownBackgrounds += found.unknown;
        access.missingAlt.push(...found.images.map(hit => ({ frame, ...hit })));
        // The type system belongs to the page itself, so only the top frame counts.
        if (frame === 0) { access.fontSizes = found.sizes; access.longHeadings = found.headings; }
      }
      if (out) await page.screenshot({ path: path.join(out, (opts.viewport ? width + 'x' + height : width) + '.png') });
      results.push({ width, viewportHeight:height, scheme, controls, positions, ...metrics, arrowGlyphs, ...access, errors });
      await page.close();
    }
  } finally {
    await browser.close();
  }
  const comparison = compare(results, baseline, opts);
  if (opts.save) await save(opts.save, JSON.stringify(snapshot(results,opts), null, 2));
  await publishResults(results, opts, comparison);
}
run(process.argv.slice(2)).catch(error => {
  console.error(error.message.includes("Cannot find module 'playwright'") ? 'Install Playwright in the project and run npx playwright install chromium.' : error.message);
  process.exitCode = 2;
});
