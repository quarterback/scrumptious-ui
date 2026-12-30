// Check the style generator: same seed, same options; every pair passes; bans hold; formats parse.
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const script = join(__dirname, '../skills/scrumptious-ui/scripts/style.cjs');
const { generate, contrast, color } = require(script);
const fonts = require('../skills/scrumptious-ui/assets/fonts.json');
const { systems } = require('../skills/scrumptious-ui/assets/colors.json');

assert.equal(contrast(color(1, 0, 0), color(0, 0, 0)).toFixed(0), '21');
assert.equal(new Set(generate({ name: 'three-systems' }).options.map(o => o.colors.system)).size, 3);
assert.deepEqual(generate({ name: 'harbor-bakery' }), generate({ name: 'harbor-bakery' }));
assert.notDeepEqual(generate({ name: 'harbor-bakery' }).options[0].light.roles.primary,
  generate({ name: 'harbor-bakery', seed: 'second look' }).options[0].light.roles.primary);

const avoid = new Set(fonts.avoid);
let options = 0;
for (let i = 0; i < 40; i++) {
  for (const o of generate({ name: 'project-' + i }).options) {
    options++;
    for (const t of [o.light, o.dark]) {
      for (const check of t.checks) if (check.need) assert.ok(check.ratio >= check.need, `${check.fg} on ${check.bg}`);
      for (const role of ['primary', 'secondary', 'link', 'ground']) {
        const s = t.roles[role];
        assert.ok(!(s.c > 0.04 && s.h >= 262 && s.h <= 318), `purple ${role} in project-${i}`);
      }
      const g = o.light.roles.ground;
      assert.ok(!(g.l > 0.86 && g.h >= 45 && g.h <= 115 && g.c > 0.005 && g.c < 0.06), `cream ground in project-${i}`);
    }
    // Two color systems at most: every role outside status comes from the neutral or accent scale.
    const sys = systems.find(x => x.name === o.colors.system);
    const allowed = new Set([sys.white, sys.black, ...Object.values(sys.neutrals[o.colors.neutral]).flat(),
      ...Object.values(sys.accents[o.colors.accent]).filter(Array.isArray).flat()].filter(Boolean).map(h => h.toLowerCase()));
    for (const t of [o.light, o.dark]) {
      for (const [role, c] of Object.entries(t.roles)) {
        if (/danger|success|warning/.test(role)) continue;
        assert.ok(allowed.has(c.hex), `${role} ${c.hex} is outside ${o.colors.neutral} and ${o.colors.accent} in project-${i}`);
      }
    }
    for (const f of Object.values(o.fonts)) assert.ok(!avoid.has(f.name));
    assert.ok(Object.keys(o.type.roles).length >= 7);
  }
}
const sizes = new Set(Object.values(generate({ name: 'size-count' }).options[0].type.roles)
  .filter(r => r.font !== 'mono').map(r => r.size.css));
assert.ok(sizes.size <= 7, 'seven sizes or fewer');

const lifted = generate({ name: 'lavender-studio', allow: ['purple'] });
assert.ok(lifted.options.length === 3);
// A brand color picks the closest accent scale in every option.
for (const o of generate({ name: 'brand-check', brand: '#f95fab' }).options) assert.match(o.colors.accent, /pink|crimson|magenta|ruby/);

// The seed comes from package.json when no name is given.
const dir = mkdtempSync(join(tmpdir(), 'style-test-'));
try {
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'river-clinic' }));
  const run = args => spawnSync(process.execPath, [script, ...args], { cwd: dir, encoding: 'utf8' });
  const report = run([]);
  assert.equal(report.status, 0, report.stderr);
  assert.match(report.stdout, /Seed: "river-clinic"/);
  for (const format of ['css', 'shadcn', 'tailwind']) {
    const out = run(['--option=2', '--format=' + format]);
    assert.equal(out.status, 0, out.stderr);
    assert.equal((out.stdout.match(/{/g) || []).length, (out.stdout.match(/}/g) || []).length, format + ' braces');
    assert.ok(!/--text-(\w+): var\(--text-\1\)/.test(out.stdout), format + ' has a circular variable');
  }
  const tokens = JSON.parse(run(['--option=1', '--format=tokens']).stdout);
  assert.equal(tokens.color.light.ground.$value.colorSpace, 'oklch');
  assert.equal(run(['--format=css']).status, 2);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`Style generator passed ${options} options: real color systems, two scales, contrast, bans, fonts, seven sizes and four formats`);
