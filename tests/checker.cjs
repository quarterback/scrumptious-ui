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
  const passed = check(join(__dirname, '../skills/interface-editing/assets/reference.html'), 0);
  assert.equal(passed.length, 22);
  assert.ok(passed.every(row => row.overflow === 0 && row.errors.length === 0));
  console.log('CLI detected the isolated defect and passed all 22 reference widths');
} finally {
  rmSync(directory, {recursive:true, force:true});
}
