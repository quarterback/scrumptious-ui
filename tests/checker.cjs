// Exercise the CLI, including a defect one pixel below a breakpoint.
const assert = require('node:assert/strict');
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { pathToFileURL } = require('node:url');
const { spawnSync } = require('node:child_process');
const directory = mkdtempSync(join(tmpdir(), 'grid-test-'));
const cli = join(__dirname, '../skills/scrumptious-ui/scripts/check-layout.cjs');
function check(file, status) {
  const result = spawnSync(process.execPath, [cli, pathToFileURL(file).href, '--breaks=680'], { encoding:'utf8', timeout:90000 });
  assert.equal(result.status, status, result.stderr || String(result.error));
  return JSON.parse(result.stdout);
}
try {
  const sample = join(directory, 'fixture.html');
  writeFileSync(sample, '<!doctype html><title>Fault</title><style>@media (width:679px) {body {width:720px}}</style><p>Visible content</p>');
  const broken = check(sample, 1);
  assert.deepEqual(broken.filter(row => row.overflow).map(row => row.width), [679]);
  // Only the middle width shows these controls. Keep source code and comparisons valid.
  writeFileSync(sample, `<!doctype html><title>Controls</title>
    <style>
      nav { display:none }
      @media (width:680px) { nav { display:block } }
      button::after { content:"\\2197" }
    </style>
    <p>Back to results</p><p>Price &lt;= 20</p><p>« Retour »</p><code>items.map(x => x + 1)</code>
    <nav>
      <a href="/">Next &rarr;</a>
      <button aria-label="Back &#8592;">Back</button>
      <span></span>
      <input type="button" value="Next -&gt;">
      <iframe title="Pagination" srcdoc="<a href='#'>Next &amp;rarr;</a>"></iframe>
    </nav>
    <script>
      document.querySelector('span').attachShadow({mode:'open'}).innerHTML =
        '<b>' + String.fromCodePoint(0x2192) + '</b>';
    </script>`);
  const controls = check(sample, 1);
  assert.ok(controls.every(row => !row.overflow && !row.errors.length));
  assert.deepEqual(controls.filter(row => row.arrowGlyphs.length).map(row => row.width), [680]);
  assert.deepEqual(controls.find(row => row.width === 680).arrowGlyphs.map(hit => hit.source),
    ['text', 'aria-label', '::after', 'text', 'value', 'text']);
  // Contrast fails the run. Control edges and small targets are reported for review.
  writeFileSync(sample, `<!doctype html><title>Contrast</title>
    <style>
      body { background: #fff; color: #1a1a1a }
      .faint { color: #999 }
      .big { color: #888; font-size: 32px }
      .over { background: #222; color: #444 }
      input { border: 1px solid #e5e5e5; background: #fff; padding: 8px }
      .tiny { display: inline-block; width: 16px; height: 16px; padding: 0; border: 0 }
      @media (prefers-color-scheme: dark) { body { background: #111; color: #333 } }
    </style>
    <p>Readable</p><p class="faint">Faint</p><p class="big">Large</p><p class="over">Dark on dark</p>
    <button disabled class="faint">Disabled</button>
    <label>Email <input value="a@example.com"></label>
    <button class="tiny" aria-label="Close">x</button>
    <p>Read the <a href="#">full terms</a> before you pay.</p>`);
  const access = check(sample, 1).find(row => row.width === 390);
  assert.deepEqual(access.contrast.map(hit => hit.element).sort(), ['p.faint', 'p.over']);
  assert.equal(access.contrast.find(hit => hit.element === 'p.faint').ratio, 2.85);
  assert.deepEqual(access.controlEdges.map(hit => hit.element), ['input']);
  assert.deepEqual(access.smallTargets.map(hit => hit.element), ['button.tiny']);
  const dark = spawnSync(process.execPath, [cli, pathToFileURL(sample).href, '--scheme=dark'], { encoding:'utf8', timeout:90000 });
  assert.equal(dark.status, 1);
  assert.ok(JSON.parse(dark.stdout).every(row => row.scheme === 'dark' && row.contrast.some(hit => hit.element === 'p')));
  // Images without alt text and pages with more than eight text sizes fail.
  writeFileSync(sample, `<!doctype html><title>Images and type</title>
    <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="40" height="40">
    <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="" width="40" height="40">
    ${[10, 12, 14, 16, 18, 20, 24, 28, 32, 40].map(size => `<p style="font-size:${size}px">Size ${size}</p>`).join('')}`);
  const loose = check(sample, 1).find(row => row.width === 390);
  assert.deepEqual(loose.missingAlt.map(hit => hit.element), ['img']);
  assert.equal(loose.fontSizes.length, 10);
  const passed = check(join(__dirname, '../skills/scrumptious-ui/assets/reference.html'), 0);
  assert.equal(passed.length, 22);
  assert.ok(passed.every(row => row.overflow === 0 && !row.arrowGlyphs.length && row.errors.length === 0 &&
    !row.contrast.length && !row.controlEdges.length && !row.smallTargets.length &&
    !row.missingAlt.length && row.fontSizes.length <= 8));
  console.log('CLI detected isolated overflow, arrow glyphs, low contrast, faint control edges, small targets, missing alt text and loose type scales, and passed all 22 reference widths');
} finally {
  rmSync(directory, {recursive:true, force:true});
}
