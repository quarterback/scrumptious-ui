/* The Customize panel. It opens when you view index.html on your own computer,
   or when you add #edit to the end of your page's address. Visitors never see it.
   Your page works without this file. */
(() => {
const root = document.documentElement, preview = root.hasAttribute('data-preview');
const mine = () => location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || location.hash === '#edit' || preview;
if (!mine()) { addEventListener('hashchange', () => mine() && location.reload()); return; }

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const profile = $('#profile'), css = $('#my-style'), KEY = 'profile-starter:' + location.pathname;

/* ---------- what you can choose from ---------- */
const THEMES = { classic: 'Classic', glitter: 'Glitter', flyer: 'Flyer', scene: 'Scene', citrus: 'Citrus', arcade: 'Arcade' };
const COLORS = { page: 'Background', panel: 'Behind blocks', ink: 'Text', link: 'Links', top: 'Top bar', bar: 'Side headings', bar2: 'Main headings' };
const FONTS = { 'Verdana': 'Verdana, sans-serif', 'Georgia': 'Georgia, serif', 'Comic Sans': '"Comic Sans MS", "Chalkboard SE", cursive', 'Impact': 'Impact, sans-serif', 'Courier': '"Courier New", monospace',
  'Bangers': 1, 'Bungee': 1, 'Caveat': 1, 'Creepster': 1, 'DM Sans': 1, 'Pacifico': 1, 'Permanent Marker': 1, 'Pixelify Sans': 1, 'Rubik': 1, 'Space Grotesk': 1, 'VT323': 1 };
const stack = n => FONTS[n] === 1 ? `"${n}", sans-serif` : FONTS[n];
const PATTERNS = { none: ['Plain', 'none', 'auto'],
  dots: ['Dots', 'radial-gradient(C 22%, transparent 24%)', '40px 40px'],
  checks: ['Checks', 'repeating-conic-gradient(C 0 25%, transparent 0 50%)', '48px 48px'],
  stripes: ['Stripes', 'repeating-linear-gradient(45deg, C 0 14px, transparent 0 40px)', 'auto'],
  grid: ['Grid', 'linear-gradient(C 2px, transparent 2px), linear-gradient(90deg, C 2px, transparent 2px)', '32px 32px'] };
const BLOCKS = {
  Music: ['box music', '<h2>Now playing</h2><div class="player"><p>No song yet.</p></div>'],
  Text: ['text', '<h2>New heading</h2><p>Write something here.</p>'],
  Photo: ['photo', '<h2>New photo</h2><img src="images/me.svg" alt="">'],
  Links: ['box links', '<h2>My links</h2><ul>' + '<li><a href="https://example.com">New link</a></li>'.repeat(4) + '</ul>'],
  Details: ['box details', '<h2>My favorites</h2><dl><dt>Song</dt><dd>Your answer</dd><dt>Movie</dt><dd>Your answer</dd><dt>Food</dt><dd>Your answer</dd></dl>'],
  Video: ['box music', '<h2>Watch this</h2><div class="player"><p>No video yet.</p></div>'] };

/* ---------- saving and undo ---------- */
let S = { theme: root.dataset.theme, vars: {}, fonts: [] }, past = [];
try { S = { ...S, ...JSON.parse(css.dataset.state || '{}') }; } catch {}
const clean = () => {
  const p = profile.cloneNode(true);
  $$('.ed, .ed-drop', p).forEach(e => e.remove());
  $$('*', p).forEach(e => { ['contenteditable', 'spellcheck', 'tabindex', 'data-pic'].forEach(a => e.removeAttribute(a)); e.classList.remove('ed-drag', 'ed-on'); if (!e.className) e.removeAttribute('class'); });
  return p.innerHTML;
};
const now = () => JSON.stringify({ S, html: clean() });
let last;
const save = () => { const n = now(); if (n === last) return; past.push(last); past = past.slice(-40); last = n; try { localStorage.setItem(KEY, n); } catch {} status(); };
const load = t => { const d = JSON.parse(t); S = d.S; profile.innerHTML = d.html; paint(); dress(); };
const status = () => { $('#ed-undo').disabled = !past.length; };

/* ---------- style ---------- */
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const val = k => getComputedStyle(root).getPropertyValue('--' + k).trim();
const rules = () => { const v = Object.entries(S.vars); return v.length ? `html:root {\n${v.map(([k, x]) => `  --${k}: ${x};`).join('\n')}\n}` : ''; };
const fontURL = () => S.fonts.length ? 'https://fonts.googleapis.com/css2?' + S.fonts.map(f => 'family=' + f.replace(/ /g, '+')).join('&') + '&display=swap' : '';
function paint() {
  root.dataset.theme = S.theme; css.textContent = rules();
  let l = $('#my-fonts'); const u = fontURL();
  if (u) { if (!l) { l = document.createElement('link'); l.id = 'my-fonts'; l.rel = 'stylesheet'; css.before(l); } if (l.href !== u) l.href = u; } else l?.remove();
  $$('[data-theme-pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.themePick === S.theme));
  Object.keys(COLORS).forEach(k => { const i = $('#ed-c-' + k); if (i && /^#[0-9a-f]{6}$/i.test(val(k))) i.value = val(k); });
  $('#ed-font').value = S.body || ''; $('#ed-head').value = S.head || '';
  $$('[data-pattern]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pattern === S.pattern));
  const bad = [['ink', 'Your text is'], ['link', 'Your links are']].filter(([k]) => ratio(val(k), val('panel')) < 4.5).map(x => x[1]);
  $('#ed-warn').textContent = bad.length ? bad.join(' and ').replace('and Your', 'and your') + ' hard to read on the color behind your blocks. Make one of them lighter or darker.' : '';
  $('#ed-css').textContent = `<html data-theme="${S.theme}">` + (rules() ? '\n\n' + rules().replace(/url\([^)]{80,}\)/g, 'url(your picture)') : '\n\nNo changes yet. Pick a color to see its CSS.');
}
const setColor = (k, v) => { S.vars[k] = v; if (['top', 'bar', 'bar2'].includes(k)) S.vars[k + '-ink'] = ratio(v, '#ffffff') > ratio(v, '#111111') ? '#ffffff' : '#111111'; if (S.pattern && S.pattern !== 'none' && k === 'bar') setPattern(S.pattern); paint(); };
const setPattern = p => { S.pattern = p; const [, i, z] = PATTERNS[p]; S.vars.pattern = i.replaceAll('C', val('bar')); S.vars['pattern-size'] = z; };
const setFont = (slot, n) => { S[slot] = n; const k = slot === 'body' ? 'font' : 'heading'; n ? S.vars[k] = stack(n) : delete S.vars[k]; S.fonts = [...new Set([S.body, S.head].filter(f => FONTS[f] === 1))]; paint(); save(); };

/* ---------- music: turn a link into a player ---------- */
function player(text) {
  text = text.trim(); let src, h;
  const f = /<iframe[\s\S]*?src=["']([^"']+)["']/i.exec(text);
  if (f) { src = f[1].replace(/&amp;/g, '&'); h = +(/height[=:]\s*["']?(\d+)/i.exec(text)?.[1] || 200); }
  let u; try { u = new URL(src || text); } catch { return null; }
  if (u.protocol !== 'https:') return null;
  if (!src) {
    const p = u.pathname, host = u.hostname.replace(/^www\./, ''); let m;
    if (host === 'open.spotify.com' && (m = /(track|album|playlist|artist|episode|show)\/(\w+)/.exec(p))) { src = `https://open.spotify.com/embed/${m[1]}/${m[2]}`; h = /track|episode/.test(m[1]) ? 152 : 352; }
    else if (host === 'music.apple.com' && /\/(album|song|playlist|music-video)\//.test(p)) { src = 'https://embed.music.apple.com' + p + u.search; h = u.searchParams.has('i') || p.includes('/song/') ? 175 : 450; }
    else if (host === 'mixcloud.com' && p.split('/').filter(Boolean).length > 1) { src = 'https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&feed=' + encodeURIComponent(p); h = 120; }
    else if ((host === 'youtube.com' && (m = u.searchParams.get('v'))) || (host === 'youtu.be' && (m = p.slice(1)))) { src = 'https://www.youtube.com/embed/' + encodeURIComponent(m); h = 200; }
    else return null;
  }
  const i = document.createElement('iframe'); i.src = src; i.height = Math.min(h, 800); i.title = 'Player'; i.loading = 'lazy'; i.allow = 'encrypted-media; fullscreen'; return i;
}

/* ---------- editing on the page ---------- */
const grip = '<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5 2h2v2H5zM9 2h2v2H9zM5 7h2v2H5zM9 7h2v2H9zM5 12h2v2H5zM9 12h2v2H9z"/></svg>';
function dress() {
  $$('.block').forEach(b => {
    if (!$(':scope > .ed', b)) { const n = b.dataset.block; const d = document.createElement('div'); d.className = 'ed'; d.innerHTML = `<button type="button" class="ed-grip" aria-label="Move ${n}. Drag it, or use the arrow keys.">${grip}${n}</button><button type="button" class="ed-x" aria-label="Remove ${n}">Remove</button>`; b.append(d);
      if ($('.player', b)) { const f = document.createElement('form'); f.className = 'ed ed-song'; f.innerHTML = '<label>Paste a link from Spotify, Apple Music, Mixcloud or YouTube<input type="text"></label><button>Add player</button><p role="status"></p>'; $('.player', b).after(f); } }
  });
  $$('h1,h2,h3,.block p,dt,dd,time,.comments b,.top strong,.block a,.top a', profile).forEach(e => { if (e.closest('.ed')) return; e.contentEditable = 'true'; e.spellcheck = false; });
  $$('img', profile).forEach(e => { e.tabIndex = 0; e.dataset.pic = ''; });
}
profile.addEventListener('focusin', e => { const a = e.target.closest('a'); linked = a; $('#ed-link').hidden = !a; if (a) $('#ed-href').value = a.getAttribute('href'); });
let linked;
profile.addEventListener('input', () => { clearTimeout(profile.t); profile.t = setTimeout(save, 500); });
profile.addEventListener('paste', e => { if (e.target.closest('.ed')) return; e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
profile.addEventListener('keydown', e => {
  const g = e.target.closest('.ed-grip');
  if (g) return nudge(e, g.closest('.block'));
  if (e.target.matches('img') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(e.target); }
  if (e.key === 'Enter' && e.target.isContentEditable) { e.preventDefault(); if (e.target.matches('p,dd')) document.execCommand('insertLineBreak'); }
});
profile.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('a')) e.preventDefault();
  if (t.matches('img')) pick(t);
  if (t.closest('.ed-x')) { t.closest('.block').remove(); save(); say('Block removed. Select Undo to bring it back.'); }
});
profile.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, i = player($('input', f).value), box = f.previousElementSibling;
  if (!i) { $('p', f).textContent = 'That link doesn’t have a player. Copy the link to a song, album, playlist, show or video.'; return; }
  box.replaceChildren(i); $('input', f).value = ''; $('p', f).textContent = preview ? 'Your player is on the page. Other sites are blocked in this preview, so it will play once you publish.' : 'Your player is on the page.'; save();
});

/* pictures are shrunk so your page stays small */
let target;
const pick = i => { target = i; $('#ed-file').click(); };
const shrink = (f, max) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { const s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * s; c.height = i.height * s; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(i.src); ok(c.toDataURL('image/jpeg', .82)); }; i.onerror = no; i.src = URL.createObjectURL(f); });

/* ---------- moving blocks ---------- */
let drag;
const line = document.createElement('div'); line.className = 'ed-drop';
profile.addEventListener('pointerdown', e => { const g = e.target.closest('.ed-grip'); if (!g || e.button) return; e.preventDefault(); g.focus(); g.setPointerCapture(e.pointerId); drag = g.closest('.block'); drag.classList.add('ed-drag'); });
profile.addEventListener('pointermove', e => {
  if (!drag) return;
  if (e.clientY < 70) scrollBy(0, -14); if (e.clientY > innerHeight - 70) scrollBy(0, 14);
  const at = document.elementFromPoint(e.clientX, e.clientY), t = at?.closest('.block'), c = at?.closest('.col');
  if (t && t !== drag) { const r = t.getBoundingClientRect(); e.clientY < r.top + r.height / 2 ? t.before(line) : t.after(line); }
  else if (at && at === c) { const n = $$('.block', c).find(b => b !== drag && b.getBoundingClientRect().top > e.clientY); n ? n.before(line) : c.append(line); }
});
const drop = () => { if (!drag) return; if (line.parentNode) { line.replaceWith(drag); save(); } drag.classList.remove('ed-drag'); drag = null; };
profile.addEventListener('pointerup', drop); profile.addEventListener('pointercancel', () => { line.remove(); drop(); });
function nudge(e, b) {
  const near = d => { let n = b; do n = n[d]; while (n && !n.matches('.block')); return n; };
  const k = e.key, cols = $$('.col'); let did = false;
  if (k === 'ArrowUp' && near('previousElementSibling')) { near('previousElementSibling').before(b); did = true; }
  if (k === 'ArrowDown' && near('nextElementSibling')) { near('nextElementSibling').after(b); did = true; }
  if (k === 'ArrowLeft' && b.parentNode !== cols[0]) { cols[0].append(b); did = true; }
  if (k === 'ArrowRight' && b.parentNode !== cols[1]) { cols[1].prepend(b); did = true; }
  if (/^Arrow/.test(k)) e.preventDefault();
  if (did) { save(); $('.ed-grip', b).focus(); b.scrollIntoView({ block: 'nearest' }); }
}

/* ---------- the finished page ---------- */
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const page = () => `<!DOCTYPE html>
<html lang="en" data-theme="${S.theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc($('h1', profile)?.textContent.trim() || 'My page')}</title>
<link rel="stylesheet" href="style.css">
${fontURL() ? `<link id="my-fonts" rel="stylesheet" href="${esc(fontURL())}">\n` : ''}<style id="my-style" data-state="${esc(JSON.stringify(S))}">
${rules()}
</style>
</head>
<body>

<div id="profile">${clean()}</div>

<script src="editor.js"><\/script>
</body>
</html>
`;

/* ---------- the panel ---------- */
const ui = document.createElement('aside'); ui.id = 'ed'; ui.setAttribute('aria-label', 'Customize your page');
const pickers = (o, a) => Object.entries(o).map(([k, n]) => `<button type="button" data-${a}="${k}" aria-pressed="false">${Array.isArray(n) ? n[0] : n}</button>`).join('');
const opts = '<option value="">Theme font</option>' + Object.keys(FONTS).map(f => `<option>${f}</option>`).join('');
ui.innerHTML = `
<div class="ed-bar"><b>Customize</b><button type="button" id="ed-undo" disabled>Undo</button><button type="button" id="ed-hide" aria-expanded="true">Hide</button></div>
<div class="ed-body">
<div class="ed-tabs" role="tablist">${['Theme', 'Colors', 'Fonts', 'Blocks', 'Code'].map((t, i) => `<button type="button" role="tab" id="ed-t-${i}" aria-controls="ed-p-${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${t}</button>`).join('')}</div>
<div id="ed-link" hidden><label>This link goes to<input id="ed-href" type="text"></label></div>
<div role="tabpanel" id="ed-p-0" aria-labelledby="ed-t-0"><div class="ed-themes">${Object.entries(THEMES).map(([k, n]) => `<button type="button" data-theme-pick="${k}" aria-pressed="false"><span data-theme="${k}"><i></i><i></i></span>${n}</button>`).join('')}</div>
  <h2>Background pattern</h2><div class="ed-row">${pickers(PATTERNS, 'pattern')}<button type="button" id="ed-bg">Use a photo</button></div></div>
<div role="tabpanel" id="ed-p-1" aria-labelledby="ed-t-1" hidden>${Object.entries(COLORS).map(([k, n]) => `<label class="ed-color">${n}<input type="color" id="ed-c-${k}" data-color="${k}"></label>`).join('')}<p id="ed-warn" role="status"></p><button type="button" id="ed-reset">Go back to the theme’s colors</button></div>
<div role="tabpanel" id="ed-p-2" aria-labelledby="ed-t-2" hidden><label>Headings<select id="ed-head">${opts}</select></label><label>Everything else<select id="ed-font">${opts}</select></label></div>
<div role="tabpanel" id="ed-p-3" aria-labelledby="ed-t-3" hidden><p>Drag a block by its name tab. Select any words or picture on the page to change them.</p><h2>Add a block</h2><div class="ed-row">${Object.keys(BLOCKS).map(b => `<button type="button" data-add="${b}">${b}</button>`).join('')}</div></div>
<div role="tabpanel" id="ed-p-4" aria-labelledby="ed-t-4" hidden><p>This is the CSS you’ve written so far.</p><pre id="ed-css" tabindex="0"></pre><p>${preview ? 'Copy your page and paste it over everything in index.html.' : 'Replace the index.html in your folder with this one.'}</p><div class="ed-row">${preview ? '' : '<button type="button" id="ed-get" class="ed-go">Download index.html</button>'}<button type="button" id="ed-copy"${preview ? ' class="ed-go"' : ''}>Copy the HTML</button><button type="button" id="ed-over">Start over</button></div></div>
<p id="ed-say" role="status"></p>
</div><input type="file" id="ed-file" accept="image/*" hidden><input type="file" id="ed-bgfile" accept="image/*" hidden>`;
const st = document.createElement('style'); st.textContent = `
#ed{position:fixed;z-index:9;right:0;top:0;bottom:0;width:320px;background:#fff;color:#111;font:15px/1.45 Arial,Helvetica,sans-serif;box-shadow:0 0 0 1px #0003,0 0 24px #0004;display:flex;flex-direction:column;color-scheme:light}
#ed *{box-sizing:border-box}#ed [hidden]{display:none!important}#ed p{margin:0 0 12px}#ed h2{font:700 15px/1.3 Arial,sans-serif;margin:20px 0 8px}
#ed button,#ed input[type=text],#ed select{font:inherit;min-height:44px;border:1px solid #767676;border-radius:6px;background:#fff;color:#111;padding:0 12px}
#ed button{cursor:pointer;font-weight:700}#ed button:hover{background:#eee}#ed button:disabled{color:#707070;border-color:#ccc;cursor:default}
#ed button[aria-pressed=true]{background:#111;color:#fff}#ed .ed-go{background:#0b57d0;border-color:#0b57d0;color:#fff}
#ed :focus-visible,.ed :focus-visible,.block [data-pic]:focus-visible{outline:3px solid #0b57d0;outline-offset:2px}
.ed-bar{display:flex;gap:8px;align-items:center;padding:8px 12px;background:#111;color:#fff}.ed-bar b{margin-right:auto;font-size:17px}#ed .ed-bar button{background:#111;color:#fff;border-color:#888}#ed .ed-bar button:disabled{color:#a0a0a0;border-color:#555}
.ed-body{overflow:auto;padding:0 12px 16px;flex:1}.ed-tabs{display:flex;position:sticky;top:0;background:#fff;margin:0 -12px 14px;padding:0 6px;border-bottom:1px solid #ccc;z-index:1}
#ed .ed-tabs button{flex:1;border:0;border-radius:0;padding:0 2px;background:none;font-weight:400}#ed .ed-tabs [aria-selected=true]{font-weight:700;box-shadow:inset 0 -3px #0b57d0}
.ed-themes{display:grid;grid-template-columns:1fr 1fr;gap:10px}#ed .ed-themes button{padding:6px;display:grid;gap:6px;height:auto}
.ed-themes span{display:grid;grid-template-columns:1fr 2fr;gap:4px;height:58px;padding:10px 12px;border-radius:3px;background-color:var(--page);background-image:var(--pattern);background-size:var(--pattern-size)}.ed-themes i{background:linear-gradient(var(--bar) 12px,var(--panel) 0)}.ed-themes i+i{background:linear-gradient(var(--bar2) 12px,var(--panel) 0)}
.ed-row{display:flex;flex-wrap:wrap;gap:8px}.ed-color{display:flex;justify-content:space-between;align-items:center;min-height:48px}.ed-color input{width:64px;height:40px;padding:2px;border:1px solid #767676;border-radius:6px;background:#fff}
#ed select,#ed input[type=text]{display:block;width:100%;margin:4px 0 14px;font-size:16px}#ed-warn:not(:empty){background:#fff0c2;padding:10px;border-radius:6px}
#ed-css{background:#111;color:#d6ffe9;font:13px/1.5 Consolas,Menlo,monospace;padding:12px;border-radius:6px;overflow:auto;max-height:220px;margin:0 0 14px;white-space:pre-wrap;overflow-wrap:anywhere}#ed-say{margin:14px 0 0!important}
body{padding-right:320px}
.block>.ed:not(.ed-song){position:absolute;right:0;top:0;transform:translateY(-50%);display:flex;opacity:0;z-index:3}.block:hover>.ed,.block:focus-within>.ed{opacity:1!important}
.ed button{font:700 13px/1 Arial,sans-serif;min-height:32px;border:1px solid #fff;background:#111;color:#fff;padding:0 10px;cursor:pointer;display:flex;align-items:center;gap:5px}.ed .ed-grip{cursor:grab;touch-action:none;border-radius:4px 0 0 4px}.ed .ed-x{border-radius:0 4px 4px 0;margin-left:-1px}
.block:hover,.block:focus-within{outline:2px dashed #0b57d0;outline-offset:3px}.ed-drag{opacity:.35}.ed-drop{height:8px;border-radius:4px;background:#0b57d0}
[contenteditable]:hover{outline:1px dotted currentColor}[contenteditable]:focus{outline:2px solid currentColor;outline-offset:2px}[data-pic]{cursor:pointer}
.ed-song{padding:0 8px 8px;font:14px/1.4 Arial,sans-serif;position:static;opacity:1;transform:none}.ed-song input{display:block;width:100%;min-height:44px;font:16px Arial,sans-serif;margin:4px 0 8px;padding:0 10px;border:1px solid #767676;background:#fff;color:#111}.ed-song button{min-height:44px;border-radius:6px;font-size:14px}.ed-song p:not(:empty){margin-top:8px}
@media(hover:none){.block>.ed:not(.ed-song){opacity:1}.ed button{min-height:36px}.col{gap:28px}}
@media(max-width:760px){body{padding:0 0 46vh}#ed{top:auto;left:0;width:auto;height:46vh;border-radius:12px 12px 0 0;overflow:hidden}.ed-themes{grid-template-columns:repeat(3,1fr)}.ed-color{display:inline-flex;width:49%;gap:6px;padding-right:12px;font-size:14px}}
#ed.ed-min{height:auto;bottom:0;top:auto}#ed.ed-min .ed-body{display:none}`;
document.head.append(st); document.body.append(ui);
const say = t => { $('#ed-say').textContent = t; };

const tabs = $$('[role=tab]', ui), open = i => tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; $('#ed-p-' + j).hidden = i !== j; });
tabs.forEach((t, i) => { t.onclick = () => { open(i); say(''); }; t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + tabs.length) % tabs.length; open(n); tabs[n].focus(); } }; });
ui.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.themePick) { S = { theme: d.themePick, vars: {}, fonts: [] }; paint(); save(); }
  if (d.pattern) { setPattern(d.pattern); paint(); save(); }
  if (d.add) { const [c, h] = BLOCKS[d.add], n = document.createElement('section'); n.className = 'block ' + c; n.dataset.block = d.add; n.innerHTML = h; $$('.col')[/Music|Links|Details/.test(d.add) ? 0 : 1].prepend(n); dress(); save(); n.scrollIntoView({ block: 'center' }); say(d.add + ' block added.'); }
});
ui.addEventListener('input', e => { if (e.target.dataset.color) setColor(e.target.dataset.color, e.target.value); if (e.target.id === 'ed-href' && linked) linked.setAttribute('href', /^\s*javascript:/i.test(e.target.value) ? '#' : e.target.value); });
ui.addEventListener('change', e => { if (e.target.matches('[data-color],#ed-href')) save(); if (e.target.id === 'ed-font') setFont('body', e.target.value); if (e.target.id === 'ed-head') setFont('head', e.target.value); });
$('#ed-reset').onclick = () => { Object.keys(COLORS).forEach(k => { delete S.vars[k]; delete S.vars[k + '-ink']; }); paint(); save(); };
$('#ed-undo').onclick = () => { last = past.pop(); load(last); try { localStorage.setItem(KEY, last); } catch {} status(); };
$('#ed-hide').onclick = e => { const m = ui.classList.toggle('ed-min'); e.target.textContent = m ? 'Show' : 'Hide'; e.target.setAttribute('aria-expanded', !m); document.body.style.padding = m ? '0 0 64px' : ''; };
$('#ed-file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { target.src = await shrink(f, 600); save(); } catch { say('That file isn’t a picture this browser can open. Try a JPG or PNG.'); } };
$('#ed-bg').onclick = () => $('#ed-bgfile').click();
$('#ed-bgfile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { S.pattern = 'photo'; S.vars.pattern = `url("${await shrink(f, 1200)}")`; S.vars['pattern-size'] = 'auto'; paint(); save(); } catch { say('That file isn’t a picture this browser can open. Try a JPG or PNG.'); } };
$('#ed-copy').onclick = async () => { try { await navigator.clipboard.writeText(page()); say('Copied.'); } catch { say('This browser blocked copying. Try again in another browser.'); } };
if ($('#ed-get')) $('#ed-get').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([page()], { type: 'text/html' })); a.download = 'index.html'; a.click(); say('Your page is downloading.'); };
const first = now();
$('#ed-over').onclick = () => { load(first); save(); say('You’re back to the page you started with. Select Undo to get your changes back.'); };

try { const t = localStorage.getItem(KEY); if (t) load(t); } catch {}
dress(); paint(); last = now(); status();
})();
