// Rebuild skills/scrumptious-ui/assets/colors.json from the published color systems.
// Run from a folder where @radix-ui/colors, @carbon/colors and open-color are installed:
//   npm install --no-save @radix-ui/colors @carbon/colors open-color && node tools/build-colors.cjs
const fs = require('node:fs');
const path = require('node:path');
const radix = require('@radix-ui/colors');
const carbon = require('@carbon/colors');
const open = require('open-color/open-color.json');
const version = name => require(name + '/package.json').version;
const steps = (scale, prefix) => Array.from({ length: 12 }, (_, i) => scale[prefix + (i + 1)]);
const carbonSteps = name => [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(s => carbon[name][s]);
const purple = new Set(['plum', 'purple', 'violet', 'iris', 'indigo', 'grape', 'mauve']);
const radixAccents = ['tomato', 'red', 'ruby', 'crimson', 'pink', 'plum', 'purple', 'violet', 'iris', 'indigo', 'blue', 'cyan', 'teal', 'jade', 'green', 'grass', 'brown', 'orange', 'sky', 'mint', 'lime', 'yellow', 'amber', 'gold', 'bronze'];
const data = {
  about: 'Color scales from published design systems. The style generator builds every palette from one neutral scale and one accent scale of a single system, plus that system\u2019s red, green and amber or yellow scales for status messages only.',
  systems: [
    {
      name: 'Radix Colors', url: 'https://www.radix-ui.com/colors', license: 'MIT', version: version('@radix-ui/colors'), steps: 12, ownDark: true,
      neutrals: Object.fromEntries(['gray', 'mauve', 'slate', 'sage', 'olive', 'sand'].map(n => [n, { light: steps(radix[n], n), dark: steps(radix[n + 'Dark'], n) }])),
      accents: Object.fromEntries(radixAccents.map(n => [n, { light: steps(radix[n], n), dark: steps(radix[n + 'Dark'], n), purple: purple.has(n) || undefined }])),
      // Radix recommends these neutral and accent pairings. Gray goes with anything.
      pairs: { mauve: ['tomato', 'red', 'ruby', 'crimson', 'pink', 'plum', 'purple', 'violet'], slate: ['iris', 'indigo', 'blue', 'sky', 'cyan'], sage: ['mint', 'teal', 'jade', 'green'], olive: ['grass', 'lime'], sand: ['yellow', 'amber', 'orange', 'brown', 'gold', 'bronze'] },
      status: { danger: 'red', success: 'green', warning: 'amber' },
    },
    {
      name: 'IBM Carbon', url: 'https://carbondesignsystem.com/elements/color/overview/', license: 'Apache-2.0', version: version('@carbon/colors'), steps: 10, white: '#ffffff', black: '#000000',
      neutrals: Object.fromEntries(['gray', 'coolGray', 'warmGray'].map(n => [n, { light: carbonSteps(n) }])),
      accents: Object.fromEntries(['red', 'magenta', 'purple', 'blue', 'cyan', 'teal', 'green', 'orange', 'yellow'].map(n => [n, { light: carbonSteps(n), purple: purple.has(n) || undefined }])),
      status: { danger: 'red', success: 'green', warning: 'yellow' },
    },
    {
      name: 'Open Color', url: 'https://yeun.github.io/open-color/', license: 'MIT', version: version('open-color'), steps: 10, white: '#ffffff', black: '#000000',
      neutrals: { gray: { light: open.gray } },
      accents: Object.fromEntries(['red', 'pink', 'grape', 'violet', 'indigo', 'blue', 'cyan', 'teal', 'green', 'lime', 'yellow', 'orange'].map(n => [n, { light: open[n], purple: purple.has(n) || undefined }])),
      status: { danger: 'red', success: 'green', warning: 'orange' },
    },
  ],
};
fs.writeFileSync(path.join(__dirname, '../skills/scrumptious-ui/assets/colors.json'), JSON.stringify(data, null, 1) + '\n');
console.log('wrote colors.json');
