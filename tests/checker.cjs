// Exercise the CLI, including a defect one pixel below a breakpoint.
const assert = require('node:assert/strict');
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { pathToFileURL } = require('node:url');
const { spawnSync } = require('node:child_process');
const directory = mkdtempSync(join(tmpdir(), 'grid-test-'));
const cli = join(__dirname, '../skills/interface-editing/scripts/check-layout.cjs');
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
  const passed = check(join(__dirname, '../skills/interface-editing/assets/reference.html'), 0);
  assert.equal(passed.length, 22);
  assert.ok(passed.every(row => row.overflow === 0 && !row.arrowGlyphs.length && row.errors.length === 0));
  console.log('CLI detected isolated overflow and arrow glyphs and passed all 22 reference widths');
} finally {
  rmSync(directory, {recursive:true, force:true});
}
