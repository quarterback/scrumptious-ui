#!/usr/bin/env node
// Installs the Scrumptious UI skills. The skills CLI finds the person's agents
// and puts the files where each one looks for them. It fetches from GitHub so
// that `npx skills update` keeps working and the lock file has a usable source.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const args = process.argv.slice(2);
const has = (...names) => args.some(arg => names.includes(arg.split('=')[0]));

if (has('--version', '-v')) {
  console.log(JSON.parse(readFileSync(root + '/package.json', 'utf8')).version);
  process.exit(0);
}
if (has('--help', '-h')) {
  console.log(`Install the Scrumptious UI design skills for your AI coding agent.

  npx scrumptious-ui                     Install all three skills in this project
  npx scrumptious-ui -g                  Install them for every project
  npx scrumptious-ui --skill ux-writing  Install one skill
  npx scrumptious-ui -y                  Skip the questions

Skills: interface-editing, information-architecture, ux-writing
The installer passes options such as --agent <name> to the skills CLI.
If your agent isn’t listed, see the manual setup instructions at
https://github.com/quarterback/scrumptious-ui#use-the-skills-with-other-agents`);
  process.exit(0);
}

const chosen = has('--skill', '-s', '--all', '--list', '-l') ? [] : ['--skill', 'interface-editing', 'information-architecture', 'ux-writing'];
const windows = process.platform === 'win32';
const quote = value => (windows ? `"${value}"` : value);
// Settings from the npx that started this script would change what the next one runs.
const env = { ...process.env };
for (const name of ['npm_config_package', 'npm_config_call']) delete env[name];
const result = spawnSync('npx', ['--yes', 'skills@1', 'add', 'quarterback/scrumptious-ui', ...args.map(quote), ...chosen], { stdio: 'inherit', shell: windows, env });

if (result.error) console.error('The installer couldn’t start npx. Check that Node.js and npm are installed, then run the command again.');
process.exit(result.status ?? 1);
