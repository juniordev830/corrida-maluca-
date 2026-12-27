const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_BIN || '/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  try {
    for (const size of [{width:320,height:568},{width:390,height:844},{width:844,height:390,touch:true},{width:1280,height:720}]) {
      const context = await browser.newContext({viewport:size,hasTouch:size.width<600 || !!size.touch});
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => Math.random = () => 0.5);
      await page.goto(process.env.RACE_TEST_URL || 'http://127.0.0.1:42731/');
      if (size.touch) {
        for (const id of ['gameContainer', 'startBtn', 'btnLeft', 'btnPause', 'btnRight']) {
          const box = await page.locator('#' + id).boundingBox();
          assert.ok(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height, `${id} not entirely visible in ${size.width}x${size.height}`);
        }
      }
      assert.equal(await page.locator('#btnLeft').isDisabled(), true);
      assert.equal(await page.locator('#btnPause').isDisabled(), true);
      await page.selectOption('#difficulty','desafio');
      await page.locator('#startBtn').click();
      assert.equal(await page.evaluate(() => document.activeElement.id), 'canvas');
      const status = page.getByRole('status');
      assert.equal(await status.getAttribute('aria-live'), 'polite');
      assert.equal(await status.textContent(), 'Corrida iniciada.');
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => paused), true);
      assert.equal(await status.textContent(), 'Corrida pausada.');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'startBtn');
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => paused), false);
      assert.equal(await status.textContent(), 'Corrida retomada.');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'canvas');
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.evaluate(() => player.lane),0);
      await page.evaluate(() => window.dispatchEvent(new Event('blur')));
      await page.waitForFunction(() => paused);
      assert.equal(await page.locator('#btnRight').isDisabled(), true);
      assert.equal(await page.locator('#btnPause').getAttribute('aria-label'), 'Continuar corrida');
      await page.evaluate(() => window.dispatchEvent(new Event('focus')));
      assert.equal(await page.evaluate(() => paused), true);
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => !paused);
      assert.equal(await page.locator('#btnRight').isDisabled(), false);
      await page.keyboard.press('Space');
      await page.waitForFunction(() => paused);
      assert.equal(await page.evaluate(() => document.activeElement.id),'startBtn');
      const frozen = await page.evaluate(() => frame);
      await page.waitForTimeout(180);
      assert.equal(await page.evaluate(() => frame), frozen);
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => !paused);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'canvas');
      if (size.width < 600 || size.touch) {
        await page.locator('#btnRight').tap();
        // Both inputs remain available when the touch button retains focus.
        await page.locator('#btnRight').focus();
        await page.keyboard.press('ArrowRight');
        assert.equal(await page.evaluate(() => player.lane), 2);
        await page.keyboard.press('ArrowLeft');
      } else {
        await page.keyboard.press('ArrowRight');
      }
      assert.equal(await page.evaluate(() => player.lane),1);
      await page.waitForFunction(() => gameOverFlag,{}, {timeout: 12000});
      await page.waitForFunction(() => document.activeElement.id === 'startBtn');
      assert.equal(await page.locator('#btnPause').isDisabled(), true);
      const score = await page.locator('#score').textContent();
      assert.equal(await status.textContent(), 'Corrida encerrada. Pontuação final: ' + score + '.');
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
