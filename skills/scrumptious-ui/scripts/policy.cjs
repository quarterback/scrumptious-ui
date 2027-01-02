const fs = require('node:fs');
const path = require('node:path');

const help = `Review a page with Playwright and Chromium installed in your project.

  npx scrumptious-ui check URL --report=audit.md --save=before.json
  npx scrumptious-ui check URL --compare=before.json --aar=review.md

  --preset=scrumptious|production|audit   Choose which findings stop a release
  --config=FILE                           Defaults to .scrumptiousrc.json
  --viewport=390x844,1440x900             Replace the usual 19 screen sizes
  --breaks=640,920                        Add widths at and around layout changes
  --scheme=light|dark                     Choose the color theme
  --tested="Empty results,Go back"        Record checks you completed yourself
  --out=DIR                               Save screenshots
  --format=text|json                      Choose what to print

Use the same screen sizes, theme, task and sample data for both runs.`;

function options(args) {
  const flags = {};
  for (const arg of args) {
    const match = /^--(out|scheme|breaks|viewport|config|report|aar|save|compare|format|preset|tested)=(.+)$/.exec(
      arg
    );
    if (!match) throw Error('Unknown or incomplete option ' + arg + '. Run check --help.');
    flags[match[1]] = match[2];
  }
  if (flags.aar && !flags.compare) throw Error('Add --compare=before.json to write an after-action review.');
  if (flags.viewport && flags.breaks) throw Error('Choose --viewport or --breaks.');
  const { scheme = 'light', format = 'json', config = '.scrumptiousrc.json' } = flags;
  if (!['light', 'dark'].includes(scheme) || !['json', 'text'].includes(format))
    throw Error('Choose light or dark and text or json.');
  const files = [flags.report, flags.aar, flags.save, flags.compare, config]
    .filter(Boolean)
    .map((f) => path.resolve(f));
  if (new Set(files).size !== files.length)
    throw Error('Choose different files for settings, measurements and reports.');
  const settings = flags.config || fs.existsSync(config) ? JSON.parse(fs.readFileSync(config, 'utf8')) : {};
  const object = (x) => x && typeof x === 'object' && !Array.isArray(x);
  if (
    !object(settings) ||
    Object.keys(settings).some((key) => !['preset', 'rules', 'decision', 'components'].includes(key))
  )
    throw Error('Check your settings. Use preset, rules, decision or components.');
  const { rules = {}, components = {}, decision } = settings;
  const preset = flags.preset ?? settings.preset ?? 'scrumptious';
  if (!['scrumptious', 'production', 'audit'].includes(preset))
    throw Error('Choose scrumptious, production or audit.');
  if (!object(rules)) throw Error('Provide a list of rules and their levels.');
  for (const [key, value] of Object.entries(rules)) {
    if (!Object.hasOwn(checks, key) || !['error', 'warn', 'off'].includes(value))
      throw Error('Check the rule ' + key + ' and use error, warn or off.');
  }
  const selectors = (x) =>
    object(x) && Object.entries(x).every(([name, s]) => name.trim() && typeof s === 'string' && s.trim());
  if (!selectors(components)) throw Error('Give each component a name and a CSS selector.');
  if (
    decision !== undefined &&
    (!object(decision) ||
      typeof decision.question !== 'string' ||
      !decision.question.trim() ||
      !selectors(decision.facts) ||
      !Object.keys(decision.facts).length)
  )
    throw Error('Give the decision a question and at least one fact with a CSS selector.');
  let screens;
  if (flags.viewport) {
    screens = [...new Set(flags.viewport.split(','))].map((value) => {
      if (!/^[1-9]\d{0,3}x[1-9]\d{0,3}$/.test(value)) throw Error('Use a screen size such as 390x844.');
      const [width, height] = value.split('x').map(Number);
      if (Math.max(width, height) > 8192) throw Error('Use screen sizes up to 8192 pixels.');
      return { width, height };
    });
  } else {
    if (flags.breaks && !/^\d+(,\d+)*$/.test(flags.breaks)) throw Error('Use breakpoints such as 640,920.');
    const widths = new Set([320, 390, 540, 896, 1152, 1360, 1600]);
    for (const width of [768, 1024, 1280, 1440, ...(flags.breaks?.split(',').map(Number) || [])]) {
      if (width < 2 || width > 8192) throw Error('Use a breakpoint from 2 to 8192.');
      for (const delta of [-1, 0, 1]) widths.add(width + delta);
    }
    screens = [...widths].sort((a, b) => a - b).map((width) => ({ width, height: 900 }));
  }
  const tested = [
    ...new Set(
      (flags.tested || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    ),
  ];
  return { ...flags, scheme, format, preset, rules, components, decision, screens, tested };
}

// Group, default severity, data field, explanation, next step.
const checks = {
  overflow: [
    'Functionality',
    'error',
    'overflow',
    'The page extends past the screen',
    'Check which section forces people to scroll sideways.',
  ],
  'page-errors': [
    'Functionality',
    'error',
    'errors',
    'The browser reported a page error',
    'Repeat the task with the browser console open.',
  ],
  'missing-facts': [
    'Functionality',
    'error',
    'missingFacts',
    'The page did not show all the information needed to decide',
    'Check the missing facts and their selectors.',
  ],
  'changed-controls': [
    'Functionality',
    'warn',
    'lost',
    'Some controls disappeared or became unavailable',
    'Find each action and try it. Restore any lost action.',
  ],
  'untested-states': [
    'Functionality',
    'warn',
    'untested',
    'Some earlier tests have no new result',
    'Repeat these checks and record what happened.',
  ],
  contrast: [
    'Accessibility',
    'error',
    'contrast',
    'Some text may be hard to read',
    'Increase the contrast between the text and its background.',
  ],
  'missing-alt': [
    'Accessibility',
    'error',
    'missingAlt',
    'An image lacks a text alternative',
    'Describe its purpose or use empty alt text for decoration.',
  ],
  'small-targets': [
    'Accessibility',
    'warn',
    'smallTargets',
    'Some controls may be hard to tap',
    'Check spacing and enlarge the tap area where needed.',
  ],
  'control-edges': [
    'Accessibility',
    'warn',
    'controlEdges',
    'Some fields may blend into the page',
    'Check whether people can see where to type.',
  ],
  'unknown-backgrounds': [
    'Accessibility',
    'warn',
    'unknownBackgrounds',
    'The checker could not measure some text contrast',
    'Inspect the text over images and gradients.',
  ],
  'arrow-glyphs': [
    'House style',
    'error',
    'arrowGlyphs',
    'The page uses arrows',
    'Use words that name the action or destination.',
  ],
  'font-sizes': [
    'House style',
    'error',
    'extraSizes',
    'The page uses more than eight text sizes',
    'Choose a smaller set of type styles.',
  ],
  'long-headings': [
    'House style',
    'warn',
    'longHeadings',
    'A heading spans more than three lines',
    'Check its wording and line breaks.',
  ],
};

function findings(rows, { preset, rules }) {
  const result = [];
  for (const [key, [category, level, field, problem, fix]] of Object.entries(checks)) {
    let severity = rules[key] ?? (preset === 'production' && category === 'House style' ? 'warn' : level);
    if (severity === 'off') continue;
    if (preset === 'audit') severity = 'warn';
    const hits = rows.filter((r) => (Array.isArray(r[field]) ? r[field].length : r[field] > 0));
    if (!hits.length) continue;
    const count = (r) => (Array.isArray(r[field]) ? r[field].length : r[field]);
    function impact(row) {
      if (field === 'smallTargets')
        return Math.max(...row[field].map((item) => 24 - Math.min(item.width, item.height)));
      if (field === 'contrast' || field === 'controlEdges')
        return Math.max(...row[field].map((item) => item.need / item.ratio));
      return count(row);
    }
    const worst = hits.reduce((a, b) => (impact(b) > impact(a) ? b : a));
    result.push({ key, category, severity, problem, fix, hits: hits.length, worst, count: count(worst), field });
  }
  return result;
}
module.exports = { options, findings, help };
