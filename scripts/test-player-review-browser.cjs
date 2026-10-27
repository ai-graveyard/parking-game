const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});try{
 for(const [width,height] of [[320,568],[390,844],[430,932]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/app.js?*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('src/app.js','utf8').replace('  progress = cleanProgress(progress);','  window.__playerQA = {game, input, update};\n  progress = cleanProgress(progress);')}));
  await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4173');
  const beforeRules=await page.evaluate(()=>{const g=window.__playerQA.game;return JSON.stringify({level:g.levelId,state:g.state,elapsed:g.elapsed,seed:g.map.seed});});
  for(const exit of ['return','close','escape']) {
   await page.locator('#setupRules').click();await page.locator('#setupRule').waitFor({state:'visible'});
   assert.equal(await page.locator('#challengeRulesTitle').innerText(),'停车规则');assert(await page.locator('#challengeRulesPanel').isHidden());assert(await page.locator('#courseRulesPanel').isVisible());
   assert.match(await page.locator('#setupRule').innerText(),/42 秒内/);assert.match(await page.locator('#setupRule').innerText(),/键盘/);
   if(exit==='return')await page.locator('#challengeRulesReturn').click();else if(exit==='close')await page.locator('#closeChallengeRules').click();else await page.keyboard.press('Escape');
   await page.waitForFunction(()=>document.activeElement.id==='setupRules');
   assert.equal(await page.evaluate(()=>{const g=window.__playerQA.game;return JSON.stringify({level:g.levelId,state:g.state,elapsed:g.elapsed,seed:g.map.seed});}),beforeRules,'course rules preserve selection, map and timer');
  }
  await page.locator('#startButton').scrollIntoViewIfNeeded();
  await page.screenshot({path:`dist/qa/players-final-${width}-rules.png`});
  await page.locator('#startButton').click();await page.waitForFunction(()=>window.__playerQA.game.state==='playing'&&getComputedStyle(document.querySelector('#startOverlay')).visibility==='hidden');
  await page.keyboard.down('ArrowRight');assert.match(await page.locator('#guideText').innerText(),/键盘/);await page.keyboard.up('ArrowRight');
  await page.locator('#guideSkip').click();
  await page.keyboard.down('ArrowLeft');await page.keyboard.down('ArrowRight');await page.keyboard.up('ArrowLeft');assert.equal(await page.evaluate(()=>window.__playerQA.input.steerTarget),1);await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowUp');await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.keyboard.up('ArrowUp');
  assert.equal(await page.evaluate(()=>window.__playerQA.game.state),'paused');assert.equal(await page.evaluate(()=>window.__playerQA.input.gas),false);
  await page.locator('#relearnButton').click();await page.locator('#guideTip').waitFor({state:'visible'});
  assert.equal(await page.evaluate(()=>window.__playerQA.game.elapsed),0);await page.locator('#guideSkip').click();
  assert.equal(await page.locator('#timerBox').getAttribute('aria-live'),'off');
  await page.evaluate(()=>{const {game,update}=window.__playerQA,t=game.layout.target;Object.assign(game.car,{x:t.cx+t.sx*(t.halfWidth-game.layout.carWidth*.25),y:t.cy+t.sy*(t.halfWidth-game.layout.carWidth*.25),angle:t.angle,speed:0});game.reverseEntered=true;game.lastParkingOverlap=true;update(0,0);});
  assert.match(await page.locator('#missionText').innerText(),/车身还没完全进框/);
  await page.screenshot({path:`dist/qa/players-final-${width}-partial.png`});
  await page.evaluate(()=>{const {game}=window.__playerQA;game.elapsed=game.timeLimit;});
  await page.locator('#resultAdvice').waitFor({state:'visible',timeout:15000});assert((await page.locator('#resultAdvice').innerText()).length>8);
  await page.locator('#restartButton').scrollIntoViewIfNeeded();await page.screenshot({path:`dist/qa/players-final-${width}-result.png`});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
  console.log(`PASS player review browser ${width}x${height}: expanded rules/CTA, keyboard tutorial/chords, blur, relearn, quiet timer, partial parking, actionable result, no errors/overflow`);await page.close();
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
