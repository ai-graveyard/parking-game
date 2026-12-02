// Optional QA dependency: PLAYWRIGHT_MODULE=/absolute/path/to/playwright node scripts/test-growth-browser.cjs
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const qaDir=path.join(root,'dist','qa');
const base=process.env.GAME_URL || 'http://127.0.0.1:4173';
const fs=require('node:fs');const assert=require('node:assert/strict');
fs.mkdirSync(qaDir,{recursive:true});
(async()=>{
 const launch={headless:true};if(process.env.CHROMIUM_EXECUTABLE)launch.executablePath=process.env.CHROMIUM_EXECUTABLE;
 const browser=await chromium.launch(launch);
 const results=[];
 for(const [width,height] of [[390,844],[320,568],[430,932]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
  await context.addInitScript(()=>{
   localStorage.setItem('mock-native:parking-game.intro.v1','true');
   window.mockCalls=[];
   window.xhs={launchOptions:{miniToolEnv:{buildVersion:9510000}},miniTool:{
    getStorage:o=>o.success({data:localStorage.getItem('mock-native:' + o.key)}),setStorage:o=>{localStorage.setItem('mock-native:' + o.key,o.data);o.success({errMsg:'setStorage:ok'});},
    getFollowStatus:o=>o.success({follow_status:localStorage.getItem('mock-following') === 'true' ? 1 : 0}),
    followAuthor:o=>{window.mockCalls.push('follow');localStorage.setItem('mock-following','true');o.success({follow_status:1});},
    postNote:()=>window.mockCalls.push('postNote')
   }};
  });
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/app.js?*',async route=>{
   const source=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
   const patched=source.replace('  progress = cleanProgress(progress);','  window.__growthQA={game,input,timeout:handleTimeout,showResult,update};\n  progress = cleanProgress(progress);');
   await route.fulfill({contentType:'text/javascript',body:patched});
  });
  await page.goto(base);await page.waitForFunction(()=>document.querySelectorAll('.level-option').length===3 && !document.querySelector('.level-option:last-child').disabled);
  assert.equal(await page.locator('.level-option.is-locked').count(),0);
  const gift = page.locator('#skinGiftOverlay.is-visible');
  await page.locator('#garageGiftHint').waitFor();
  assert(await gift.isHidden());
  assert.deepEqual(await page.evaluate(()=>window.mockCalls), [], 'the entry offer does not follow automatically');
  await page.locator('#openSkins').click();
  const champion = page.locator('#useChampionSkin');
  await champion.getByText('核验领取', {exact:true}).waitFor();
  await page.screenshot({path:`${qaDir}/garage-141-${width}.png`});
  await champion.click();
  await page.locator('#skinStatus').filter({hasText:'更多'}).waitFor();
  await page.evaluate(()=>localStorage.setItem('mock-following','true'));
  await champion.click();
  await page.locator('#openSkins[aria-label*="黑金冠军"]').waitFor();
  await page.locator('[data-journey="campaign"]').click();
  await page.locator('[data-level="3"]').click();await page.screenshot({path:`${qaDir}/growth-courses-${width}.png`});
  await page.locator('#startButton').click();await page.waitForFunction(()=>window.__growthQA.game.state==='playing');
  assert.equal(await page.evaluate(()=>window.mockCalls.filter(x=>x==='follow').length),0);
  await page.evaluate(()=>{const q=window.__growthQA;q.game.guide.active=false;q.game.elapsed=q.game.timeLimit;q.game.timeLeft=0;q.timeout();});
  await page.locator('#rescueAction').waitFor({state:'visible'});
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#rescueOverlay')).opacity==='1' && getComputedStyle(document.querySelector('#startOverlay')).opacity==='0');
  await page.screenshot({path:`${qaDir}/growth-rescue-${width}.png`});
  const box=await page.locator('.rescue-card').boundingBox();assert(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,'rescue fits viewport');
  const rescueHeading = await page.locator('#rescueTitle').boundingBox();
  const rescueClose = await page.locator('#rescueCloseButton').boundingBox();
  assert(rescueHeading.y >= rescueClose.y + rescueClose.height, 'rescue title clears the close button');
  assert(rescueHeading.height < 40, 'rescue title fits on one line at each phone width');
  await page.locator('#rescueAction').click();
  assert.deepEqual(await page.evaluate(()=>window.mockCalls), [], 'using rescue never publishes a note');
  await page.waitForFunction(()=>window.__growthQA.game.state==='playing');
  assert.equal(await page.evaluate(()=>window.__growthQA.game.bonusTime),30);
  await page.evaluate(()=>{const q=window.__growthQA;q.game.elapsed=q.game.rescueDeadline;q.timeout();});
  await page.waitForFunction(()=>window.__growthQA.game.state==='assessment');
  await page.reload();
  await page.locator('#openSkins[aria-label*="黑金冠军"]').waitFor();
  await page.locator('[data-journey="campaign"]').click();
  await page.waitForFunction(()=>document.querySelectorAll('.level-option').length===3 && !document.querySelector('.level-option:last-child').disabled);
  assert.equal(await page.locator('.level-option.is-locked').count(),0,'permanent entitlement on reload');
  await page.locator('#startButton').click();if(await page.locator('#guideTip').isVisible())await page.locator('#guideSkip').click();
  await page.evaluate(()=>{const q=window.__growthQA;q.game.guide.active=false;q.game.elapsed=q.game.timeLimit;q.game.timeLeft=0;q.timeout();});
  assert.equal(await page.evaluate(()=>window.__growthQA.game.state),'assessment','used daily quota persisted');
  assert.deepEqual(errors,[]);results.push({width,height,followGift:true,directRescue:true,reload:true,errors:errors.length});await context.close();
 }
 // Exercise assessment stamp completion, result rescue controls and a successful finish.
 const loopContext=await browser.newContext({viewport:{width:390,height:844}});
 await loopContext.addInitScript(()=>{
   localStorage.setItem('mock-native:parking-game.intro.v1','true');
   window.xhs={launchOptions:{miniToolEnv:{buildVersion:9510000}},miniTool:{
     getStorage:o=>o.success({data:localStorage.getItem('mock-native:' + o.key)}),setStorage:o=>{localStorage.setItem('mock-native:' + o.key,o.data);o.success({errMsg:'setStorage:ok'});},
     postNote:()=>{throw Error('rescue must not publish a note');}
   }};
 });
 const loop=await loopContext.newPage();const loopErrors=[];loop.on('pageerror',e=>loopErrors.push(e.message));
 await loop.route('**/app.js?*',async route=>{
   const source=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
   await route.fulfill({contentType:'text/javascript',body:source.replace('  progress = cleanProgress(progress);','  window.__growthQA={game,timeout:handleTimeout,update};\n  progress = cleanProgress(progress);')});
 });
 await loop.goto(base);await loop.waitForFunction(()=>!document.querySelector('.level-option:last-child').disabled);
 assert(await loop.locator('#skinGiftOverlay').isHidden());
 await loop.locator('#quickPlay').click();
 await loop.evaluate(()=>{const q=window.__growthQA;q.game.guide.active=false;q.game.elapsed=q.game.timeLimit;q.game.timeLeft=0;q.timeout();});
 await loop.locator('#rescueDecline').click();
 await loop.locator('#resultOverlay.is-visible').waitFor();
 assert(await loop.locator('#resultRescueButton').isVisible());
 await loop.locator('#resultRescueButton').click();await loop.locator('#rescueAction').click();
 await loop.waitForFunction(()=>window.__growthQA.game.state==='playing');
 await loop.evaluate(()=>{const q=window.__growthQA;const t=q.game.layout.target;Object.assign(q.game.car,{x:t.cx,y:t.cy,angle:t.angle,speed:0});q.game.reverseEntered=true;q.game.lastParkingOverlap=true;});
 await loop.locator('#resultOverlay.is-visible').waitFor();
 assert.match(await loop.locator('#resultKicker').innerText(),/使用续时/);
 assert.match(await loop.locator('#resultTime').innerText(),/10[0-9]/,'continued run reports actual time');
 const recorded=await loop.evaluate(()=>JSON.parse(localStorage.getItem('mock-native:parking-game.campaign.v3'))['1']);
 assert.equal(recorded.plays,1);assert.equal(recorded.clears,1);assert.deepEqual(loopErrors,[]);
 await loop.waitForFunction(()=>getComputedStyle(document.querySelector('#resultOverlay')).opacity==='1');
 await loop.screenshot({path:`${qaDir}/growth-result-390.png`});
 console.log(JSON.stringify({results,resultRescue:'assessment stamp -> result -> direct rescue -> restore -> success; one play, actual time'},null,2));await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
