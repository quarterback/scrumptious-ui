const { screen } = require('./compare.cjs');
const { writeFile, mkdir } = require('node:fs/promises');
const { dirname } = require('node:path');

async function save(file, value) {
  if (!file) return;
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, value, 'utf8');
}
const number = (n) =>
  ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? n.toLocaleString('en-US');
const quantity = (n, s) => number(n) + ' ' + s + (n === 1 ? '' : 's');
const pixels = (n) => n.toLocaleString('en-US') + (n === 1 ? ' pixel' : ' pixels');
const size = (r) => (r.width === 390 ? 'Phone, ' : r.width === 1440 ? 'Desktop, ' : '') + screen(r) + ' pixels';
const safe = (value) =>
  String(value)
    .replace(/[\r\n\t]+/g, ' ')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replace(/([\[\]*_`\\])/g, '\\$1');
const cleared = {
  overflow: 'The page fits every screen width tested.',
  errors: 'The browser reported no page errors this time.',
  missingFacts: 'The checker found all required facts.',
  contrast: 'No measured text fell below the contrast target.',
  missingAlt: 'The checker found no more images missing a text alternative.',
  smallTargets: 'The checker found no more controls with a tap area under 24 pixels.',
  controlEdges: 'All measured field edges met the contrast target.',
  unknownBackgrounds: 'The checker could measure the backgrounds this time.',
  arrowGlyphs: 'The checker found no more arrow symbols.',
  extraSizes: 'Each page now uses eight text sizes or fewer.',
  longHeadings: 'No measured heading spans more than three lines.',
};
function details(issue) {
  const { field, worst, count } = issue;
  const data = worst[field];
  switch (field) {
    case 'overflow':
      return 'The page is ' + pixels(count) + ' too wide';
    case 'missingFacts':
    case 'untested':
      return 'Check ' + data.map(safe).join(', ');
    case 'arrowGlyphs':
      return (
        'The checker found ' +
        quantity(count, 'arrow') +
        ' in ' +
        (data[0].element === 'a' ? 'a link' : 'an element such as ' + safe(data[0].element))
      );
    case 'extraSizes':
      return 'The page uses ' + quantity(count, 'text size');
    case 'unknownBackgrounds':
      return 'Check ' + quantity(count, 'area') + ' by hand';
    case 'errors':
      return 'The browser reported ' + quantity(count, 'error');
    case 'lost':
      return safe(data[0]);
    case 'smallTargets': {
      const item = data.reduce((a, b) => (Math.min(a.width, a.height) <= Math.min(b.width, b.height) ? a : b));
      const component = worst.controls.find((c) => c.example === item.element && c.frame === item.frame);
      return (
        'The checker found ' +
        quantity(count, 'control') +
        ' under 24 pixels. For example, “' +
        safe(component?.component ?? item.element) +
        '” measures ' +
        item.width +
        ' × ' +
        item.height +
        ' pixels'
      );
    }
    case 'contrast':
    case 'controlEdges': {
      const item = data.reduce((a, b) => (a.ratio / a.need < b.ratio / b.need ? a : b));
      return safe(item.element) + ' measured ' + item.ratio + ':1 against a target of ' + item.need + ':1';
    }
    default:
      return 'The checker found ' + quantity(count, 'instance') + ', including ' + safe(data[0].element);
  }
}

function decision(rows, opts, baseline) {
  if (!opts.decision)
    return [
      'Decide what someone needs to know first. Check how far they must scroll to find the last detail they need.',
    ];
  const lines = ['**' + safe(opts.decision.question) + '**', ''];
  const worst = (list) => list.reduce((a, b) => ((a.scroll ?? Infinity) >= (b.scroll ?? Infinity) ? a : b));
  const picks = new Set([rows.find((r) => r.width === 390), rows.find((r) => r.width === 1440), worst(rows)]);
  if (baseline) {
    const old = worst(baseline.rows);
    picks.add(rows.find((r) => screen(r) === screen(old)));
  }
  for (const row of picks) {
    if (!row) continue;
    const before = baseline?.index.get(screen(row));
    const previous = !before
      ? ''
      : before.scroll === null
        ? 'The earlier page lacked a required fact. '
        : before.scroll === 0
          ? row.scroll === 0
            ? ''
            : 'All facts fit before. '
          : 'Before, you had to scroll down ' + pixels(before.scroll) + '. ';
    const amount = row.scroll / row.viewportHeight;
    const distance = amount > 0.1 ? ' (about ' + Math.round(amount * 100) + '% of the screen height)' : '';
    const result =
      row.last === null
        ? 'Could not find ' + row.missingFacts.map(safe).join(', ') + '.'
        : row.scroll
          ? 'Scroll down ' + pixels(row.scroll) + distance + ' to see “' + safe(row.last.name) + '” in full.'
          : 'All facts fit on the first screen. The last item, “' +
            safe(row.last.name) +
            ',” ends ' +
            pixels(row.last.bottom) +
            ' from the top.';
    lines.push('- **' + size(row) + '**. ' + previous + result);
  }
  const missing = rows.filter((r) => r.last === null).length;
  if (missing) lines.push('', 'At least one fact was missing at ' + quantity(missing, 'screen size') + '.');
  lines.push('', 'Check that you can read each item. A menu or a floating bar may cover it.');
  return lines;
}

function report(rows, opts, comparison, aar = false) {
  const { issues, resolved, changes, untested } = comparison;
  const baseline = aar ? comparison.baseline : null;
  const blockers = issues.filter((i) => i.severity === 'error');
  const ruleName = opts.preset === 'scrumptious' ? 'Scrumptious UI' : 'production';
  const status =
    opts.preset === 'audit'
      ? 'This review only reports findings. It does not block a release.'
      : blockers.length
        ? 'The page failed ' +
          quantity(blockers.length, 'check') +
          (blockers.length === 1 ? ' that blocks' : ' that block') +
          ' release under the ' +
          ruleName +
          ' rules.'
        : 'No automated check blocks release under the ' + ruleName + ' rules.';
  const lines = [aar ? '# After-action review' : '# Page review', ''];
  if (opts.decision) lines.push(...decision(rows, opts, baseline), '');
  lines.push(
    status,
    'The checker reviewed ' + quantity(rows.length, 'screen size') + ' in the ' + opts.scheme + ' theme.',
    ''
  );
  if (changes.some((c) => c.type === 'review'))
    lines.push(
      '**Before you publish, check whether people can still use every action on the original page.**',
      ''
    );
  if (aar) {
    lines.push('## What changed', '');
    for (const issue of resolved) lines.push('- ' + cleared[issue.field]);
    const rest = changes.filter((c) => c.type !== 'review').sort((a, b) => b.magnitude - a.magnitude);
    if (!rest.length && !resolved.length)
      lines.push('The checker found no new controls or changes to the sizes it compared.');
    for (const change of rest) lines.push('- ' + safe(change.description) + ' at ' + screen(change.row) + '.');
    lines.push('', '## Which actions need another look?', '');
    const review = changes.filter((c) => c.type === 'review');
    if (!review.length) lines.push('The checker found no missing controls among the ones it could match.');
    for (const change of review) lines.push('- ' + safe(change.description) + ' at ' + screen(change.row) + '.');
    if (review.length)
      lines.push(
        '',
        'Try each action. If it moved, confirm that people can still find it. Restore any action that was lost.'
      );
    if (untested.length)
      lines.push(
        '',
        'Repeat the checks that have no result for the revised page.',
        '',
        ...untested.map((t) => '- ' + safe(t))
      );
    lines.push('');
    const row = rows.find((r) => r.width === 390) || rows[0];
    const prior = baseline.index.get(screen(row));
    const roles = new Set([...Object.keys(prior.roles), ...Object.keys(row.roles)]);
    if (roles.size) {
      lines.push('## Controls at ' + screen(row), '', '| Control | Before | After |', '| --- | ---: | ---: |');
      for (const role of roles)
        lines.push('| ' + safe(role) + ' | ' + (prior.roles[role] || 0) + ' | ' + (row.roles[role] || 0) + ' |');
      lines.push('');
    }
  }
  for (const category of ['Functionality', 'Accessibility', 'House style']) {
    const group = issues.filter(
      (i) => i.category === category && !(aar && ['lost', 'untested'].includes(i.field) && i.severity !== 'error')
    );
    if (!group.length) continue;
    lines.push('## ' + category, '');
    for (const issue of group.sort((a, b) => Number(b.severity === 'error') - Number(a.severity === 'error'))) {
      const where =
        issue.field === 'untested'
          ? ''
          : ' This affects ' + quantity(issue.hits, 'screen size') + ' (' + screen(issue.worst) + ' shown). ';
      const level = issue.severity === 'error' ? 'Blocks release' : 'Review';
      lines.push(
        '- **' + level + '**. ' + issue.problem + '.' + (where || ' ') + details(issue) + '. ' + issue.fix
      );
    }
    lines.push('');
  }
  lines.push('## What to verify next', '');
  if (!opts.decision) lines.push(...decision(rows, opts, baseline), '');
  if (opts.tested.length)
    lines.push('The reviewer marked these tests complete.', '', ...opts.tested.map((t) => '- ' + safe(t)), '');
  if (rows.some((r) => r.controls.some((c) => !c.fingerprint)))
    lines.push('The browser could not compare control labels or destinations. Check them by hand.', '');
  lines.push(
    'Try the main task on a phone and with a keyboard. Make a mistake, correct it and finish the task. The checker measures the page without clicking controls. It cannot tell whether someone finished faster or whether every action still works.'
  );
  return lines.join('\n') + '\n';
}

async function publishResults(rows, opts, comparison) {
  const audit = report(rows, opts, comparison);
  const aar = comparison.baseline && report(rows, opts, comparison, true);
  await save(opts.report, audit);
  await save(opts.aar, aar);
  if (opts.format === 'text') process.stdout.write(aar || audit);
  else {
    console.log(JSON.stringify(rows, null, 2));
    for (const issue of comparison.issues)
      console.error(
        (issue.severity === 'error' ? 'Blocks release' : 'Review') +
          ' — ' +
          issue.category +
          '. ' +
          issue.problem +
          '. ' +
          details(issue) +
          ' (' +
          screen(issue.worst) +
          ').'
      );
  }
  if (comparison.issues.some((issue) => issue.severity === 'error')) process.exitCode = 1;
}
module.exports = { publishResults, save };
