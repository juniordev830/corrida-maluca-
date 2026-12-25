const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_BIN || '/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  try {
    for (const size of [{width:320,height:568},{width:390,height:844},{width:1280,height:720}]) {
      const context = await browser.newContext({viewport:size,hasTouch:size.width<600});
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => Math.random = () => 0.5);
      await page.goto(process.env.RACE_TEST_URL || 'http://127.0.0.1:42731/');
      await page.selectOption('#difficulty','desafio');
      await page.locator('#startBtn').click();
      assert.equal(await page.evaluate(() => document.activeElement.id), 'canvas');
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.evaluate(() => player.lane),0);
      await page.keyboard.press('Space');
      await page.waitForFunction(() => paused);
      assert.equal(await page.evaluate(() => document.activeElement.id),'startBtn');
      const frozen = await page.evaluate(() => frame);
      await page.waitForTimeout(180);
      assert.equal(await page.evaluate(() => frame), frozen);
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => !paused);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'canvas');
      if (size.width < 600) {
        await page.locator('#btnRight').tap();
      } else {
        await page.keyboard.press('ArrowRight');
      }
      assert.equal(await page.evaluate(() => player.lane),1);
      await page.waitForFunction(() => gameOverFlag,{}, {timeout: 12000});
      await page.waitForFunction(() => document.activeElement.id === 'startBtn');
      const score = await page.locator('#score').textContent();
      assert.equal(await page.locator('#highScore').textContent(), score);
      assert.equal(await page.evaluate(() => localStorage.getItem('corridaMalucaHighScore:desafio')), score);
      await page.locator('#startBtn').click();
      assert.equal(await page.evaluate(() => player.lane),1);
      assert.equal(await page.evaluate(() => difficulty),'desafio');
      assert.deepEqual(errors,[]);
      console.log(`${size.width}x${size.height} PASS score=${score}`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
