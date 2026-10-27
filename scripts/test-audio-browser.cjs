// Real browser synthesis/input smoke test; not an iPhone mini-tool sound check.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const base = process.env.GAME_URL || 'http://127.0.0.1:4173';
const root = path.resolve(__dirname, '..');
(async () => {
  const launch = { headless: true };
  if (process.env.CHROMIUM_EXECUTABLE) launch.executablePath = process.env.CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch(launch);
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await context.addInitScript(() => localStorage.setItem('parking-game.intro.v1', 'true'));
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(15000);
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/app.js?*', route => route.fulfill({ contentType: 'text/javascript',
      body: fs.readFileSync(path.join(root, 'src/app.js'), 'utf8').replace('  progress = cleanProgress(progress);', `
      let audioMeter;
      window.__audioQA = {
        get state() { return audioCtx && audioCtx.state; },
        get speed() { return game.car.speed; },
        get driving() { return game.state; },
        get gas() { return input.gas; },
        get muted() { return !soundEnabled; },
        get limit() { return (game.car.speed < 0 ? VEHICLES[game.vehicle].reverse : VEHICLES[game.vehicle].forward) * game.layout.scale; },
        prepareDrive: () => {
          game.journey = 'free'; game.vehicle = 'car'; resetGame(true);
          game.guide.active = false;
          game.layout.obstacles = []; game.layout.parkedCars = [];
          game.layout.bounds = { left: -100000, right: 100000, top: -100000, bottom: 100000 };
          Object.assign(game.car, { x: 0, y: 0, angle: 0, speed: 0 });
        },
        suspend: () => audioCtx.suspend(),
        signal: () => {
          if (!audioMeter) { audioMeter = audioCtx.createAnalyser(); engineGain.connect(audioMeter); }
          const samples = new Float32Array(audioMeter.fftSize);
          audioMeter.getFloatTimeDomainData(samples);
          return Math.max.apply(null, samples.map(Math.abs));
        }
      };
      progress = cleanProgress(progress);`) }));
    await page.goto(base);
    assert.equal(await page.evaluate(() => window.__audioQA.state), null, 'no autoplay before input');
    await page.locator('#startButton').tap();
    await page.waitForFunction(() => window.__audioQA.state === 'running');
    await page.waitForFunction(() => {
      const style = getComputedStyle(document.querySelector('#controls'));
      return style.opacity === '1' && style.transform === 'none' &&
        getComputedStyle(document.querySelector('#startOverlay')).visibility === 'hidden';
    });
    await page.evaluate(() => window.__audioQA.signal());
    await page.evaluate(() => window.__audioQA.prepareDrive());
    const box = await page.locator('#gas').boundingBox();
    const client = await context.newCDPSession(page);
    const touches = [{ id: 1, x: box.x + box.width / 2, y: box.y + box.height / 2 }];
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touches });
    try {
      await page.waitForFunction(() => window.__audioQA.gas && window.__audioQA.speed > 5);
      assert.equal(await page.evaluate(() => window.__audioQA.signal()), 0, 'normal forward driving has no engine signal');
      await page.waitForFunction(() => window.__audioQA.speed >= window.__audioQA.limit * .98 && window.__audioQA.signal() > .00001);
      assert(await page.evaluate(() => window.__audioQA.signal() < .008), 'top-speed signal stays faint');
    } catch (error) {
      console.error('Audio diagnostics:', await page.evaluate(() => ({
        state: window.__audioQA.state, driving: window.__audioQA.driving,
        speed: window.__audioQA.speed, gas: window.__audioQA.gas,
        muted: window.__audioQA.muted, signal: window.__audioQA.signal()
      })), errors);
      throw error;
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForFunction(() => window.__audioQA.speed < window.__audioQA.limit * .97 && window.__audioQA.signal() < .00001);
    const brakeBox = await page.locator('#brake').boundingBox();
    const reverseTouches = [{ id: 2, x: brakeBox.x + brakeBox.width / 2, y: brakeBox.y + brakeBox.height / 2 }];
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: reverseTouches });
    await page.waitForFunction(() => window.__audioQA.speed < -5);
    assert(await page.evaluate(() => window.__audioQA.signal() < .00001), 'normal reverse driving has no engine signal');
    await page.waitForFunction(() => -window.__audioQA.speed >= window.__audioQA.limit * .98 && window.__audioQA.signal() > .00001);
    await page.locator('#soundToggle').tap();
    await page.waitForFunction(() => window.__audioQA.muted && window.__audioQA.signal() < .00001);
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.locator('#soundToggle').tap();
    await page.waitForFunction(() => !window.__audioQA.muted);
    await page.evaluate(() => window.__audioQA.suspend());
    assert.equal(await page.evaluate(() => window.__audioQA.state), 'suspended');
    // The pedal prevents its compatibility click. Release must still resume.
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touches });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForFunction(() => window.__audioQA.state === 'running');
    assert.deepEqual(errors, []);
    console.log('PASS browser audio: forward/reverse silent below top speed, faint real PCM at peak, mute/unmute and pedal gesture recovery');
    await context.close();
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
