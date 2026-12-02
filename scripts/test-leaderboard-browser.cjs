// Local browser UI checks with mocked platform APIs; platform/device validation is separate.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), base=process.env.GAME_URL || 'http://127.0.0.1:4173';
fs.mkdirSync(path.join(root,'dist/qa'),{recursive:true});

async function assertRankFiltersAligned(page) {
  const rows = await page.locator('.rank-picker:visible').evaluateAll(pickers => pickers.map(picker =>
    Array.from(picker.querySelectorAll('button:not([hidden])'), button => {
      const {width, height} = button.getBoundingClientRect();
      return {width, height, divider: getComputedStyle(button, '::before').content !== 'none'};
    })));
  for (const row of rows) {
    assert(row.length > 1);
    row.forEach((tab, index) => {
      assert(Math.abs(tab.width - row[0].width) < 0.5 && tab.height === row[0].height && tab.height >= 44);
      assert.equal(tab.divider, index > 0, 'only visible tabs after the first draw a divider');
    });
  }
}

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
 try {
 for(const [width,height] of [[320,568],[390,844],[430,932]]) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:true});
  await context.addInitScript(()=>{
   localStorage.setItem('parking-game.skins.v1', JSON.stringify({championUnlocked:true, selected:'classic'}));
   localStorage.setItem('parking-game.intro.v1','1');
   window.rankCalls=[];window.rankError=0;window.rankCount=100;window.cloudScores=[];
   window.xhs={launchOptions:{miniToolEnv:{buildVersion:9510000}},miniTool:{
    getStorage:o=>o.success({data:localStorage.getItem(o.key)}),setStorage:o=>{localStorage.setItem(o.key,o.data);o.success({errMsg:'setStorage:ok'});},getFollowStatus:o=>o.success({follow_status:1}),
    queryCloudStorage:o=>o.success({items:window.cloudScores,hasMore:false}),
    addCloudStorage:o=>{window.cloudScores.push({id:String(window.cloudScores.length),collection:o.collection,content:o.items[0].content});o.success({data:[{id:String(window.cloudScores.length-1),status:'SUCCESS'}]});},
    submitScore:o=>{window.rankCalls.push(['submit',o.board,o.score]);o.success({score:o.score});},
    getRankList:o=>{window.rankCalls.push(['list',o.board,o.period]);if(window.rankError)return o.fail({errCode:window.rankError});o.success({data:Array.from({length:window.rankCount},(_,i)=>({rank:i+1,score:99-i/2,nickname:i===0?null:i===1?'<img src=x onerror=alert(1)>':'停车学员'+i,avatar:null}))});},
    getMyRank:o=>o.success(o.period==='day'?{status:'NO_SCORE'}:o.period==='month'?{status:'OVER_LIMIT',rank:null,score:null}:{status:'EXACT',rank:12,score:o.board===4?256.11:85.37})
   }};
  });
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/app.js?*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync(root+'/src/app.js','utf8').replace('  progress = cleanProgress(progress);','  window.__rankQA={game,showResult};\n  progress = cleanProgress(progress);')}));
  await page.goto(base);await page.waitForFunction(()=>document.querySelectorAll('.level-option').length===3);
  assert(await page.locator('#openLeaderboard').isHidden());assert(await page.locator('#challengeRulesButton').isHidden());
  await page.locator('[data-journey="free"]').click();await page.locator('#openLeaderboard').waitFor({state:'visible'});assert.equal(await page.locator('#startButtonLabel').innerText(),'开始挑战');
  assert(await page.locator('#setupTitle').isVisible());
  const compactHeader = height <= 720 && height >= width;
  assert.equal(await page.locator('#posterCopy').isVisible(), !compactHeader);
  assert.match(await page.locator('#posterCopy').textContent(), /挑战最高分/);
  assert(await page.locator('[data-vehicle="car"] small').isVisible());assert(await page.locator('.mode-option[data-mode="reverse"] small').isVisible());
  assert.equal(await page.locator('#startStamp').isVisible(), !compactHeader);
  assert(await page.locator('#backToClub').isVisible());
  assert(await page.locator('#recordGrid').isHidden()); assert(await page.locator('#startRecord').isHidden());assert.equal(await page.locator('#freePanel h2').count(),0);
  const rankBanner=await page.locator('#openLeaderboard').boundingBox();
  const challengeHeader=await page.locator('.challenge-header').boundingBox();
  assert(rankBanner.width>=challengeHeader.width-4 && rankBanner.height>=44,'rank entry occupies the full row before the first record');
  assert.equal(await page.locator('#openLeaderboardCaption').innerText(),'看看谁停得最好');
  const trophy=page.locator('#openLeaderboard img.challenge-rank-trophy');
  assert(await trophy.isVisible());
  await trophy.evaluate(img=>img.decode());
  assert.equal(await trophy.evaluate(img=>img.naturalWidth),144);
  for (const [vehicle, width] of [['van', 512], ['truck', 768]]) {
    await page.waitForFunction(({vehicle, width}) => {
      const image = document.querySelector('[data-vehicle="' + vehicle + '"] img');
      return image.complete && image.naturalWidth === width;
    }, {vehicle, width});
  }
  const initialButton=await page.locator('#startButton').boundingBox(); assert(initialButton.y>=0&&initialButton.y+initialButton.height<=height,'start button visible without scrolling');
  const rulesButton=await page.locator('#challengeRulesButton').boundingBox();assert(Math.abs(rulesButton.y-initialButton.y)<1);assert(Math.abs(rulesButton.height-initialButton.height)<1);assert(rulesButton.x+rulesButton.width<initialButton.x,'rules auxiliary is on the left');assert(initialButton.width>rulesButton.width,'start action is wider');
  assert(await page.locator('#challengeRulesButton svg').isVisible());
  const labelBox=await page.locator('.start-button-copy').boundingBox(),arrowBox=await page.locator('#startButton .action-icon').boundingBox();const groupCenter=(labelBox.x+arrowBox.x+arrowBox.width)/2;assert(Math.abs(groupCenter-initialButton.x-initialButton.width/2)<1,'start text and arrow are centered as one group');
  assert(Math.abs(labelBox.y+labelBox.height/2-arrowBox.y-arrowBox.height/2)<0.5, 'start text and arrow share a center line');
  const buttonEdges = await page.locator('.setup-actions button:visible').evaluateAll(buttons => buttons.map(button => {
    const style = getComputedStyle(button);
    return [style.borderWidth, style.boxShadow];
  }));
  assert.deepEqual(buttonEdges[0], buttonEdges[1], 'both setup actions have the same visible edge and shadow');
  assert(await page.locator('.difficulty-option[data-difficulty="easy"] small').isVisible());
  assert.match(await page.locator('#challengeDetail').textContent(),/小轿车 · 倒车入库 · 100 秒/);
  assert.match(await page.locator('#challengeDetail').textContent(),/宽车位 · 无邻车 · 最高 60 分/);
  const beforeRules=await page.evaluate(()=>{const g=window.__rankQA.game;return JSON.stringify({state:g.state,elapsed:g.elapsed,vehicle:g.vehicle,mode:g.mode,difficulty:g.difficulty,seed:g.map.seed});});
  const setupScroll=await page.locator('.setup-body').evaluate(body=>body.scrollTop);
  await page.locator('#challengeRulesButton').click();await page.locator('#challengeRulesOverlay.is-visible').waitFor();
  const dialog=page.getByRole('dialog',{name:'玩法与计分'});
  assert(await page.locator('#startOverlay.is-visible').evaluate(el=>el.inert && el.getAttribute('aria-hidden')==='true'));
  assert.deepEqual(await dialog.locator('h3').allTextContents(),['停车要求','扣分规则','上榜规则']);
  assert.match(await page.locator('#challengeRulesContext').innerText(),/小轿车 · 倒车入库 · 简单 · 限时 100 秒/);
  assert.equal(await page.locator('#rulesImpactPenalty').innerText(),'1');
  assert.equal(await page.locator('#challengeRulesAngle').innerText(),'小于 16°');
  assert.equal(await page.locator('#challengeRulesHold').innerText(),'0.45 秒');
  assert.match(await dialog.locator('.rules-modal-highlight').innerText(),/每种车型六项挑战各取最高分.*综合榜成绩/);
  await page.waitForFunction(()=>document.activeElement.id==='closeChallengeRules');
  await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'challengeRulesReturn');
  await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'closeChallengeRules');
  const rulesCard=dialog.locator('.rules-modal-card');
  const modal=await rulesCard.boundingBox();assert(modal.y>=0 && modal.x>0 && modal.x+modal.width<width,'rules modal stays inside viewport');
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#challengeRulesOverlay')).opacity==='1');
  await page.screenshot({path:`${root}/dist/qa/challenge-rules-modal-${width}.png`});
  const safeStyle=await page.addStyleTag({content:'#game { --game-top-inset: 88px; --game-safe-bottom: 34px; }'});
  const safeModal=await rulesCard.boundingBox();assert(safeModal.y>=88&&safeModal.y+safeModal.height<=height-34,'rules modal avoids container safe areas');
  if(width===320) {
   const content=page.locator('#challengeRulesContent');
   assert(await content.evaluate(el=>el.scrollHeight>el.clientHeight));
   const body=await content.boundingBox(), x=Math.round(body.x+body.width*.55), y=Math.round(body.y+body.height*.8);
   const done=await page.locator('#challengeRulesReturn').boundingBox();
   const touch=await context.newCDPSession(page);
   await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   for(let i=1;i<=8;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-16*i}]});
   await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await page.waitForFunction(()=>document.querySelector('#challengeRulesContent').scrollTop>0);
   assert.deepEqual(await page.locator('#challengeRulesReturn').boundingBox(),done,'confirmation stays fixed while the body scrolls');
  }
  await safeStyle.evaluate(el=>el.remove());
  await page.locator('#challengeRulesReturn').click();await page.locator('#startOverlay.is-visible').waitFor();
  await page.waitForFunction(()=>document.activeElement.id==='challengeRulesButton');
  const afterRules=await page.evaluate(()=>{const g=window.__rankQA.game;return JSON.stringify({state:g.state,elapsed:g.elapsed,vehicle:g.vehicle,mode:g.mode,difficulty:g.difficulty,seed:g.map.seed});});
  assert.equal(afterRules,beforeRules,'rules dialog preserves selected setup, scene and timer');
  assert.equal(await page.locator('.setup-body').evaluate(body=>body.scrollTop),setupScroll);
  const returnedButton=await page.locator('#startButton').boundingBox();assert(Math.abs(returnedButton.y-initialButton.y)<1,'return keeps start button in place');
  for(const exit of ['escape','backdrop']) {
   await page.locator('#challengeRulesButton').click();await dialog.waitFor();
   assert.equal(await page.locator('#challengeRulesContent').evaluate(el=>el.scrollTop),0);
   if(exit==='escape')await page.keyboard.press('Escape');else await page.mouse.click(7,height/2);
   await page.locator('#challengeRulesOverlay').waitFor({state:'hidden'});
   assert.equal(await page.evaluate(()=>document.activeElement.id),'challengeRulesButton');
  }
  await page.locator('#setupTitle').click();
  await page.screenshot({path:`${root}/dist/qa/challenge-setup-${width}.png`,fullPage:true});
  await page.locator('[data-vehicle="van"]').click();await page.locator('.difficulty-option[data-difficulty="hell"]').click();assert.equal(await page.locator('#startButtonLabel').innerText(),'开始挑战');
  await page.locator('.mode-option[data-mode="parallel"]').click();
  assert.match(await page.locator('#challengeDetail').textContent(),/小货车 · 侧方停车 · 24 秒/);
  await page.locator('#challengeRulesButton').click();await page.locator('#challengeRulesOverlay.is-visible').waitFor();
  await page.locator('#challengeRulesContext').waitFor({state:'visible'});
  assert.match(await page.locator('#challengeRulesContext').innerText(),/小货车 · 侧方停车 · 地狱 · 限时 24 秒/);
  assert(await page.locator('#challengeImpactDeduction').isHidden());
  assert(await page.locator('#challengeScrapeDeduction').isHidden());
  assert.match(await dialog.locator('.rules-deductions').innerText(),/最多扣 20 分/);
  assert.match(await page.locator('#challengeHardcoreRule').innerText(),/碰撞或剐蹭立即失败/);
  assert.equal(await page.locator('#challengeRulesAngle').innerText(),'小于 2°');
  assert.equal(await page.locator('#challengeRulesHold').innerText(),'1.5 秒');
  await page.locator('#closeChallengeRules').click();await page.locator('#startOverlay.is-visible').waitFor();
  await page.locator('#backToClub').click();await page.locator('[data-journey="campaign"]').click();await page.locator('#campaignPanel').waitFor({state:'visible'});assert(await page.locator('#openLeaderboard').isHidden());
  await page.locator('#backToClub').click();await page.locator('[data-journey="free"]').click();await page.locator('#freePanel').waitFor({state:'visible'});assert.equal(await page.locator('[data-vehicle="van"]').getAttribute('aria-checked'),'true');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('parking-game.challenge-setup.v1')||'{}').difficulty==='hell');
  await page.reload();await page.locator('[data-journey="free"]').click();
  await page.waitForFunction(()=>document.querySelector('[data-vehicle="van"]').getAttribute('aria-checked')==='true');
  assert.equal(await page.locator('.mode-option[data-mode="parallel"]').getAttribute('aria-checked'),'true');
  assert.equal(await page.locator('.difficulty-option[data-difficulty="hell"]').getAttribute('aria-checked'),'true');
  await page.locator('#startButton').click();await page.waitForFunction(()=>window.__rankQA.game.state==='playing');
  await page.evaluate(()=>{const q=window.__rankQA;q.game.state='success';q.game.elapsed=q.game.timeLimit*30/41;q.showResult(true);});
  await page.waitForFunction(()=>document.querySelector('#challengeRankStatus').textContent.includes('已提交'));
  assert.equal(await page.evaluate(()=>window.rankCalls.filter(c=>c[0]==='submit').length),2);
  assert.equal(await page.evaluate(()=>window.rankCalls.find(c=>c[0]==='submit'&&c[1]===4)[2]),85.37);
  assert.equal(await page.evaluate(()=>window.rankCalls.find(c=>c[0]==='submit')[1]),2);
  await page.locator('#challengeScore').waitFor({state:'visible'});
  assert.match(await page.locator('#challengeScore').innerText(),/85.37/);
  const rankDialog=page.getByRole('dialog',{name:'停车排行榜'});
  const rankRows=page.locator('#rankList .rank-row');
  const podium=page.locator('#rankPodium'), rankScroll=page.locator('#rankScroll');
  await page.locator('#resultLeaderboard').click();await rankDialog.waitFor();
  assert(await page.locator('#resultOverlay.is-visible').evaluate(el=>el.inert && el.getAttribute('aria-hidden')==='true'));
  await page.waitForFunction(()=>document.activeElement.id==='closeLeaderboard' && !document.querySelector('#rankRefresh').disabled);
  await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'rankRefresh');
  await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'closeLeaderboard');
  await assertRankFiltersAligned(page);
  assert.equal(await page.locator('[data-rank-vehicle="overall"]').getAttribute('aria-pressed'),'true');
  assert(await page.locator('#rankPeriods').isHidden());
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#leaderboardOverlay')).opacity==='1');
  await page.screenshot({path:`${root}/dist/qa/challenge-overall-${width}.png`});
  await page.locator('#rankDetailsToggle').click();
  await page.locator('#rankBreakdown').waitFor({state:'visible'});
  assert.match(await page.locator('#rankOverallRule').innerText(),/1440/);
  assert.equal(await page.locator('#rankBreakdown strong').count(),3);
  await page.locator('[data-rank-vehicle="van"]').click();
  await rankRows.last().waitFor();
  assert(await page.locator('#rankPeriods').isHidden());
  assert.match(await page.locator('#rankMine').innerText(),/#12/);assert.match(await page.locator('.rank-name').first().innerText(),/停车学员/);
  assert.deepEqual(await podium.locator('.rank-position').allTextContents(),['第 1 名','第 2 名','第 3 名']);
  assert.deepEqual(await podium.locator('li').evaluateAll(rows=>rows.map(row=>getComputedStyle(row).gridColumnStart)),['2','1','3']);
  assert.equal(await rankDialog.locator('#rankPodium img, #rankList img').count(),0,'profile text is escaped and no network avatar loaded');
  assert.equal(await rankRows.first().getAttribute('value'),'4');
  await page.screenshot({path:`${root}/dist/qa/challenge-leaderboard-${width}.png`});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  const rankSafeStyle=await page.addStyleTag({content:'#game { --game-top-inset: 88px; --game-safe-bottom: 34px; }'});
  const card=await page.locator('.leaderboard-card').boundingBox();
  assert(card.x>0&&card.x+card.width<width&&card.y>=88&&card.y+card.height<=height-34);
  assert(await rankScroll.evaluate(el=>el.scrollHeight>el.clientHeight&&el.clientHeight>=44));
  await rankSafeStyle.evaluate(el=>el.remove());
  const podiumBox=await podium.boundingBox();
  const scrollBox=await rankScroll.boundingBox(), x=Math.round(scrollBox.x+scrollBox.width/2), y=Math.round(scrollBox.y+scrollBox.height-8);
  const touch=await context.newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=8;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-12*i}]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForFunction(()=>document.querySelector('#rankScroll').scrollTop>0);
  assert.deepEqual(await podium.boundingBox(),podiumBox,'podium stays fixed while ranks scroll');
  await page.locator('#rankList [value="100"]').scrollIntoViewIfNeeded();
  assert.equal(await rankRows.count(),97);
  const beforePersonal=await page.evaluate(()=>window.rankCalls.length);
  await page.locator('[data-rank-view="personal"]').click();await page.locator('#rankPersonalPanel').waitFor({state:'visible'});
  await assertRankFiltersAligned(page);
  assert(await page.locator('#rankPeriods').isHidden()); assert.equal(await page.locator('.record-grid-row').count(),3);
  assert.match(await page.locator('#rankList').innerText(),/85.37/); assert.equal(await page.evaluate(()=>window.rankCalls.length),beforePersonal,'personal records require no cloud reads');
  assert(await podium.isHidden());
  await page.locator('[data-rank-view="public"]').click();await podium.waitFor();
  assert.equal(await rankScroll.evaluate(el=>el.scrollTop),0);
  await page.evaluate(()=>window.rankCount=2);
  await page.locator('[data-rank-vehicle="truck"]').click();await page.waitForFunction(()=>window.rankCalls.some(c=>c[0]==='list'&&c[1]===3&&c[2]==='all'));
  await podium.waitFor();assert.equal(await podium.locator('li').count(),2);assert.equal(await rankRows.count(),0);
  await page.evaluate(()=>window.rankError=2001);await page.locator('#rankRefresh').click();await page.waitForFunction(()=>document.querySelector('#rankStatus').textContent.includes('加载失败'));assert.equal(await page.locator('.rank-row').count(),0);
  assert(await podium.isHidden());
  await page.evaluate(()=>{window.rankError=0;window.rankCount=0;});await page.locator('#rankRefresh').click();
  await page.waitForFunction(()=>document.querySelector('#rankStatus').textContent.includes('还没有成绩'));
  assert(await podium.isHidden());assert.equal(await rankRows.count(),0);
  await page.evaluate(()=>window.rankCount=100);
  await page.locator('#closeLeaderboard').click();await rankDialog.waitFor({state:'hidden'});
  await page.locator('#leaderboardOverlay').waitFor({state:'hidden'});
  await page.waitForFunction(()=>document.activeElement.id==='resultLeaderboard');
  assert.equal(await page.evaluate(()=>window.rankCalls.filter(c=>c[0]==='submit').length),2);
  await page.locator('#changeDifficultyButton').click();await page.locator('#startRecord').waitFor({state:'visible'});
  const recordBox=await page.locator('#startRecord').boundingBox(),rankEntry=await page.locator('#openLeaderboard').boundingBox();
  assert(recordBox.x+recordBox.width<=rankEntry.x,'personal best appears to the left of leaderboard');
  assert(rankEntry.width>recordBox.width,'rank entry remains the larger action after a recorded score');
  assert(Math.abs(recordBox.y+recordBox.height/2-rankEntry.y-rankEntry.height/2)<1,'record and leaderboard share a row');
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#startOverlay')).opacity==='1');
  await page.screenshot({path:`${root}/dist/qa/challenge-record-position-${width}.png`});
  for(const exit of ['escape','backdrop']) {
   await page.locator('#openLeaderboard').click();await rankDialog.waitFor();
   if(exit==='escape')await page.keyboard.press('Escape');else await page.mouse.click(7,height/2);
   await rankDialog.waitFor({state:'hidden'});
   await page.waitForFunction(()=>document.activeElement.id==='openLeaderboard');
  }
  assert.deepEqual(errors,[]);await context.close();
  console.log(`PASS challenge browser ${width}x${height}: rules, setup, scoring, fixed podium and touch scroll to rank 100, personal records, short/empty/error boards, close and focus restoration`);
 }
 const offline=await browser.newPage({viewport:{width:390,height:844}});await offline.goto(base);assert(await offline.locator('#openLeaderboard').isHidden());await offline.locator('[data-journey="free"]').click();await offline.locator('#openLeaderboard').click();await offline.waitForFunction(()=>document.querySelector('#leaderboardTitle').textContent.includes('个人'));
 await offline.locator('#rankStatus').waitFor({state:'visible'});assert(await offline.locator('#rankPeriods').isHidden());assert.match(await offline.locator('#rankStatus').innerText(),/暂不支持/);await offline.screenshot({path:`${root}/dist/qa/challenge-offline-390.png`});
 // A returning driver can follow the home record through to the suggested configuration.
 await offline.addInitScript(() => {
   window.xhs = {launchOptions:{miniToolEnv:{buildVersion:9460000}},miniTool:{
     getStorage(o) { o.success({data:localStorage.getItem(o.key)}); },
     setStorage(o) { localStorage.setItem(o.key,o.data); o.success({errMsg:'setStorage:ok'}); }
   }};
 });
 await offline.evaluate(() => {
   localStorage.setItem('parking-game.intro.v1','1');
   localStorage.setItem('parking-game.free.v2', JSON.stringify({
     'van:reverse:easy': {bestScore:54.25,bestTime:38.8,bestStars:2,plays:2,clears:1}
   }));
 });
 await offline.route('**/app.js?*', route => route.fulfill({contentType:'text/javascript',
   body:fs.readFileSync(root+'/src/app.js','utf8').replace('  progress = cleanProgress(progress);',
     '  window.__rankQA={game,showResult};\n  progress = cleanProgress(progress);')}));
 await offline.reload();
 await offline.waitForFunction(()=>document.querySelector('#homeBestScore').textContent==='54.25 分');
 assert.equal(await offline.locator('#homeBestScore').innerText(), '54.25 分');
 await offline.screenshot({animations:'disabled',path:root+'/dist/qa/scoreboard-home.png'});
 await offline.locator('#clubRanks').click();
 await offline.getByRole('dialog',{name:'个人挑战纪录'}).waitFor();
 assert.match(await offline.locator('#rankMine').innerText(), /54.25 分/);
 assert.match(await offline.locator('#rankGoalCourse').innerText(), /小货车 · 侧方停车 · 简单/);
 await offline.screenshot({animations:'disabled',path:root+'/dist/qa/scoreboard-personal.png'});
 await offline.locator('#playRankGoal').click();
 await offline.locator('#freePanel').waitFor();
 assert.equal(await offline.locator('[data-vehicle="van"]').getAttribute('aria-checked'),'true');
 assert.equal(await offline.locator('.mode-option[data-mode="parallel"]').getAttribute('aria-checked'),'true');
 await offline.locator('.mode-option[data-mode="reverse"]').click();
 await offline.locator('#startButton').click();
 await offline.evaluate(() => {
   const {game,showResult}=window.__rankQA;
   game.state='success'; game.elapsed=13.5; showResult(true);
 });
 assert.equal(await offline.locator('#challengeScore').innerText(), '58.00 分');
 assert.match(await offline.locator('#scoreComparison').innerText(), /刷新个人纪录.*3.75 分/);
 await offline.screenshot({animations:'disabled',path:root+'/dist/qa/scoreboard-result.png'});
 await offline.reload();
 await offline.waitForFunction(()=>document.querySelector('#homeBestScore').textContent==='58.00 分');
 assert.equal(await offline.locator('#homeBestScore').innerText(), '58.00 分');
 console.log('PASS unsupported rankings: offline session and returning driver with container storage');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
