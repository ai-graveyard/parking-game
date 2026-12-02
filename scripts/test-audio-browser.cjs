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
    await context.addInitScript(() => { window.xhs = {launchOptions:{miniToolEnv:{buildVersion:9450000}},miniTool:{}}; localStorage.setItem('parking-game.intro.v1', 'true'); });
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
        measureResult: async options => {
          const best = { bestTime: options.bestTime || 52, bestStars: 2, plays: 1, clears: 1 };
          game.journey = options.challenge ? 'free' : 'campaign';
          game.vehicle = 'car'; game.mode = 'reverse'; game.difficulty = 'easy';
          game.levelId = 3;
          progress = options.chapter ? { 1: best, 2: best } : options.bestTime ? { 3: best } : {};
          if (options.challenge) freeRecords['car:reverse:easy'] = Object.assign({}, best, {bestScore: 1});
          resetGame(true);
          resultOverlay.getBoundingClientRect();
          game.elapsed = currentRules().starTime + (options.slow ? 1 : -1);
          game.hits = options.hit ? 1 : 0;
          game.state = options.failed ? 'failed' : 'success';
          const meter = audioCtx.createAnalyser();
          const bus = effectsOutput();
          bus.connect(meter);
          const samples = new Float32Array(meter.fftSize);
          const beats = [];
          let animation = 'static', peak = 0;
          function landed(e) {
            animation = e.target === rewardSeal ? 'stamp' : 'star' + (1 + Array.from(resultStars.children).indexOf(e.target));
          }
          resultOverlay.addEventListener('animationend', landed, true);
          const originalOutput = effectsOutput;
          effectsOutput = function () { beats.push(animation); return originalOutput(); };
          try {
            showResult(!options.failed);
            if (options.dismissEarly) { closeResultDialog(); reopenSceneDialog(); }
            const end = performance.now() + 850;
            do {
              await new Promise(resolve => setTimeout(resolve, 14));
              meter.getFloatTimeDomainData(samples);
              peak = Math.max(peak, ...samples);
            } while (performance.now() < end);
            return { beats, peak };
          } finally {
            effectsOutput = originalOutput;
            resultOverlay.removeEventListener('animationend', landed, true);
            bus.disconnect(meter);
          }
        },
        measureCue: async kind => {
          window.__audioQA.prepareDrive();
          const meter = audioCtx.createAnalyser();
          effectsOutput().connect(meter);
          const target = game.layout.target;
          if (kind === 'ring') {
            Object.assign(game.car, { x: target.cx, y: target.cy, angle: target.angle });
            game.reverseEntered = game.lastParkingOverlap = true;
          } else {
            game.car.speed = VEHICLES.car.forward * game.layout.scale;
            input.brake = true;
          }
          updatePlaying(1 / 30);
          const samples = new Float32Array(meter.fftSize);
          let peak = 0;
          for (let i = 0; i < 10; i++) {
            await new Promise(resolve => setTimeout(resolve, 12));
            meter.getFloatTimeDomainData(samples);
            peak = Math.max(peak, ...samples);
          }
          contactBus.disconnect(meter);
          return peak;
        },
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
    await page.locator('#quickPlay').tap();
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
    for (const kind of ['skid', 'ring']) {
      const peak = await page.evaluate(kind => window.__audioQA.measureCue(kind), kind);
      assert(peak > .001 && peak < .1, kind + ' produces a quiet real audio signal');
    }
    async function resultSounds(options, beats) {
      const result = await page.evaluate(options => window.__audioQA.measureResult(options), options);
      assert.deepEqual(result.beats, beats, JSON.stringify(options));
      assert.equal(result.peak > .001, beats.length > 0, 'actual report audio ' + JSON.stringify(options));
    }
    await resultSounds({ chapter: true }, ['stamp']);
    await resultSounds({ bestTime: 99, hit: true }, ['star1']);
    await resultSounds({ bestTime: 99, slow: true }, ['star2']);
    await resultSounds({ bestTime: 99 }, ['star3']);
    await resultSounds({ bestTime: 1, challenge: true }, ['star3']); // Higher score, slower time.
    await resultSounds({ bestTime: 1 }, []);
    await resultSounds({ bestTime: 99, failed: true }, []);
    await resultSounds({ bestTime: 99, dismissEarly: true }, []);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await resultSounds({ bestTime: 99 }, ['static']);
    await page.evaluate(() => document.querySelector('#soundToggle').click());
    await resultSounds({ chapter: true }, []);
    await resultSounds({ bestTime: 99 }, []);
    assert.deepEqual(errors, []);
    console.log('PASS browser audio: driving cues, chapter stamp, 1–3 earned stars, time/score records, reduced motion, mute and interrupted result');
    await context.close();
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
