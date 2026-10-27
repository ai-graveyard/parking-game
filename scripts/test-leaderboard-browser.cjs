// Local browser UI checks with mocked platform APIs; platform/device validation is separate.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), base=process.env.GAME_URL || 'http://127.0.0.1:4173';
fs.mkdirSync(path.join(root,'dist/qa'),{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
 try {
 for(const [width,height] of [[320,568],[390,844],[430,932]]) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:true});
  await context.addInitScript(()=>{
   localStorage.setItem('parking-game.intro.v1','1');
   window.rankCalls=[];window.rankError=0;
   window.xhs={launchOptions:{miniToolEnv:{buildVersion:9510000}},miniTool:{
    getStorage:o=>o.success({data:localStorage.getItem(o.key)}),setStorage:o=>{localStorage.setItem(o.key,o.data);o.success({});},getFollowStatus:o=>o.success({follow_status:1}),
    submitScore:o=>{window.rankCalls.push(['submit',o.board,o.score]);o.success({score:o.score});},
    getRankList:o=>{window.rankCalls.push(['list',o.board,o.period]);if(window.rankError)return o.fail({errCode:window.rankError});o.success({data:Array.from({length:25},(_,i)=>({rank:i+1,score:99-i/2,nickname:i===0?null:i===1?'<img src=x onerror=alert(1)>':'停车学员'+i,avatar:null}))});},
    getMyRank:o=>o.success(o.period==='day'?{status:'NO_SCORE'}:o.period==='month'?{status:'OVER_LIMIT',rank:null,score:85.37}:{status:'EXACT',rank:12,score:o.board===4?256.11:85.37})
   }};
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/app.js?*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync(root+'/src/app.js','utf8').replace('  progress = cleanProgress(progress);','  window.__rankQA={game,showResult};\n  progress = cleanProgress(progress);')}));
  await page.goto(base);await page.waitForFunction(()=>document.querySelectorAll('.level-option').length===3);
  assert(await page.locator('#openLeaderboard').isHidden());assert(await page.locator('#challengeRulesButton').isHidden());
  await page.locator('[data-journey="free"]').click();assert(await page.locator('#openLeaderboard').isVisible());assert.equal(await page.locator('#startButtonLabel').innerText(),'开始挑战');
  assert(await page.locator('.poster-card > h1').isVisible());
  assert(await page.locator('#posterCopy').isVisible());assert.match(await page.locator('#posterCopy').innerText(),/各自排名/);
  assert(await page.locator('[data-vehicle="car"] small').isVisible());assert(await page.locator('.mode-option[data-mode="reverse"] small').isVisible());
  assert(await page.locator('#startStamp').isVisible());assert(await page.locator('.poster-card > .poster-eyebrow').isVisible());
  assert(await page.locator('#recordGrid').isHidden()); assert(await page.locator('#startRecord').isHidden());assert.equal(await page.locator('#freePanel h2').count(),0);
  const initialButton=await page.locator('#startButton').boundingBox(); assert(initialButton.y>=0&&initialButton.y+initialButton.height<=height,'start button visible without scrolling');
  const rulesButton=await page.locator('#challengeRulesButton').boundingBox();assert(Math.abs(rulesButton.y-initialButton.y)<1);assert(Math.abs(rulesButton.height-initialButton.height)<1);assert(rulesButton.x+rulesButton.width<initialButton.x,'rules auxiliary is on the left');assert(initialButton.width>rulesButton.width,'start action is wider');
  assert(await page.locator('#challengeRulesButton svg').isVisible());
  const labelBox=await page.locator('#startButtonLabel').boundingBox(),arrowBox=await page.locator('#startButton b').boundingBox();const groupCenter=(labelBox.x+arrowBox.x+arrowBox.width)/2;assert(Math.abs(groupCenter-initialButton.x-initialButton.width/2)<1,'start text and arrow are centered as one group');
  assert(await page.locator('.difficulty-option[data-difficulty="easy"] small').isVisible());
  assert.match(await page.locator('#challengeDetail').textContent(),/小轿车 · 倒车入库 · 100 秒/);
  assert.match(await page.locator('#challengeDetail').textContent(),/宽车位 · 无邻车 · 最高 60 分/);
  const beforeRules=await page.evaluate(()=>{const g=window.__rankQA.game;return JSON.stringify({state:g.state,elapsed:g.elapsed,vehicle:g.vehicle,mode:g.mode,difficulty:g.difficulty,seed:g.map.seed});});
  await page.locator('#challengeRulesButton').click();await page.locator('#challengeRulesOverlay.is-visible').waitFor();
  await page.locator('#startOverlay').waitFor({state:'hidden'});
  assert.match(await page.locator('#challengeRulesContext').innerText(),/小轿车 · 倒车入库 · 简单 · 100 秒/);
  assert.equal(await page.locator('#rulesImpactPenalty').innerText(),'1');
  assert.match(await page.locator('#challengeParkingRule').innerText(),/整车入位、摆正停稳/);
  await page.waitForFunction(()=>document.activeElement.id==='closeChallengeRules');
  await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'challengeRulesReturn');
  await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'closeChallengeRules');
  const modal=await page.locator('.rules-card').boundingBox();assert(modal.y>=0&&modal.y+modal.height<=height,'rules dialog fits viewport');
  await page.screenshot({path:`${root}/dist/qa/challenge-rules-modal-${width}.png`});
  const safeStyle=await page.addStyleTag({content:'#game { --game-top-inset: 88px; --game-safe-bottom: 34px; }'});
  const safeModal=await page.locator('.rules-card').boundingBox();assert(safeModal.y>=88&&safeModal.y+safeModal.height<=height-34,'rules modal avoids container safe areas');
  await safeStyle.evaluate(el=>el.remove());
  await page.locator('#challengeRulesReturn').click();await page.locator('#startOverlay.is-visible').waitFor();
  await page.waitForFunction(()=>document.activeElement.id==='challengeRulesButton');
  const afterRules=await page.evaluate(()=>{const g=window.__rankQA.game;return JSON.stringify({state:g.state,elapsed:g.elapsed,vehicle:g.vehicle,mode:g.mode,difficulty:g.difficulty,seed:g.map.seed});});
  assert.equal(afterRules,beforeRules,'rules dialog preserves selected setup, scene and timer');
  const returnedButton=await page.locator('#startButton').boundingBox();assert(Math.abs(returnedButton.y-initialButton.y)<1,'return keeps start button in place');
  await page.locator('#challengeRulesButton').click();await page.locator('#challengeRulesOverlay.is-visible').waitFor();await page.keyboard.press('Escape');await page.locator('#startOverlay.is-visible').waitFor();
  await page.locator('#challengeRulesOverlay').waitFor({state:'hidden'});
  await page.locator('.challenge-header').click();
  await page.screenshot({path:`${root}/dist/qa/challenge-setup-${width}.png`,fullPage:true});
  await page.locator('[data-vehicle="van"]').click();await page.locator('.difficulty-option[data-difficulty="hell"]').click();assert.equal(await page.locator('#startButtonLabel').innerText(),'开始挑战');
  await page.locator('.mode-option[data-mode="parallel"]').click();
  assert.match(await page.locator('#challengeDetail').textContent(),/小货车 · 侧方停车 · 24 秒/);
  await page.locator('#challengeRulesButton').click();await page.locator('#challengeRulesOverlay.is-visible').waitFor();
  await page.locator('#challengeRulesContext').waitFor({state:'visible'});
  assert.match(await page.locator('#challengeRulesContext').innerText(),/小货车 · 侧方停车 · 地狱 · 24 秒/);
  assert(await page.locator('#challengeDeductions').isHidden());
  assert.match(await page.locator('#challengeHardcoreRule').innerText(),/碰撞或剐蹭立即失败，不可续时/);
  assert.match(await page.locator('#challengeParkingRule').innerText(),/整车入位、摆正停稳/);
  await page.locator('#closeChallengeRules').click();await page.locator('#startOverlay.is-visible').waitFor();
  await page.locator('[data-journey="campaign"]').click();assert(await page.locator('#openLeaderboard').isHidden());
  await page.locator('[data-journey="free"]').click();assert.equal(await page.locator('[data-vehicle="van"]').getAttribute('aria-checked'),'true');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('parking-game.challenge-setup.v1')||'{}').difficulty==='hell');
  await page.reload();await page.locator('[data-journey="free"]').click();
  await page.waitForFunction(()=>document.querySelector('[data-vehicle="van"]').getAttribute('aria-checked')==='true');
  assert.equal(await page.locator('.mode-option[data-mode="parallel"]').getAttribute('aria-checked'),'true');
  assert.equal(await page.locator('.difficulty-option[data-difficulty="hell"]').getAttribute('aria-checked'),'true');
  await page.locator('#startButton').click();await page.waitForFunction(()=>window.__rankQA.game.state==='playing');
  await page.evaluate(()=>{const q=window.__rankQA;q.game.state='success';q.game.elapsed=q.game.timeLimit*30/41;q.showResult(true);});
  await page.waitForFunction(()=>document.querySelector('#challengeRankStatus').textContent.includes('已提交'));
  assert.equal(await page.evaluate(()=>window.rankCalls.filter(c=>c[0]==='submit').length),2);
  assert.equal(await page.evaluate(()=>window.rankCalls.find(c=>c[0]==='submit'&&c[1]===4)[2]),256.11);
  assert.equal(await page.evaluate(()=>window.rankCalls.find(c=>c[0]==='submit')[1]),2);
  await page.locator('#challengeScore').waitFor({state:'visible'});
  assert.match(await page.locator('#challengeScore').innerText(),/85.37/);
  await page.locator('#resultLeaderboard').click();await page.waitForFunction(()=>document.querySelectorAll('.rank-row').length===20);
  await page.locator('#rankBreakdown').waitFor({state:'visible'});
  assert.equal(await page.locator('[data-rank-vehicle="overall"]').getAttribute('aria-pressed'),'true');
  assert(await page.locator('#rankPeriods').isHidden());
  assert.match(await page.locator('#rankOverallRule').innerText(),/300/);
  assert.equal(await page.locator('#rankBreakdown strong').count(),3);
  await page.screenshot({path:`${root}/dist/qa/challenge-overall-${width}.png`});
  await page.locator('[data-rank-vehicle="van"]').click();
  await page.locator('#rankPeriods').waitFor({state:'visible'});
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#leaderboardOverlay')).opacity==='1');
  assert.match(await page.locator('#rankMine').innerText(),/#12/);assert.match(await page.locator('.rank-name').first().innerText(),/停车学员/);
  assert.equal(await page.locator('#rankList img').count(),0,'profile text is escaped and no network avatar loaded');
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#leaderboardOverlay')).opacity==='1');
  await page.screenshot({path:`${root}/dist/qa/challenge-leaderboard-${width}.png`});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  const card=await page.locator('.leaderboard-card').boundingBox();assert(card.x>=0&&card.x+card.width<=width+1);
  await page.locator('#rankMore').click();assert.equal(await page.locator('.rank-row').count(),25);assert(await page.locator('#rankMore').isHidden());
  const beforePersonal=await page.evaluate(()=>window.rankCalls.length);
  await page.locator('[data-rank-view="personal"]').click();await page.locator('#rankPersonalPanel').waitFor({state:'visible'});
  assert(await page.locator('#rankPeriods').isHidden()); assert.equal(await page.locator('.record-grid-row').count(),3);
  assert.match(await page.locator('#rankList').innerText(),/85.37/); assert.equal(await page.evaluate(()=>window.rankCalls.length),beforePersonal,'personal records require no cloud reads');
  await page.locator('[data-rank-view="public"]').click();await page.waitForFunction(()=>document.querySelectorAll('.rank-row').length===20);
  await page.locator('[data-rank-period="month"]').click();await page.waitForFunction(()=>document.querySelector('#rankMine').textContent.includes('10000+'));
  await page.locator('[data-rank-period="day"]').click();await page.waitForFunction(()=>document.querySelector('#rankMine').textContent.includes('尚未上榜'));
  await page.locator('[data-rank-vehicle="truck"]').click();await page.waitForFunction(()=>window.rankCalls.some(c=>c[0]==='list'&&c[1]===3&&c[2]==='day'));
  await page.evaluate(()=>window.rankError=2001);await page.locator('#rankRefresh').click();await page.waitForFunction(()=>document.querySelector('#rankStatus').textContent.includes('加载失败'));assert.equal(await page.locator('.rank-row').count(),0);
  await page.evaluate(()=>window.rankError=0);await page.locator('#rankRefresh').click();await page.waitForFunction(()=>document.querySelectorAll('.rank-row').length===20);
  await page.locator('#closeLeaderboard').click();await page.locator('#resultOverlay.is-visible').waitFor();assert.equal(await page.evaluate(()=>window.rankCalls.filter(c=>c[0]==='submit').length),2);
  await page.locator('#changeDifficultyButton').click();await page.locator('#startRecord').waitFor({state:'visible'});
  const recordBox=await page.locator('#startRecord').boundingBox(),rankEntry=await page.locator('#openLeaderboard').boundingBox();
  assert(recordBox.x+recordBox.width<=rankEntry.x,'personal best appears to the left of leaderboard');
  assert(Math.abs(recordBox.y+recordBox.height/2-rankEntry.y-rankEntry.height/2)<1,'record and leaderboard share a row');
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#startOverlay')).opacity==='1');
  await page.screenshot({path:`${root}/dist/qa/challenge-record-position-${width}.png`});
  await page.locator('#openLeaderboard').click();await page.waitForFunction(()=>document.querySelectorAll('.rank-row').length===20);await page.keyboard.press('Escape');
  await page.locator('#startOverlay.is-visible').waitFor();assert.deepEqual(errors,[]);await context.close();
  console.log(`PASS challenge browser ${width}x${height}: rules dialog/close/Escape/focus/current difficulty, compact setup/CTA/safe areas/preferences, result, single submit, board/period tabs, 20-row pages, rank states, error/retry, close/Escape, no errors/overflow`);
 }
 const offline=await browser.newPage({viewport:{width:390,height:844}});await offline.goto(base);assert(await offline.locator('#openLeaderboard').isHidden());await offline.locator('[data-journey="free"]').click();await offline.locator('#openLeaderboard').click();await offline.waitForFunction(()=>document.querySelector('#leaderboardTitle').textContent.includes('个人'));
 await offline.locator('#rankStatus').waitFor({state:'visible'});assert(await offline.locator('#rankPeriods').isHidden());assert.match(await offline.locator('#rankStatus').innerText(),/暂不支持/);await offline.screenshot({path:`${root}/dist/qa/challenge-offline-390.png`});
 console.log('PASS browser without SDK: personal records fallback, no fake global rankings');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
