const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const qaDir = path.join(root, 'dist/qa');
const base = process.env.GAME_URL || 'http://127.0.0.1:4173';
fs.mkdirSync(qaDir, {recursive: true});
(async () => {
  const launch = {headless: true};
  if (process.env.CHROMIUM_EXECUTABLE) launch.executablePath = process.env.CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch(launch);
  try {
    for (const [width, height] of [[320,568], [390,844], [430,932]]) {
      for (const target of ['rescue', 'result']) {
        const context = await browser.newContext({viewport: {width, height}});
        const page = await context.newPage(), errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.clock.install();
        await page.addInitScript(() => {
          localStorage.setItem('parking-game.intro.v1', 'true');
          window.pendingNotes = [];
          window.xhs = {launchOptions: {miniToolEnv: {buildVersion: 9510000}}, miniTool: {
            getStorage: o => o.success({data: localStorage.getItem(o.key)}),
            setStorage: o => {localStorage.setItem(o.key, o.data); o.success({});},
            getFollowStatus: o => o.success({follow_status: 1}),
            writeTempFile: o => o.success({filePath: 'test.png'}),
            postNote: o => { window.pendingNotes.push(o); },
          }};
        });
        await page.route('**/app.js?*', route => route.fulfill({contentType: 'text/javascript', body:
          fs.readFileSync(path.join(root, 'src/app.js'), 'utf8').replace('  progress = cleanProgress(progress);',
            '  window.__publishQA = {game, handleTimeout, showResult, dailyGrowth};\n  progress = cleanProgress(progress);')
        }));
        await page.goto(base);
        await page.waitForFunction(() => document.querySelectorAll('.level-option').length === 3 && !document.querySelector('.level-option:last-child').disabled);
        await page.locator('#startButton').click();
        await page.evaluate(target => {
          const q = window.__publishQA; q.game.guide.active = false;
          if (target === 'rescue') {q.game.elapsed = q.game.timeLimit; q.handleTimeout();}
          else {q.game.state = 'success'; q.showResult(true);}
        }, target);
        await page.clock.runFor(300);
        const button = page.locator(target === 'rescue' ? '#rescueAction' : '#shareXhsButton');
        const status = page.locator(target === 'rescue' ? '#rescueStatus' : '#shareStatus');
        await button.click(); await page.waitForFunction(() => window.pendingNotes.length === 1);
        assert.equal(await status.getAttribute('data-state'), 'publishing');
        assert.equal(await button.getAttribute('aria-busy'), 'true');
        assert.equal(await button.evaluate(el => getComputedStyle(el, '::before').animationName), 'publish-spin');
        await page.evaluate(() => {window.dispatchEvent(new Event('blur')); window.dispatchEvent(new Event('focus'));});
        assert.equal(await status.getAttribute('data-state'), 'confirming');
        await page.clock.fastForward(13000); await page.clock.runFor(200); assert(await button.isDisabled());
        if (width === 390) await page.screenshot({path: path.join(qaDir, `publish-${target}-loading.png`)});
        await page.clock.fastForward(2000); await page.clock.runFor(300); await page.waitForFunction(id => document.querySelector(id).dataset.state === 'timeout', target === 'rescue' ? '#rescueStatus' : '#shareStatus');
        assert(!(await button.isDisabled())); assert.match(await status.innerText(), /超时.*机会未扣除/);
        const card = page.locator(target === 'rescue' ? '.rescue-card' : '.result-card');
        const bounds = await card.boundingBox(); assert(bounds.x >= 0 && bounds.x + bounds.width <= width + 1);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await status.scrollIntoViewIfNeeded();
        if (width === 320) await page.screenshot({path: path.join(qaDir, `publish-${target}-timeout-320.png`)});
        await button.click(); await page.waitForFunction(() => window.pendingNotes.length === 2);
        await page.evaluate(() => window.pendingNotes[0].success({errMsg: 'postNote:ok'}));
        assert.equal(await page.evaluate(() => window.__publishQA.dailyGrowth().earned), false);
        assert(await button.isDisabled());
        await page.evaluate(() => window.pendingNotes[1].success({errMsg: 'postNote:ok'}));
        await page.waitForFunction(id => document.querySelector(id).dataset.state === 'success', target === 'rescue' ? '#rescueStatus' : '#shareStatus');
        assert.equal(await page.evaluate(() => window.__publishQA.dailyGrowth().earned), true);
        assert(!(await button.isDisabled())); assert.deepEqual(errors, []);
        console.log(`PASS publish UI ${target} ${width}x${height}: spinner, countdown, timeout, persistent status, retry and late callback isolation`);
        await context.close();
      }
    }
  } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode = 1;});
