#!/usr/bin/env node
// Run from the application so a separately installed skill can use its Playwright.
const { createRequire } = require('node:module');
const { mkdir } = require('node:fs/promises');
const path = require('node:path');

async function run([target, ...options]) {
  if (!target) throw Error('Provide a local page URL, optionally --breaks=640,920 and --out=directory');
  const url = new URL(target);
  if (!['http:', 'https:', 'file:'].includes(url.protocol)) throw Error('Use http, https or file');
  const widths = new Set([320, 390, 540, 896, 1152, 1360, 1600]);
  const breaks = [768, 1024, 1280, 1440];
  let out;
  for (const option of options) {
    if (option.startsWith('--out=') && option.length > 6) out = option.slice(6);
    else if (/^--breaks=\d+(,\d+)*$/.test(option)) breaks.push(...option.slice(9).split(',').map(Number));
    else throw Error('Unknown or invalid option ' + option);
  }
  for (const width of breaks) {
    if (width < 2 || width > 8192) throw Error('Use a breakpoint from 2 to 8192');
    for (const delta of [-1, 0, 1]) widths.add(width + delta);
  }
  if (out) await mkdir(out, { recursive: true });
  const project = createRequire(path.resolve('package.json'));
  const { chromium } = project('playwright');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const results = [];
  try {
    for (const width of [...widths].sort((a, b) => a - b)) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.setDefaultTimeout(15000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const response = await page.goto(url.href);
      if (response && !response.ok()) throw Error('Page returned HTTP ' + response.status());
      await page.waitForFunction(() => document.fonts.status === 'loaded', null, { timeout: 10000, polling: 50 });
      const metrics = await page.evaluate(() => {
        const root = document.documentElement;
        return { title: document.title, overflow: root.scrollWidth - root.clientWidth, height: root.scrollHeight };
      });
      if (out) await page.screenshot({ path: path.join(out, width + '.png') });
      results.push({ width, ...metrics, errors });
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log(JSON.stringify(results, null, 2));
  if (results.some(row => row.overflow > 0 || row.errors.length)) process.exitCode = 1;
}
run(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 2;
});
