const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
const noop = () => {};
const paint = new Proxy({ measureText: text => ({width:String(text).length*12}), createPattern: () => ({}), createLinearGradient: () => ({addColorStop:noop}) }, {get:(obj,key)=>key in obj ? obj[key] : noop});
const day = Date.parse('2026-10-25T04:00:00Z');
const key = 'parking-game.growth.v1';
function fixture({status=0, initial={}, version=9510000, storageError=false}={}) {
 const native = {...initial}; const calls=[]; let pendingNote;
 const api = {
  getStorage: o=>{if(storageError)o.fail(new Error('storage'));else o.success({data:native[o.key]||null});},
  setStorage: o=>{if(storageError)o.fail(new Error('storage'));else {native[o.key]=o.data;o.success({errMsg:'setStorage:ok'});}},
  getFollowStatus: o=>{calls.push('getFollowStatus');o.success({follow_status:status});},
  followAuthor: o=>{calls.push('followAuthor');o.success({follow_status:1});},
  postNote: o=>{calls.push('postNote');pendingNote=o;},
  writeTempFile: o=>o.success({filePath:'local-test-image.png'}),
 };
 const t=harness({},'', 'https:',paint,{now:day,xhs:{launchOptions:{miniToolEnv:{buildVersion:version}},miniTool:api}});
 t.dismissSkinGift();
 return {...t,native,calls,api, get note(){return pendingNote;}};
}
function start(t,id=1) {t.markIntroSeen();t.game.journey='campaign';t.applyLevel(id);t.resetGame(true);}
function timeout(t) {t.game.elapsed=t.game.timeLimit;t.updatePlaying(1/60);}
async function ticks() {for(let i=0;i<12;i++)await Promise.resolve();}
(async()=>{
 for(const config of [{},{status:1},{status:2},{version:9500000},{storageError:true}]) {
  const player=fixture(config);
  for(let id=1;id<=12;id++)assert(player.canPlayLevel(id),'all courses open while initializing');
  await player.initializeStorage();
  for(let id=1;id<=12;id++)assert(player.canPlayLevel(id),'all courses open regardless of follow status');
  assert.equal(player.nextPlayableLevel(3).id,4,'chapter transition does not skip a course');
  assert.equal(player.nextPlayableLevel(12).id,1,'after the last course, return to a missed course');
  player.applyLevel(12);player.resetGame(false);await player.startGame();assert.equal(player.game.state,'playing');
  assert(!player.calls.includes('followAuthor')&&!player.calls.includes('getFollowStatus'),'selecting a course requires no follow check');
 }
 console.log('PASS course access: all 12 courses, chapter transitions, no follow request, old clients, query/storage failure');

 const t=fixture();await t.initializeStorage();start(t);t.input.gas=true;timeout(t);const pose={x:t.game.car.x,y:t.game.car.y,angle:t.game.car.angle};
 assert.equal(t.game.state,'rescue');assert.equal(t.game.car.destroyed,false);assert(!t.input.gas);assert.equal(t.dailyGrowth().offered,true);
 const frozen=t.game.elapsed;for(let i=0;i<300;i++)t.update(1/60,0);assert.equal(t.game.elapsed,frozen,'offer freezes time');
 assert.equal(t.dailyGrowth().used,false);
 t.useRescue();t.useRescue();
 assert.equal(t.game.state,'resuming');assert.equal(t.game.timeLeft,30);assert(t.dailyGrowth().used);assert.equal(t.game.rescueUsed,true);
 assert.deepEqual(t.calls,[],'taking or double-clicking rescue does not call any interaction API');
 t.sandbox.document.hidden=true;for(let i=0;i<120;i++)t.update(1/60,0);assert.equal(t.game.resumeCountdown,3,'background freezes preparation');t.sandbox.document.hidden=false;
 for(let i=0;i<181;i++)t.update(1/60,0);assert.equal(t.game.state,'playing');assert(t.game.timeLeft>29.9);assert.deepEqual({x:t.game.car.x,y:t.game.car.y,angle:t.game.car.angle},pose);
 t.game.elapsed=t.game.rescueDeadline;t.updatePlaying(1/60);assert.equal(t.game.state,'assessment','second timeout has no rescue loop');
 await t.persistGrowth();
 const used=fixture({initial:t.native});await used.initializeStorage();start(used);timeout(used);assert.equal(used.game.state,'assessment','daily quota survives app reload');
 used.setClock(Date.parse('2026-10-25T15:59:59Z'));assert(used.dailyGrowth().used);used.setClock(Date.parse('2026-10-25T16:00:00Z'));assert(!used.dailyGrowth().used);start(used);timeout(used);assert.equal(used.game.state,'rescue','Beijing midnight refresh');
 console.log('PASS rescue: freeze, direct use, no interaction API, double click, 3-second/background pause, same pose, second timeout, reload and Beijing midnight');

 const result=fixture();await result.initializeStorage();start(result,6);
 result.game.stage='exit';result.game.layout.target=result.game.layout.exitTarget;result.game.hits=2;result.game.penalty=4;timeout(result);
 result.dispatch('#rescueDecline','click');assert.equal(result.game.state,'assessment');assert(!result.dailyGrowth().used);
 result.game.state='failed';result.showResult(false);assert.equal(result.getProgress()[6].plays,1);assert(!result.elements.get('#resultRescueButton').hidden);
 result.game.car.destroyed=true;result.game.layout.parkedCars.forEach(car=>{car.destroyed=true;});
 result.dispatch('#resultRescueButton','click');assert.equal(result.game.state,'rescue');assert(!result.game.car.destroyed);assert(result.game.layout.parkedCars.every(car=>!car.destroyed));assert.equal(result.game.stage,'exit');assert.equal(result.game.layout.target,result.game.layout.exitTarget);
 result.useRescue();assert.equal(result.note,undefined);
 result.game.elapsed+=6;result.game.state='success';result.showResult(true);
 assert(result.game.lastRun.netTime>result.game.timeLimit,'actual time is never clamped');assert.equal(result.game.lastRun.bonusTime,30);assert.equal(result.game.lastRun.hits,2);assert.equal(result.getProgress()[6].plays,1,'rescue does not count one attempt twice');assert.equal(result.getProgress()[6].clears,1);assert.equal(result.game.lastRun.stars,1);assert.match(result.shareSummaryText(),/使用续时/);assert.equal(result.game.lastRun.beat,0,'no fabricated ranking');
 const beforeResize={...result.game.rescueSnapshot};
 result.setSize(320,568);result.game.layout=result.projectMap(result.game.map);result.restoreRescueScene();
 assert(Math.abs((result.game.car.x-result.game.layout.ox)/result.game.layout.scale-beforeResize.u)<.01,'rescue pose survives viewport change');
 assert(Math.abs((result.game.car.y-result.game.layout.oy)/result.game.layout.scale-beforeResize.v)<.01,'rescue y survives viewport change');
 const bank=fixture();await bank.initializeStorage();start(bank);bank.game.elapsed=30;bank.game.state='success';bank.showResult(true);
 const quotaBeforeShare=JSON.stringify(bank.dailyGrowth());const bankPublish=bank.postShareNote();await ticks();
 assert.equal(bank.note.pageType,'photo_publish');assert(!('tags' in bank.note),'only documented parameters');
 bank.note.success({errMsg:'postNote:ok'});await bankPublish;
 assert.equal(JSON.stringify(bank.dailyGrowth()),quotaBeforeShare,'publishing a course result leaves the daily quota unchanged');
 assert.doesNotMatch(bank.elements.get('#shareStatus').textContent,/续时/);
 start(bank);timeout(bank);assert.match(bank.elements.get('#rescueAction').textContent,/使用续时/);bank.useRescue();
 assert.equal(bank.calls.filter(x=>x==='postNote').length,1,'rescue never opens a second note');
 for (const used of [true,false]) {
  const old=fixture({initial:{[key]:JSON.stringify({day:'2026-10-25',used,offered:true,earned:true,unlocked:true})}});
  await old.initializeStorage();start(old);timeout(old);
  assert.equal(old.game.state,'assessment','legacy offered flag preserves the existing same-day flow');
  assert.equal(old.dailyGrowth().used,used);
  old.game.state='failed';old.showResult(false);
  assert.equal(old.elements.get('#resultRescueButton').hidden,used,'legacy consumed quota remains consumed, unused quota is available');
 }
 const declined=fixture();await declined.initializeStorage();start(declined);timeout(declined);declined.dispatch('#rescueDecline','click');start(declined);timeout(declined);assert.equal(declined.game.state,'assessment','declining suppresses later automatic offers that day');declined.game.state='failed';declined.showResult(false);assert(!declined.elements.get('#resultRescueButton').hidden,'manual rescue remains available');
 const failedStore=fixture({storageError:true});await failedStore.initializeStorage();start(failedStore);timeout(failedStore);assert.equal(failedStore.game.state,'rescue');
 const offline=harness({},'','https:',paint,{xhs:null});await offline.initializeStorage();start(offline);timeout(offline);assert.equal(offline.game.state,'rescue','rescue works offline without any SDK');offline.useRescue();assert.equal(offline.game.timeLeft,30);
 for(const vehicle of ['car','van','truck']) for(const difficulty of ['easy','hard','hell']) for(const mode of ['reverse','parallel']) {
  const challenge=fixture();await challenge.initializeStorage();challenge.markIntroSeen();Object.assign(challenge.game,{journey:'free',vehicle,difficulty,mode});challenge.resetGame(true);
  assert.equal(challenge.canRescue(),false);timeout(challenge);
  assert.equal(challenge.game.state,'assessment',`${vehicle} ${mode} ${difficulty} timeout skips rescue`);
  assert.equal(challenge.game.rescueSnapshot,null);assert.equal(challenge.dailyGrowth().used,false);
  challenge.game.state='failed';challenge.showResult(false);assert(challenge.elements.get('#resultRescueButton').hidden);
 }
 const challengeShare=fixture();await challengeShare.initializeStorage();challengeShare.markIntroSeen();Object.assign(challengeShare.game,{journey:'free',vehicle:'car',difficulty:'easy',mode:'reverse'});challengeShare.resetGame(true);
 challengeShare.game.state='success';challengeShare.showResult(true);const shared=challengeShare.postShareNote();await ticks();challengeShare.note.success({});await shared;
 assert.equal(challengeShare.dailyGrowth().used,false);assert.match(challengeShare.elements.get('#shareStatus').textContent,/已提交笔记发布/);assert.doesNotMatch(challengeShare.elements.get('#shareStatus').textContent,/续时/);
 start(challengeShare);timeout(challengeShare);assert.equal(challengeShare.game.state,'rescue','course rescue remains available after challenge share');
 for(const [vehicle,difficulty,expected] of [['car','easy',30],['car','hard',30],['car','hell',30],['van','hard',30],['truck','hard',30],['truck','hell',30]]) {bank.game.journey='free';Object.assign(bank.game,{vehicle,difficulty});bank.resetGame(true);assert.equal(bank.rescueSeconds(),expected);}
 console.log('PASS complete result loop: decline, intact scene restoration, exit stage/penalties, truthful time/stars/card, single play count, share independence and legacy daily quota, manual rescue, storage failure, unsupported SDK and vehicle/difficulty durations');
})().catch(err=>{console.error(err);process.exitCode=1;});
