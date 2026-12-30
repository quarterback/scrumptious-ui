#!/usr/bin/env node
// Run from the application so a separately installed skill can use its Playwright.
const { createRequire } = require('node:module');
const { mkdir } = require('node:fs/promises');
const path = require('node:path');

// Runs inside each rendered frame. Report locations without copying page text.
function findArrowGlyphs() {
  // Unicode arrow blocks, dingbats, directional emoji and triangle substitutes.
  const arrows = /[\u2190-\u21ff\u2794\u2798-\u27af\u27b1-\u27be\u27f0-\u27ff\u2900-\u297f\u2b00-\u2b11\u2b30-\u2b4c\u2b60-\u2b73\u2b76-\u2b95\u{1f800}-\u{1f8ff}]/u;
  const icons = /[\u{1f519}-\u{1f51d}\u{1f53a}-\u{1f53d}\u{1f500}-\u{1f504}\u25b2-\u25c5\u25e2-\u25e5\u276e\u276f\u2770\u2771\u2329\u232a\u2303\u2304\u23e9-\u23ec\u23f4-\u23f7]/u;
  // Don't mistake paired quotation marks or comparisons with numbers for navigation.
  const substitutes = /[-=]+>|<[-=]+(?!\s*\d)|^\s*[<>\u2039\u203a\u00ab\u00bb]+\s*$/u;
  const hits = [];
  function inspect(root) {
    for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) inspect(el.shadowRoot);
      if (el.closest('script,style,template,pre,code,noscript,textarea')) continue;
      if (!el.checkVisibility({ visibilityProperty: true }) && getComputedStyle(el).display !== 'contents') continue;
      const flag = (source, value) => {
        if (value && (arrows.test(value) || icons.test(value) || substitutes.test(value))) {
          hits.push({ element: el.localName, source });
        }
      };
      for (const child of el.childNodes) {
        if (child.nodeType === Node.TEXT_NODE) flag('text', child.nodeValue);
      }
      for (const attr of ['aria-label', 'alt', 'title', 'placeholder']) flag(attr, el.getAttribute(attr));
      if (el.matches('input[type=button],input[type=submit],input[type=reset]')) flag('value', el.value);
      for (const pseudo of ['::before', '::after']) {
        const style = getComputedStyle(el, pseudo);
        if (style.display !== 'none' && style.visibility === 'visible') {
          flag(pseudo, style.content.replace(/^"|"$/g, ''));
        }
      }
    }
  }
  inspect(document);
  return hits;
}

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
      const arrowGlyphs = [];
      for (const [frame, context] of page.frames().entries()) {
        for (const hit of await context.evaluate(findArrowGlyphs)) arrowGlyphs.push({ frame, ...hit });
      }
      if (out) await page.screenshot({ path: path.join(out, width + '.png') });
      results.push({ width, ...metrics, arrowGlyphs, errors });
      await page.close();
    }
  } finally {
    await browser.close();
  }
  console.log(JSON.stringify(results, null, 2));
  if (results.some(row => row.overflow > 0 || row.errors.length || row.arrowGlyphs.length)) process.exitCode = 1;
}
run(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 2;
});
