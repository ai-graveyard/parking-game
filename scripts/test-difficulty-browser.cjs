// Local Chromium UI/realm evidence; mini-tool simulator and devices are separate.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..'), base=process.env.GAME_URL || 'http://127.0.0.1:4173';

async function startFromShortScreen(page) {
 const scrollOffsets = () => page.evaluate(() => [
  window.scrollY, ...['#startOverlay', '.setup-body', '#challengeSetupBody'].map(s => document.querySelector(s).scrollTop)
 ]);
 async function firstScreenTap(selector) {
  assert.deepEqual(await scrollOffsets(), [0,0,0,0]);
  const {x,y} = await page.locator(selector).evaluate(button => {
   const r = button.getBoundingClientRect(), x = r.left + r.width / 2;
   if (r.height < 44 || r.left < 0 || r.right > innerWidth ||
       ![r.top+3,r.bottom-3].every(y => button.contains(document.elementFromPoint(x,y)))) {
    throw Error('Control is clipped or covered: '+button.textContent);
   }
   return {x, y:r.top + r.height/2};
  });
  // Coordinate taps cannot scroll an offscreen element into view.
  await page.touchscreen.tap(x,y);
  assert.deepEqual(await scrollOffsets(), [0,0,0,0]);
 }
 for (const [key,value] of [['vehicle','van'],['mode','parallel'],['difficulty','hard']]) {
  const selector = `#setupScreen [data-${key}="${value}"]`;
  await firstScreenTap(selector);
  assert.equal(await page.locator(selector).getAttribute('aria-checked'),'true');
 }
 await page.screenshot({path:root+'/dist/qa/difficulty/van-parallel-hard-selected-320.png'});
 await firstScreenTap('#startButton');
 await page.locator('#startOverlay').waitFor({state:'hidden'});
 await page.waitForFunction(() => getComputedStyle(document.querySelector('#controls')).opacity === '1');
 const run = await page.evaluate(() => {
  const {state,map,timeLimit} = window.__difficultyQA.game;
  return [state,map.vehicle,map.mode,map.difficulty,timeLimit];
 });
 assert.deepEqual(run,['playing','van','parallel','hard',81]);
 await page.screenshot({path:root+'/dist/qa/difficulty/van-parallel-hard-started-320.png'});
 console.log('PASS 320x568 touch: van → parallel → hard → start, zero scroll throughout, active 81-second challenge');
}

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
 fs.mkdirSync(root+'/dist/qa/difficulty',{recursive:true});
 try {
  for(const [width,height] of [[320,568],[375,667],[390,844],[430,932]]) {
   const page=await browser.newPage({viewport:{width,height},hasTouch:true}), errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{ window.xhs = {launchOptions:{miniToolEnv:{buildVersion:9450000}},miniTool:{}}; localStorage.setItem('parking-game.intro.v1','1'); });
   await page.route('**/app.js?*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync(root+'/src/app.js','utf8').replace('  progress = cleanProgress(progress);','  window.__difficultyQA={game,projectMap,updatePlaying,refreshParkStatus,registerScrape,updateAssessment};\n  progress = cleanProgress(progress);')}));
   await page.goto(base); await page.locator('[data-journey="free"]').tap();
   await page.locator('#freePanel').waitFor();
   const measureChoices = () => page.locator('#difficultyDock button').evaluateAll(nodes => nodes.map(button => {
    const box = button.getBoundingClientRect();
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return { top: box.top, bottom: box.bottom, left: box.left, right: box.right,
     height: box.height, clickable: button.contains(hit) };
   }));
   const initialChoices = await measureChoices();
   const start = await page.locator('#startButton').boundingBox();
   assert.equal(initialChoices.length, 3);
   for (const box of initialChoices) {
    assert(box.clickable && box.height >= 44 && box.top >= 0 && box.bottom <= start.y &&
     box.left >= 0 && box.right <= width, 'all difficulties reachable before scrolling');
   }
   if (width === 320) {
    await page.screenshot({path:root+'/dist/qa/difficulty/first-view-320.png'});
    await startFromShortScreen(page);
    await page.reload();
    await page.locator('[data-journey="free"]').tap();
    await page.locator('#freePanel').waitFor();
   }
   for(const vehicle of ['car','van','truck']) for(const mode of ['reverse','parallel']) {
    await page.locator(`[data-vehicle="${vehicle}"]`).click();
    await page.locator(`.mode-option[data-mode="${mode}"]`).click();
    let previous;
    for(const [difficulty,angle,penalty,hold] of [['easy',16,1,.45],['hard',9,3,.7],['hell',2,0,1.5]]) {
     const button=page.locator(`.difficulty-option[data-difficulty="${difficulty}"]`); await button.click();
     assert.equal(await button.getAttribute('aria-checked'),'true');
     const copy=await page.locator('#challengeParkingRule').textContent();
     assert.match(copy,/车尾先倒入.*整车进黄框.*车头应朝/);
     assert.equal(await page.locator('#challengeRulesAngle').textContent(),'小于 '+angle+'°');
     assert.equal(await page.locator('#challengeRulesHold').textContent(),hold+' 秒');
     assert.equal(await page.locator('#rulesImpactPenalty').textContent(), String(penalty));
     const summary=page.locator('#challengeStartSummary'), compact=width<=380 || height<=720;
     assert.equal(await summary.isVisible(),compact);
     assert.equal(await summary.textContent(), (await button.locator('strong').textContent()) + ' · 限时 ' + (await button.locator('b').textContent()));
     const area=await page.evaluate(()=>{const l=window.__difficultyQA.game.layout;return l.target.halfLength*l.target.halfWidth/(l.scale*l.scale);});
     if(previous)assert(area<previous*.85); previous=area;
     const cta=await page.locator('#startButton').boundingBox();assert(cta.y>=0&&cta.y+cta.height<=height);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
     if(vehicle==='car'&&mode==='reverse'&&width===390)await page.screenshot({path:`${root}/dist/qa/difficulty/setup-${difficulty}.png`});
    }
   }
   await page.locator('#challengeRulesButton').click();
   await page.locator('#challengeRulesOverlay.is-visible').waitFor();
   await page.locator('#challengeParkingRule').scrollIntoViewIfNeeded();
   assert(await page.locator('#challengeParkingRule').isVisible());
   await page.locator('#challengeRulesReturn').click();
   await page.locator('[data-vehicle="car"]').click();await page.locator('.mode-option[data-mode="reverse"]').click();
   for(const difficulty of ['easy','hard','hell']) {
    await page.locator(`.difficulty-option[data-difficulty="${difficulty}"]`).click();await page.locator('#startButton').click();
    await page.evaluate(()=>{const q=window.__difficultyQA,g=q.game;g.map.seed=17;g.layout=q.projectMap(g.map);Object.assign(g.car,g.layout.spawn,{speed:0});g.state='ready';});
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('#startOverlay')).opacity==='0');
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await page.screenshot({path:`${root}/dist/qa/difficulty/scene-${difficulty}-${width}.png`});
    // Real browser realm uses the same continuous alignment/hold win condition.
    const state=await page.evaluate(()=>{const q=window.__difficultyQA,g=q.game,p=g.layout.target;Object.assign(g.car,{x:p.cx,y:p.cy,angle:p.angle,speed:0});g.state='playing';g.reverseEntered=true;g.lastParkingOverlap=true;for(let i=0;i<152;i++)q.updatePlaying(.01);return g.state;});
    assert.equal(state,'success');await page.locator('#changeDifficultyButton').click();
   }
   await page.locator('.difficulty-option[data-difficulty="hell"]').click();await page.locator('#startButton').click();
   await page.evaluate(()=>{const q=window.__difficultyQA;q.registerScrape(5*q.game.layout.scale);for(let i=0;i<420;i++)q.updateAssessment(1/60);});
   await page.locator('#resultOverlay.is-visible').waitFor();
   assert.equal(await page.locator('#resultTitle').innerText(),'碰撞失败');
   assert.match(await page.locator('#resultAdvice').innerText(),/一碰即败/);
   assert(await page.locator('#resultCopy').isHidden());
   await page.locator('#runDetails summary').click();
   assert.match(await page.locator('#resultCopy').innerText(),/碰撞或剐蹭即失败/);
   await page.locator('#runDetails summary').click();
   assert(await page.locator('#resultRescueButton').isHidden());
   if(width===390)await page.screenshot({path:`${root}/dist/qa/difficulty/contact-failure-${width}.png`});
   assert.deepEqual(errors,[]);await page.close();
   console.log(`PASS difficulty UI ${width}x${height}: all 18 selections, visible CTA, truthful rules, progressively smaller bays, 3 actual win flows, zero-contact failure/result and scene captures`);
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
