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
    const settle = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    await page.goto(local('starter/index.html'));
    const demo = page.frames()[1];
    await demo.waitForSelector('.time', {timeout: 4000});
    const choose = index => page.selectOption('#lesson', { index });
    const size = async width => {
      await page.locator('#width').fill(String(width));
      await settle();
    };
    await size(1044);
    assert.equal(await demo.evaluate(overflow), 0);
    await size(1043);
    assert.equal(await demo.evaluate(overflow), 1);
    for (let i = 0; i < 7; i++) {
      await choose(i);
      await page.click('#after');
      for (const width of [320,390,767,768,1023,1024,1440]) {
        await size(width);
        assert.equal(await demo.evaluate(overflow), 0, 'Lesson ' + (i+1) + ' at ' + width);
      }
    }
    await setWidth(390);
    await page.click('#fit');
    assert.equal(await page.evaluate(overflow), 0);
    await page.check('#guides');
    assert.equal(await demo.locator('.guides i').count(), 4);
    await page.check('#large');
    await size(390);
    const clipped = node => node.scrollWidth > node.clientWidth;
    await page.click('#before');
    assert.equal(await demo.evaluate(overflow), 0);
    assert.ok(await demo.locator('.pool').last().evaluate(clipped));
    await page.click('#after');
    assert.equal(await demo.evaluate(overflow), 0);
    assert.equal(await demo.locator('.pool').last().evaluate(clipped), false);
    await page.uncheck('#large');
    await choose(4);
    for (const revised of [false,true]) {
      if (revised) await page.click('#after');
      await demo.selectOption('#filter', 'Elm Pool');
      await demo.locator('.time').last().click();
      await size(768);
      await demo.click('#back');
      assert.equal(await demo.inputValue('#filter'), revised ? 'Elm Pool' : 'All pools');
      if (revised) assert.equal(await demo.locator(':focus').textContent(), '9:30');
    }
    await choose(5);
    await page.click('#after');
    await demo.fill('input', 'Sam');
    await demo.click('form button');
    assert.equal(await demo.inputValue('input'), 'Sam');
    await demo.click('form button');
    assert.match(await demo.locator('[role=status]').textContent(), /complete/);
    assert.deepEqual(errors, []);
    console.log('Separate starter, overflow boundary, focus, filter, retry and clipping passed');
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
