// Browser-only visual smoke check; platform simulator and device checks remain separate.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const base = process.env.GAME_URL || 'http://127.0.0.1:4173';
(async () => {
  const launch = { headless: true };
  if (process.env.CHROMIUM_EXECUTABLE) launch.executablePath = process.env.CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch(launch);
  try {
    for (const [width, height] of [[320, 568], [390, 844], [430, 932]]) {
      const page = await browser.newPage({ viewport: { width, height } });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => {
        window.xhs = {launchOptions:{miniToolEnv:{buildVersion:9450000}},miniTool:{}};
        localStorage.setItem('parking-game.intro.v1', 'true');
        localStorage.setItem('parking-game.sound.v1', '0');
      });
      await page.route('**/app.js?*', route => route.fulfill({ contentType: 'text/javascript',
        body: fs.readFileSync(path.join(root, 'src/app.js'), 'utf8').replace('  progress = cleanProgress(progress);',
          '  window.__skidQA = { game, input, resetGame, updatePlaying, updateHud, draw, drawSkids, VEHICLES, VEHICLE_ART };\n  progress = cleanProgress(progress);') }));
      await page.goto(base);
      await page.locator('[data-journey="campaign"]').click();
      await page.locator('#startButton').click();
      await page.waitForFunction(() => window.__skidQA.game.state === 'playing' && getComputedStyle(document.querySelector('#startOverlay')).visibility === 'hidden');
      for (const vehicle of ['car', 'van', 'truck']) {
        await page.evaluate(vehicle => {
          const q = window.__skidQA;
          Object.assign(q.game, { journey: 'free', vehicle });
          q.resetGame(true);
          q.game.state = 'paused'; // Drive deterministic frames while keeping the visible game UI.
          q.draw();
        }, vehicle);
        await page.waitForFunction(vehicle => {
          const image = window.__skidQA.VEHICLE_ART[vehicle].image;
          return image && image.complete && image.naturalWidth;
        }, vehicle);
        const result = await page.evaluate(vehicle => {
          const q = window.__skidQA;
          const l = q.game.layout, v = q.VEHICLES[vehicle], s = l.scale;
          l.parkedCars = []; l.obstacles = [];
          Object.assign(q.game.car, { x: (l.bounds.left + l.bounds.right) / 2,
            y: (l.bounds.top + l.bounds.bottom) / 2, angle: -.6, speed: v.forward * .95 * s });
          Object.assign(q.input, { gas: true, brake: false, steer: .8 });
          for (let i = 0; i < 5; i++) q.updatePlaying(1 / 60);
          const turnCount = q.game.skidMarks.length;
          // Check the actual HTTP-loaded definitions and movement clamp, not a source-only harness.
          const bounds = l.bounds;
          l.bounds = { left: -10000, right: 10000, top: -10000, bottom: 10000 };
          const savedPose = Object.assign({}, q.game.car);
          q.input.steer = 0; q.game.actualSteer = 0;
          Object.assign(q.game.car, { x: 0, y: 0, angle: 0, speed: 0 });
          for (let i = 0; i < 240; i++) q.updatePlaying(1 / 60);
          q.updateHud();
          const forwardCap = Number(document.querySelector('#speedValue').textContent);
          q.input.gas = false; q.input.brake = true; q.game.car.speed = 0;
          for (let i = 0; i < 240; i++) q.updatePlaying(1 / 60);
          q.updateHud();
          const reverseCap = Number(document.querySelector('#speedValue').textContent);
          l.bounds = bounds;
          Object.assign(q.game.car, savedPose);
          q.input.steer = .8;
          q.game.skidMarks.length = 0;
          q.input.gas = false; q.input.brake = true;
          for (let i = 0; i < 18; i++) q.updatePlaying(1 / 60);
          const marks = q.game.skidMarks;
          const last = marks[marks.length - 1];
          // Expose the full tracks for visual inspection after driving off them.
          q.input.brake = false; q.input.steer = 0;
          for (let i = 0; i < 40; i++) q.updatePlaying(1 / 60);
          q.game.car.speed = 0;
          const canvas = document.querySelector('canvas');
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          q.drawSkids();
          const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          const painted = pixels.some((value, index) => index % 4 === 3 && value > 0);
          q.draw();
          return { turnCount, forwardCap, reverseCap, brakeCount: marks.length, wheels: last && last.to.length,
            finite: marks.every(mark => mark.from.concat(mark.to).every(point => Number.isFinite(point.x + point.y + point.width))),
            painted };
        }, vehicle);
        assert.equal(result.turnCount, 0, 'accelerating turn leaves no marks');
        assert.deepEqual([result.forwardCap, result.reverseCap], vehicle === 'truck' ? [16, 10] : vehicle === 'van' ? [18, 12] : [20, 14], 'HTTP-loaded vehicle reaches the requested dashboard limits');
        assert(result.brakeCount > 0 && result.finite && result.painted, 'loaded sprites and real canvas produce braking trails');
        assert.equal(result.wheels, vehicle === 'truck' ? 6 : 4);
        if (width === 390 && process.env.SKID_SCREENSHOT_DIR) {
          fs.mkdirSync(process.env.SKID_SCREENSHOT_DIR, { recursive: true });
          await page.screenshot({ path: path.join(process.env.SKID_SCREENSHOT_DIR, `brake-skids-${vehicle}.png`) });
        }
      }
      assert.deepEqual(errors, []);
      console.log(`PASS browser brake skids ${width}x${height}: HTTP-loaded speed caps 20/14, 18/12, 16/10 km/h, three loaded vehicle sprites, four/six tire paths, normal turn exclusion and real Canvas rendering`);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
