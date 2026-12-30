// Run with Node and Playwright. No web server or network access required.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const local = file => pathToFileURL(resolve(__dirname, '..', file)).href;

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const setWidth = width => page.setViewportSize({ width, height: 900 });
    const overflow = () => document.documentElement.scrollWidth - document.documentElement.clientWidth;
    await page.goto(local('skills/interface-editing/assets/reference.html'));
    await page.locator('input').uncheck();
    const summary = page.locator('summary');
    assert.equal(await summary.innerText(), 'Show scoring notes');
    await summary.press('Enter');
    assert.equal(await summary.innerText(), 'Hide scoring notes');
    await summary.press('Space');
    assert.equal(await summary.innerText(), 'Show scoring notes');
    await summary.click();
    for (const [width, columns, gap, edge] of [
      [1440,12,24,40], [1280,12,24,32], [1024,12,16,24], [768,8,16,20], [390,4,16,16], [320,4,16,16]
    ]) {
      await setWidth(width);
      const actual = await page.locator('.layout-grid').evaluate(grid => {
        const style = getComputedStyle(grid);
        return [style.gridTemplateColumns.split(' ').length, parseInt(style.columnGap), parseInt(style.paddingLeft)];
      });
      assert.deepEqual(actual, [columns, gap, edge]);
      assert.equal(await page.evaluate(overflow), 0);
      assert.equal(await page.locator('input').isChecked(), false);
      assert.equal(await page.locator('details').evaluate(d => d.open), true);
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      assert.equal(await page.evaluate(overflow), 0);
      await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
    }
    console.log('Shared layout, enlarged text and live resize passed');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
