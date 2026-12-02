// Development check of real browser pointer capture and simultaneous touch input.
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
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: true });
      await context.addInitScript(() => {
        window.xhs = {launchOptions:{miniToolEnv:{buildVersion:9450000}},miniTool:{}};
        localStorage.setItem('parking-game.intro.v1', 'true');
        localStorage.setItem('parking-game.sound.v1', '0');
      });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('**/app.js?*', route => {
        const source = fs.readFileSync(path.join(root, 'src/app.js'), 'utf8');
        return route.fulfill({ contentType: 'text/javascript', body: source.replace(
          '  progress = cleanProgress(progress);',
          '  window.__inputQA = { input, game };\n  progress = cleanProgress(progress);'
        ) });
      });
      await page.goto(base);
      await page.locator('[data-journey="campaign"]').click();
      await page.locator('#startButton').click();
      await page.waitForFunction(() => window.__inputQA.game.state === 'playing');
      await page.waitForFunction(() => {
        const style = getComputedStyle(document.querySelector('#controls'));
        return style.opacity === '1' && style.transform === 'none' &&
          getComputedStyle(document.querySelector('#startOverlay')).visibility === 'hidden';
      });
      const wheel = await page.locator('#wheelPad').boundingBox();
      const gas = await page.locator('#gas').boundingBox();
      const centerX = wheel.x + wheel.width/2, centerY = wheel.y + wheel.height/2;
      const radius = Math.min(wheel.width,wheel.height)*.35;
      async function dragWheel(start, degrees) {
        await page.evaluate(start => {
          const input=window.__inputQA.input; input.steer=start; input.steerTarget=start; input.steerReturnRate=0;
        },start);
        await page.mouse.move(centerX+radius,centerY);await page.mouse.down();
        for(let i=1;i<=12;i++) {
          const angle=degrees*i/12*Math.PI/180;
          await page.mouse.move(centerX+Math.cos(angle)*radius,centerY+Math.sin(angle)*radius);
        }
        const value=await page.evaluate(()=>window.__inputQA.input.steer);
        await page.mouse.up();return value;
      }
      for(const sign of [-1,1]) {
        const nearCenter=Math.abs(await dragWheel(0,sign*30));
        const middle=Math.abs(await dragWheel(sign*.5,sign*30))-.5;
        const outer=Math.abs(await dragWheel(sign*.85,sign*30))-.85;
        assert(nearCenter>30/360*.99 && middle<nearCenter && outer<middle*.9,'real drag has progressively stronger resistance');
        const inward=await dragWheel(sign*.8,-sign*30);
        assert(Math.abs(inward-sign*(.8-30/360))<.002,'real inward drag stays direct');
      }
      await page.evaluate(()=>{const input=window.__inputQA.input;input.steer=0;input.steerTarget=0;});
      const x = wheel.x + wheel.width * .8, y = wheel.y + wheel.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(wheel.x + wheel.width / 2, wheel.y + wheel.height * .8);
      const heldSteer = await page.evaluate(() => window.__inputQA.input.steer);
      assert(heldSteer > .01, 'held pointer turns the wheel');
      await page.evaluate(() => {
        const input = window.__inputQA.input;
        document.querySelector('#wheelPad').releasePointerCapture(input.steerPointer);
      });
      await page.mouse.move(x, y);
      await page.waitForFunction(() => window.__inputQA.input.steerPointer === null);
      await page.waitForFunction(() => Math.abs(window.__inputQA.input.steer) < .001);
      await page.mouse.up();

      const client = await context.newCDPSession(page);
      const steer = { id: 1, x, y };
      const extra = { id: 2, x: x - 12, y: y + 12 };
      const pedal = { id: 3, x: gas.x + gas.width / 2, y: gas.y + gas.height / 2 };
      const touch = (type, touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints });
      await touch('touchStart', [steer]);
      const owner = await page.evaluate(() => window.__inputQA.input.steerPointer);
      await touch('touchStart', [steer, extra, pedal]);
      assert.equal(await page.evaluate(() => window.__inputQA.input.steerPointer), owner);
      assert.equal(await page.evaluate(() => window.__inputQA.input.gas), true);
      await touch('touchEnd', [extra]);
      assert.equal(await page.evaluate(() => window.__inputQA.input.steerPointer), owner);
      await touch('touchEnd', [steer]);
      assert.equal(await page.evaluate(() => window.__inputQA.input.steerPointer), null);
      assert.equal(await page.evaluate(() => window.__inputQA.input.gas), true);
      await touch('touchEnd', []);
      const pedalExtra = { id: 4, x: pedal.x + 8, y: pedal.y + 8 };
      await page.waitForFunction(() => window.__inputQA.input.steer === 0);
      await touch('touchStart', [pedal]);
      await touch('touchMove', [{ ...pedal, x: pedal.x - 35 }]);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert(await page.evaluate(() => {
        const input = window.__inputQA.input;
        return input.gas && input.steerPointer === null && input.steer === 0;
      }), 'a sliding pedal finger only controls speed');
      await touch('touchMove', [pedal]);
      await touch('touchStart', [pedal, pedalExtra]);
      await touch('touchEnd', [pedalExtra]);
      assert.equal(await page.evaluate(() => window.__inputQA.input.gas), true);
      await touch('touchCancel', []);
      assert.equal(await page.evaluate(() => window.__inputQA.input.gas), false);
      await page.evaluate(() => {
        const g = window.__inputQA.game, spawn = g.layout.spawn;
        Object.assign(g.car, {x:g.layout.lessonTurnX, y:spawn.y, angle:spawn.angle, speed:0});
      });
      async function holdLeftLock() {
        await touch('touchStart', [{id:1,x:centerX+radius,y:centerY}]);
        for (let step=1; step<=32; step++) {
          const angle = -step*Math.PI/8;
          await touch('touchMove', [{id:1,x:centerX+radius*Math.cos(angle),y:centerY+radius*Math.sin(angle)}]);
        }
        await page.waitForFunction(() => document.querySelector('#missionText').textContent.includes('左手别松'));
      }
      await holdLeftLock();
      await touch('touchEnd', []);
      await page.locator('#mission.is-early-release').waitFor();
      assert.match(await page.locator('#missionText').textContent(), /方向盘松早了/);
      const out = path.join(root,'dist/qa/lesson-feedback');
      fs.mkdirSync(out,{recursive:true});
      await page.screenshot({path:path.join(out,'early-release-'+width+'.png')});
      await holdLeftLock();
      await touch('touchEnd', []);
      assert(await page.locator('#mission.is-early-release').isHidden());
      assert.deepEqual(errors, []);
      console.log(`PASS browser input ${width}x${height}: progressive left/right drag resistance, direct inward motion, real capture loss, auto-centering, extra fingers, independent wheel/pedal and touch cancellation`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
