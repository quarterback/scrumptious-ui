const { readFileSync } = require('node:fs');
const { findings } = require('./policy.cjs');

const screen = (r) => r.width + ' × ' + r.viewportHeight;
function readBaseline(file, opts) {
  if (!file) return null;
  const data = JSON.parse(readFileSync(file, 'utf8'));
  if (
    data?.schema !== 1 ||
    !Array.isArray(data.rows) ||
    !Array.isArray(data.tested) ||
    !data.rows.every((r) => r && Array.isArray(r.controls) && Array.isArray(r.positions))
  ) {
    throw Error('Use a baseline created with --save in Scrumptious UI 0.5.0 or later.');
  }
  if (
    data.question !== (opts.decision?.question ?? null) ||
    JSON.stringify(data.facts) !== JSON.stringify(Object.keys(opts.decision?.facts || {}).sort())
  ) {
    throw Error('Compare the same question and fact names. You can change their CSS selectors.');
  }
  const index = new Map(data.rows.map((r) => [screen(r), r]));
  if (
    index.size !== opts.screens.length ||
    opts.screens.some(
      ({ width, height }) => index.get(screen({ width, viewportHeight: height }))?.scheme !== opts.scheme
    )
  ) {
    throw Error('Use the same screen sizes and color theme as the first check.');
  }
  return { ...data, index };
}

function snapshot(rows, options) {
  // Keep page titles and raw exception messages out of saved comparisons.
  return {
    schema: 1,
    question: options.decision?.question ?? null,
    facts: Object.keys(options.decision?.facts || {}).sort(),
    tested: options.tested,
    rows: rows.map(({ title, errors, ...rest }) => ({ ...rest, errors: errors.length })),
  };
}

function groups(row) {
  const map = new Map();
  for (const item of row.controls) {
    const key = JSON.stringify([item.frame, item.role, item.component]);
    if (!map.has(key)) map.set(key, { ...item, count: 0, enabled: 0, signatures: new Map() });
    const group = map.get(key);
    group.count++;
    if (!item.disabled) group.enabled++;
    group.signatures.set(item.fingerprint, (group.signatures.get(item.fingerprint) || 0) + 1);
    group.width = Math.min(group.width, item.width);
    if (item.height < group.height) {
      group.height = item.height;
      group.example = item.example;
    }
  }
  return map;
}

function controlName(group) {
  if (group.component === group.example && /^[a-z]+$/.test(group.component)) return 'The ' + group.role;
  return 'The “' + group.component + '” ' + group.role;
}

function compare(rows, baseline, opts) {
  const changes = new Map();
  const untested = baseline ? baseline.tested.filter((test) => !opts.tested.includes(test)) : [];
  function add(key, type, description, row, magnitude) {
    const id = key + '/' + type;
    const prior = changes.get(id);
    if (!prior || magnitude > prior.magnitude)
      changes.set(id, { type, description, row, magnitude, hits: prior?.hits || 0 });
    changes.get(id).hits++;
  }
  for (const row of rows) {
    row.missingFacts = row.positions.filter((f) => f.bottom === null).map((f) => f.name);
    row.last =
      row.positions.length && !row.missingFacts.length
        ? row.positions.reduce((a, b) => (b.bottom > a.bottom ? b : a))
        : null;
    row.scroll = row.last ? Math.max(0, row.last.bottom - row.viewportHeight) : null;
    row.extraSizes = row.fontSizes.length > 8 ? row.fontSizes.length : 0;
    row.roles = {};
    for (const control of row.controls) row.roles[control.role] = (row.roles[control.role] || 0) + 1;
    row.lost = [];
    row.untested = untested;
    if (!baseline) continue;
    const before = baseline.index.get(screen(row));
    const past = groups(before),
      now = groups(row);
    for (const [key, previous] of past) {
      const current = now.get(key);
      const name = controlName(previous);
      const count = current?.count || 0;
      const enabled = current?.enabled || 0;
      let concern;
      if (!count) concern = name + ' no longer appears';
      else if (count < previous.count)
        concern = name + ' went from ' + previous.count + ' to ' + count + ' on the page';
      else if (enabled < previous.enabled)
        concern = name + ' went from ' + previous.enabled + ' to ' + enabled + ' available';
      else if (
        [...previous.signatures].some(
          ([signature, n]) => signature && (current.signatures.get(signature) || 0) < n
        )
      )
        concern = name + ' may have a different label or destination';
      if (concern) {
        row.lost.push(concern);
        add(key, 'review', concern, row, Math.max(previous.count - count, previous.enabled - enabled, 0));
      }
      if (!current) continue;
      if (count > previous.count)
        add(
          key,
          'added',
          name + ' went from ' + previous.count + ' to ' + count + ' on the page',
          row,
          count - previous.count
        );
      for (const axis of ['height', 'width']) {
        const diff = current[axis] - previous[axis];
        if (!diff) continue;
        const subject =
          current.count > 1 ? name.replace(/^The /, axis === 'height' ? 'The shortest ' : 'The narrowest ') : name;
        const description =
          subject +
          ' changed from ' +
          previous[axis] +
          ' to ' +
          current[axis] +
          ' pixels ' +
          (axis === 'height' ? 'tall' : 'wide');
        add(key, axis + Math.sign(diff), description, row, Math.abs(diff));
      }
    }
    for (const [key, current] of now)
      if (!past.has(key)) {
        add(
          key,
          'added',
          controlName(current) + ' now appears ' + (current.count === 1 ? 'once' : current.count + ' times'),
          row,
          current.count
        );
      }
    if (before.fontSizes.length && row.fontSizes.length && before.fontSizes[0] !== row.fontSizes[0]) {
      const diff = row.fontSizes[0] - before.fontSizes[0];
      add(
        'text',
        'size' + Math.sign(diff),
        'The smallest text went from ' + before.fontSizes[0] + ' to ' + row.fontSizes[0] + ' pixels',
        row,
        Math.abs(diff)
      );
    }
  }
  const issues = findings(rows, opts);
  const earlier = baseline ? findings(baseline.rows, opts) : [];
  const resolved = earlier.filter(
    (old) => !['lost', 'untested'].includes(old.field) && !issues.some((now) => now.key === old.key)
  );
  return { issues, resolved, changes: [...changes.values()], untested, baseline };
}
module.exports = { readBaseline, snapshot, compare, screen };
