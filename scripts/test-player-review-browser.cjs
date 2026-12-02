const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});try{
 for(const [width,height] of [[320,568],[390,844],[430,932]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/app.js?*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('src/app.js','utf8').replace('  progress = cleanProgress(progress);','  window.__playerQA = {game, input, update};\n  progress = cleanProgress(progress);')}));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4173');
  await page.locator('[data-journey="campaign"]').click();
  await page.locator('#campaignPanel').waitFor({state:'visible'});
  const beforeRules=await page.evaluate(()=>{const g=window.__playerQA.game;return JSON.stringify({level:g.levelId,state:g.state,elapsed:g.elapsed,seed:g.map.seed});});
  for(const exit of ['done','close','escape','backdrop']) {
   const scrollBefore=await page.locator('.setup-body').evaluate(body=>body.scrollTop);
   await page.locator('#setupRules').click();
   const dialog=page.getByRole('dialog',{name:'停车规则'});
   await dialog.waitFor({state:'visible'});
   await page.waitForFunction(()=>document.activeElement.id==='closeCourseRules');
   assert(await page.locator('#startOverlay.is-visible').evaluate(el=>el.inert && el.getAttribute('aria-hidden')==='true'));
   assert(await page.locator('#challengeRulesOverlay').isHidden());
   assert.deepEqual(await dialog.locator('h3').allTextContents(),['本关任务','停车判定','★★★ 三星条件']);
   assert.equal(await page.locator('#courseRulesStarTime').innerText(),'42 秒内');
   assert.match(await dialog.locator('.course-rules-stars p').innerText(),/零撞击、零剐蹭/);
   assert.match(await dialog.locator('.course-rules-keys').innerText(),/键盘/);
   assert.equal(await dialog.locator('#exampleHeading').innerText(),'车头应朝下方');
   assert.match(await dialog.locator('#exampleCar').getAttribute('src'),/mirror-car\.png$/);
   if(exit==='done') {
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'courseRulesDone');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'closeCourseRules');
    await page.locator('#courseRulesDone').click();
   } else if(exit==='close') await page.locator('#closeCourseRules').click();
   else if(exit==='escape') await page.keyboard.press('Escape');
   else await page.mouse.click(7,height/2);
   await page.waitForFunction(()=>document.activeElement.id==='setupRules');
   await dialog.waitFor({state:'hidden'});
   assert.equal(await page.locator('.setup-body').evaluate(body=>body.scrollTop),scrollBefore);
   assert(!(await page.locator('#startOverlay').evaluate(el=>el.inert)));
   assert.equal(await page.evaluate(()=>{const g=window.__playerQA.game;return JSON.stringify({level:g.levelId,state:g.state,elapsed:g.elapsed,seed:g.map.seed});}),beforeRules,'course rules preserve selection, map and timer');
  }
  await page.locator('[data-level="3"]').click();
  await page.locator('#setupRules').click();
  await page.locator('#exampleHeading').waitFor({state:'visible'});
  assert.equal(await page.locator('#exampleHeading').innerText(),'车头应朝右方');
  await page.locator('#courseRulesDone').click();
  await page.locator('#backToClub').click();
  await page.locator('[data-journey="free"]').click();
  await page.locator('[data-vehicle="truck"]').click();
  await page.locator('#challengeRulesButton').click();
  const challengeImage=page.locator('#challengeRulesOverlay #exampleCar');
  await challengeImage.waitFor();
  assert.match(await challengeImage.getAttribute('src'),/mirror-truck\.png$/);
  assert(await page.locator('#exampleBay').evaluate(bay=>{
   const rotation=new DOMMatrix(getComputedStyle(bay).transform);
   const heading=window.__playerQA.game.layout.parkingTarget.angle;
   return Math.abs(rotation.a-Math.cos(heading))<.00001 && Math.abs(rotation.b-Math.sin(heading))<.00001;
  }));
  await page.locator('#challengeRulesReturn').click();
  await page.locator('#backToClub').click();
  await page.locator('[data-journey="campaign"]').click();
  await page.locator('[data-level="1"]').click();
  await page.locator('#startButton').scrollIntoViewIfNeeded();
  await page.screenshot({path:`dist/qa/players-final-${width}-rules.png`});
  await page.locator('#startButton').click();await page.waitForFunction(()=>window.__playerQA.game.state==='playing'&&getComputedStyle(document.querySelector('#startOverlay')).visibility==='hidden');
  assert(await page.locator('#guideTip').isHidden());
  assert.match(await page.locator('#missionText').innerText(),/按住后退，倒到黄线/);
  const finger = await page.locator('#rightThumbHint .gesture-touch').boundingBox();
  const reverse = await page.locator('#brake').boundingBox();
  assert(finger.x >= reverse.x && finger.x <= reverse.x + reverse.width &&
    finger.y >= reverse.y && finger.y <= reverse.y + reverse.height, 'first hint points to reverse');
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(()=>document.querySelector('#missionText').textContent.includes('↓'));
  await page.keyboard.up('ArrowRight');
  assert.equal(await page.evaluate(()=>window.__playerQA.game.elapsed),0);
  await page.keyboard.down('ArrowLeft');await page.keyboard.down('ArrowRight');await page.keyboard.up('ArrowLeft');assert.equal(await page.evaluate(()=>window.__playerQA.input.steerTarget),1);await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowUp');await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.keyboard.up('ArrowUp');
  assert.equal(await page.evaluate(()=>window.__playerQA.game.state),'paused');assert.equal(await page.evaluate(()=>window.__playerQA.input.gas),false);
  const snapshotRun=()=>page.evaluate(()=>{
   const {state,car,elapsed,timeLeft,stage,hits,scrapes,map}=window.__playerQA.game;
   return {state,x:car.x,y:car.y,angle:car.angle,elapsed,timeLeft,stage,hits,scrapes,seed:map.seed};
  });
  const paused=await snapshotRun();
  for(const exit of ['button','escape']){
   await page.locator('#openDrivingHelp').click();
   await page.waitForFunction(()=>document.activeElement.id==='keyboardHelpButton');
   assert(await page.locator('#keyboardHelp').isVisible());
   await page.locator('#touchHelpButton').click();
   assert(await page.locator('#touchHelp').isVisible());
   assert(await page.locator('#keyboardHelp').isHidden());
   await page.keyboard.press('ArrowUp');
   if(exit==='button') await page.locator('#returnToPause').click();
   else await page.keyboard.press('Escape');
   await page.waitForFunction(()=>document.activeElement.id==='openDrivingHelp');
   assert.deepEqual(await snapshotRun(),paused);
  }
  await page.locator('#continueButton').click();
  await page.waitForFunction(()=>window.__playerQA.game.state==='playing');
  await page.locator('#pauseButton').click();
  await page.locator('#relearnButton').click();await page.locator('#guideTip').waitFor({state:'visible'});
  for (const selector of ['#guideSkip', '#pauseButton']) {
   const bounds = await page.locator(selector).boundingBox();
   assert(bounds.width >= 44 && bounds.height >= 44, selector + ' has a 44px touch target');
  }
  assert.equal(await page.evaluate(()=>window.__playerQA.game.elapsed),0);await page.locator('#guideSkip').click();
  assert.equal(await page.locator('#timerBox').getAttribute('aria-live'),'off');
  await page.evaluate(()=>{const {game,update}=window.__playerQA,t=game.layout.target;Object.assign(game.car,{x:t.cx+t.sx*(t.halfWidth-game.layout.carWidth*.25),y:t.cy+t.sy*(t.halfWidth-game.layout.carWidth*.25),angle:t.angle,speed:0});game.reverseEntered=true;game.lastParkingOverlap=true;update(0,0);});
  assert.match(await page.locator('#missionText').innerText(),/车身还没完全进框/);
  await page.screenshot({path:`dist/qa/players-final-${width}-partial.png`});
  await page.evaluate(()=>{const {game}=window.__playerQA;game.elapsed=game.timeLimit;});
  await page.locator('#rescueDecline').click();
  await page.locator('#resultAdvice').waitFor({state:'visible',timeout:15000});assert((await page.locator('#resultAdvice').innerText()).length>8);
  await page.locator('#restartButton').scrollIntoViewIfNeeded();await page.screenshot({path:`dist/qa/players-final-${width}-result.png`});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
  console.log(`PASS player review browser ${width}x${height}: rules modal/backdrop/focus, keyboard tutorial/chords, blur, relearn, quiet timer, partial parking, actionable result, no errors/overflow`);await page.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
