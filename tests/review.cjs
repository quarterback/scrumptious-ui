// Run a small, deliberately incomplete redesign through the public CLI.
const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, writeFileSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { pathToFileURL } = require('node:url');
const { spawnSync } = require('node:child_process');
const dir = mkdtempSync(join(tmpdir(), 'scrumptious-review-'));
const cli = join(__dirname, '../bin/scrumptious-ui.mjs');
const file = join(dir, 'index.html');
const config = join(dir, '.scrumptiousrc.json');
const options = {
  decision: { question: 'Can I book a room?', facts: { Dates: '.dates', 'Total price': '.price' } },
  components: { 'Check dates': '.check', 'Save room': '.save', 'Next room': 'a' },
};
function check(status, ...args) {
  const run = spawnSync(
    process.execPath,
    [cli, 'check', pathToFileURL(file).href, '--viewport=390x844,1440x900', ...args],
    {
      cwd: dir,
      env: {
        ...process.env,
        NODE_PATH: require('node:path').dirname(
          require('node:path').dirname(require.resolve('playwright/package.json'))
        ),
      },
      encoding: 'utf8',
      timeout: 30000,
    }
  );
  assert.equal(run.status, status, run.stderr + run.stdout);
  return run.stdout || run.stderr;
}
const read = (name) => readFileSync(join(dir, name), 'utf8');
const page = (top, h, extra = '') => `<!doctype html><title>Private booking</title>
<style>
body {margin:0;color:#111;background:white}
button {height:${h}px;width:110px}
.price {position:absolute;top:${top}px;height:20px}
@media(min-width:800px){.price{top:160px}button{height:44px}}
</style>
<div class="dates">June 10</div><div class="price">Private price</div>
<button class="check">Private option</button><button class="check">Private option</button>
${extra}`;
try {
  writeFileSync(config, JSON.stringify(options));
  writeFileSync(file, page(1100, 18, '<button class="save">Save</button><a href="/private">Next &rarr;</a>'));
  const initial = check(1, '--save=before.json', '--report=before.md', '--tested=Go back,Empty results');
  assert.match(initial, /House style/);
  assert.match(initial, /276 pixels/);
  assert.match(initial, /three controls under 24/);
  assert.equal(initial, read('before.md'));
  assert.doesNotMatch(read('before.json') + initial, /Private|\/private/);
  const before = JSON.parse(read('before.json'));
  assert.equal(before.rows[0].scroll, 276);
  assert.equal(before.rows[1].scroll, 0);
  assert.equal(before.rows[0].controls.filter((c) => c.role === 'button').length, 3);
  assert.match(check(0, '--preset=production'), /No automated check blocks/);
  writeFileSync(
    file,
    page(120, 44, '<button class="save" disabled>Save</button><a href="/changed">Next &rarr;</a>')
  );
  const altered = check(0, '--preset=audit', '--compare=before.json');
  assert.match(altered, /different label or destination/);
  assert.match(altered, /0 available/);
  writeFileSync(file, page(120, 44));
  const after = check(0, '--compare=before.json', '--report=after.md', '--aar=record.md', '--tested=Go back');
  assert.equal(after, read('record.md'));
  assert.match(read('after.md'), /^# Page review/);
  assert.match(after, /Empty results/);
  assert.match(after, /Save room/);
  assert.match(after, /All facts fit on the first screen/);
  assert.equal((after.match(/18 to 44 pixels/g) || []).length, 1);
  assert.match(after, /390 × 844/);
  assert.doesNotMatch(after, /Private/);
  writeFileSync(
    config,
    JSON.stringify({ ...options, rules: { 'changed-controls': 'error', 'small-targets': 'error' } })
  );
  check(1, '--compare=before.json');
  check(0, '--compare=before.json', '--preset=audit');
  writeFileSync(file, page(120, 18));
  check(1);
  writeFileSync(file, page(120, 44).replace('class="price"', 'hidden'));
  assert.match(check(1), /Could not find Total price/);
  assert.match(check(2, '--compare=before.json', '--scheme=dark'), /same screen sizes/);
  assert.match(check(2, '--aar=record.md'), /compare/);
  assert.match(check(2, '--compare=before.json', '--save=before.json'), /different files/);
  assert.match(check(2, '--preset=bogus'), /Choose scrumptious/);
  writeFileSync(config, JSON.stringify({ rules: { typo: 'warn' } }));
  assert.match(check(2), /typo/);
  console.log(
    'Page reviews, comparisons, after-action reviews, missing controls, facts, states and enforcement passed'
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
