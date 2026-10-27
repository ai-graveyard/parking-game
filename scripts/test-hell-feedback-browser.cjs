// Fixture-driven browser checks; actual keyboard contact evidence is saved separately.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base=process.env.GAME_URL || 'http://127.0.0.1:4173';
const output=root+'/docs/playtests/hell-tuning-20261027';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
 fs.mkdirSync(output,{recursive:true});
 try{
  for(const [width,height] of [[320,568],[390,844],[430,932]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>localStorage.setItem('parking-game.intro.v1','1'));
   await page.route('**/app.js?*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync(root+'/src/app.js','utf8').replace('  progress = cleanProgress(progress);','  window.__hellFeedbackQA={game,input,updateHud,updatePlaying,updateAssessment,projectMap,refreshParkStatus};\n  progress = cleanProgress(progress);')}));
   await page.goto(base);
   if(width===430)await page.addStyleTag({content:':root{--safe-area-inset-top:44px;--safe-area-inset-bottom:34px;}'});
   await page.locator('[data-journey="free"]').click();
   await page.locator('[data-vehicle="car"]').click();await page.locator('.mode-option[data-mode="reverse"]').click();
   await page.locator('.difficulty-option[data-difficulty="hell"]').click();await page.locator('#startButton').click();
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('#startOverlay')).opacity==='0');
   const map=await page.evaluate(()=>JSON.stringify(window.__hellFeedbackQA.game.map));
   // Fixture isolates heading readability. The wheel deliberately points the opposite way.
   await page.evaluate(()=>{const q=window.__hellFeedbackQA,g=q.game,p=g.layout.target;Object.assign(g.car,{x:p.cx,y:p.cy,angle:p.angle+7.4*Math.PI/180,speed:0});q.input.steer=-.8;g.reverseEntered=true;q.refreshParkStatus();q.updateHud();});
   await page.locator('#hellAlignment').waitFor({state:'visible'});
   assert.match(await page.locator('#hellAlignmentValue').textContent(),/右偏 7.4°/);
   assert.match(await page.locator('#hellAlignmentGoal').textContent(),/小于 2°/);
   const badge=await page.locator('#hellAlignment').boundingBox(),controls=await page.locator('#controls').boundingBox();
   assert(badge.x>=0&&badge.x+badge.width<=width&&badge.y>=0&&badge.y+badge.height<=controls.y);
   assert.equal(await page.locator('#mission').evaluate(el=>getComputedStyle(el).visibility),'hidden');
   await page.screenshot({path:`${output}/heading-${width}.png`});
   await page.evaluate(()=>{const q=window.__hellFeedbackQA,g=q.game;g.car.angle=g.layout.target.angle+1.2*Math.PI/180;q.refreshParkStatus();q.updateHud();});
   assert.match(await page.locator('#hellAlignment').getAttribute('class'),/is-aligned/);
   assert.match(await page.locator('#hellAlignmentValue').textContent(),/1.2°/);
   await page.evaluate(()=>{const q=window.__hellFeedbackQA,g=q.game,l=g.layout,s=l.scale,wall=l.obstacles.find(o=>o.type==='wall'),x=wall.x,y=wall.y+wall.h/2+l.carLength*.48+.02*s;q.input.steer=0;g.car.steer=0;Object.assign(g.car,{x,y,angle:-Math.PI/2,speed:5*s});q.updatePlaying(1/60);q.updateHud();});
   assert(await page.locator('#hellAlignment').isHidden());
   assert.equal(await page.locator('#timerLabel').textContent(),'接触时剩余');
   assert(await page.evaluate(()=>{const g=window.__hellFeedbackQA.game;return g.failureFx.reviewLeft>0&&!g.car.destroyed&&g.failureFx.contact.part==='车头';}));
   await page.screenshot({path:`${output}/contact-hold-${width}.png`});
   await page.evaluate(()=>{const q=window.__hellFeedbackQA;for(let i=0;i<420;i++)q.updateAssessment(1/60);q.updateHud();});
   await page.locator('#resultOverlay.is-visible').waitFor();
   assert.match(await page.locator('#contactSummary').textContent(),/车头 · .*隔离带/);
   await page.locator('#reviewContactButton').click();await page.locator('#sceneReturnButton').waitFor({state:'visible'});await page.waitForFunction(()=>getComputedStyle(document.querySelector('#resultOverlay')).opacity==='0');
   assert.match(await page.locator('#sceneReturn').innerText(),/首次接触点/);
   await page.screenshot({path:`${output}/contact-review-${width}.png`});
   await page.locator('#sceneReturnButton').click();await page.locator('#resultOverlay.is-visible').waitFor();
   await page.locator('#restartButton').scrollIntoViewIfNeeded();
   const retry=await page.locator('#restartButton').boundingBox();assert(retry.y>=0&&retry.y+retry.height<=height);
   await page.locator('#restartButton').click();
   assert.deepEqual(await page.evaluate(()=>{const q=window.__hellFeedbackQA,g=q.game;return {map:JSON.stringify(g.map),same:JSON.stringify(g.layout,(key,value)=>key==='brickWallGroups'?undefined:value)===JSON.stringify(q.projectMap(g.map)),hits:g.hits,scrapes:g.scrapes,failure:g.failureFx,state:g.state};}),{map,same:true,hits:0,scrapes:0,failure:null,state:'playing'});
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('#resultOverlay')).opacity==='0');
   // Explicit new-map action is reachable even in the compact result card.
   await page.evaluate(()=>{const q=window.__hellFeedbackQA,g=q.game,l=g.layout,s=l.scale,wall=l.obstacles.find(o=>o.type==='wall'),x=wall.x,y=wall.y+wall.h/2+l.carLength*.48+.02*s;q.input.steer=0;g.car.steer=0;Object.assign(g.car,{x,y,angle:-Math.PI/2,speed:5*s});q.updatePlaying(1/60);q.updateHud();});
   await page.locator('#skipFailureButton').waitFor({state:'visible'});
   const skip=await page.locator('#skipFailureButton').boundingBox();assert(skip.y>=0&&skip.y+skip.height<=height&&skip.height>=44);
   if(width===430)assert(skip.y+skip.height<=height-34);
   assert.equal(await page.locator('#controls').evaluate(el=>getComputedStyle(el).visibility),'hidden');
   await page.screenshot({path:output+'/skip-animation-'+width+'.png'});
   await page.locator('#skipFailureButton').click();
   assert.equal(await page.evaluate(()=>window.__hellFeedbackQA.game.state),'failed');
   assert(await page.locator('#failureActions').isHidden());
   await page.waitForFunction(()=>document.activeElement===document.querySelector('#restartButton'));
   assert.equal(await page.locator('#restartButton').evaluate(el=>document.activeElement===el),true);
   assert.match(await page.locator('#contactSummary').textContent(),/车头 · .*隔离带/);
   await page.locator('#hellNewMapButton').scrollIntoViewIfNeeded();await page.locator('#hellNewMapButton').click();
   assert.notEqual(await page.evaluate(()=>JSON.stringify(window.__hellFeedbackQA.game.map)),map);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
   await page.close();console.log(`PASS hell feedback ${width}x${height}: actual body heading, green threshold, readable HUD, collision hold/point, scene review, reset with exact map, explicit new map, skipped animation/focus/result, no console errors`);
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
