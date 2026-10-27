// Local Chromium UI/realm evidence; mini-tool simulator and devices are separate.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..'), base=process.env.GAME_URL || 'http://127.0.0.1:4173';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
 fs.mkdirSync(root+'/dist/qa/difficulty',{recursive:true});
 try {
  for(const [width,height] of [[320,568],[390,844],[430,932]]) {
   const page=await browser.newPage({viewport:{width,height},hasTouch:true}), errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>localStorage.setItem('parking-game.intro.v1','1'));
   await page.route('**/app.js?*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync(root+'/src/app.js','utf8').replace('  progress = cleanProgress(progress);','  window.__difficultyQA={game,projectMap,updatePlaying,refreshParkStatus,registerScrape,updateAssessment};\n  progress = cleanProgress(progress);')}));
   await page.goto(base); await page.locator('[data-journey="free"]').click();
   for(const vehicle of ['car','van','truck']) for(const mode of ['reverse','parallel']) {
    await page.locator(`[data-vehicle="${vehicle}"]`).click();
    await page.locator(`.mode-option[data-mode="${mode}"]`).click();
    let previous;
    for(const [difficulty,angle,penalty,hold] of [['easy',16,1,.45],['hard',9,3,.7],['hell',2,0,1.5]]) {
     const button=page.locator(`.difficulty-option[data-difficulty="${difficulty}"]`); await button.click();
     assert.equal(await button.getAttribute('aria-checked'),'true');
     const copy=await page.locator('#challengeParkingRule').textContent();
     assert(copy.includes('整车入位、摆正停稳'), `${width}/${vehicle}/${mode}/${difficulty}: ${copy}`);
     assert.equal(await page.locator('#rulesImpactPenalty').textContent(), String(penalty));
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
   assert.match(await page.locator('#resultAdvice').innerText(),/一碰即败/);
   assert.match(await page.locator('#resultCopy').innerText(),/碰撞或剐蹭即失败/);
   assert(await page.locator('#resultRescueButton').isHidden());
   if(width===390)await page.screenshot({path:`${root}/dist/qa/difficulty/contact-failure-${width}.png`});
   assert.deepEqual(errors,[]);await page.close();
   console.log(`PASS difficulty UI ${width}x${height}: all 18 selections, visible CTA, truthful rules, progressively smaller bays, 3 actual win flows, zero-contact failure/result and scene captures`);
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
