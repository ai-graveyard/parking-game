const assert=require('node:assert/strict');
const harness=require('./game-harness.cjs');
function setup(vehicle='car',mode='reverse',difficulty='hell') {
 const t=harness();t.markIntroSeen();Object.assign(t.game,{journey:'free',vehicle,mode,difficulty});t.resetGame(true);return t;
}
for(const [vehicle,time] of [['car',18],['van',24],['truck',32]])for(const mode of ['reverse','parallel']) {
 const t=setup(vehicle,mode);assert.equal(t.game.timeLimit,time);
 t.syncSetupUi();assert(!t.elements.get('#challengeHardcoreRule').hidden);
 assert(t.elements.get('#challengeImpactDeduction').hidden && t.elements.get('#challengeScrapeDeduction').hidden);
 assert.equal(t.elements.get('#challengeRulesAngle').textContent,'小于 2°');
 assert.equal(t.elements.get('#challengeRulesHold').textContent,'1.5 秒');
 t.game.elapsed=time*.7;t.game.timeLeft=time*.3;t.update(0,0);
 assert.equal(t.game.parkingHelp.timeLeft,0,'hell never gets a late route hint');
 for(const direction of [-1,1]) {
  t.resetGame(true);const l=t.game.layout,s=l.scale;
  l.bounds={left:-1e4,right:1e4,top:-1e4,bottom:1e4};l.parkedCars=[];
  l.obstacles=[{x:direction*(l.carLength*.48+5*s+.03*s),y:0,w:10*s,h:400*s,angle:0}];
  Object.assign(t.game.car,{x:0,y:0,angle:0,speed:direction*5*s});
  assert(t.carFits(0,0,0),'starts physically clear of wall');
  t.updatePlaying(1/60);
  assert.equal(t.game.state,'assessment','even a low-speed wall contact fails immediately');
  assert.equal(t.game.failureFx.reason,'contact');assert.equal(t.game.hits,1);
  assert(!t.canRescue());
 }
 t.resetGame(true);t.registerScrape(5*t.game.layout.scale);
 assert.equal(t.game.state,'assessment','one scrape also fails immediately');assert.equal(t.game.scrapes,1);
 for(let i=0;i<420;i++)t.update(1/60,i*1000/60);
 assert.equal(t.game.state,'failed');assert.equal(t.game.lastRun.success,false);
 assert.equal(t.game.lastRun.failureReason,'contact');assert.match(t.elements.get('#resultCopy').textContent,/剐蹭即失败/);
 t.resetGame(true);assert.equal(t.game.failureFx,null,'retry clears previous failure');assert.equal(t.game.hits,0);
 t.game.penaltyGrace=1;t.registerImpact(5*t.game.layout.scale);
 assert.equal(t.game.state,'assessment','ordinary penalty grace cannot bypass the formal zero-contact rule');
 t.resetGame(true);
 t.game.elapsed=t.game.timeLimit;t.updatePlaying(1/60);
 assert.equal(t.game.state,'assessment');assert.equal(t.game.failureFx.reason,'timeout');
}
// The native share API is available; hell still must not consume the daily rescue.
(async()=>{
 const data={},api={postNote(){},getStorage:o=>o.success({data:data[o.key]||null}),setStorage:o=>{data[o.key]=o.data;o.success({errMsg:'setStorage:ok'});}};
 const t=harness({},'', 'https:',null,{xhs:{launchOptions:{miniToolEnv:{buildVersion:9510000}},miniTool:api}});
 await t.initializeStorage();t.markIntroSeen();t.game.journey='free';t.game.difficulty='hard';t.resetGame(true);
 assert(!t.canRescue(),'ordinary challenge cannot use the daily rescue');
 t.game.difficulty='hell';t.resetGame(true);assert(!t.canRescue());
 t.game.elapsed=t.game.timeLimit;t.updatePlaying(1/60);assert.equal(t.game.state,'assessment');assert.equal(t.dailyGrowth().used,false);
 t.game.journey='campaign';t.applyLevel(1);t.resetGame(true);assert(t.canRescue(),'challenge failure leaves the daily rescue for courses');
 console.log('PASS hell: six setups, short limits, low-speed impact/scrape immediate failure, accurate result, retry reset, no route hints/rescue, ordinary rescue preserved');
})().catch(e=>{console.error(e);process.exitCode=1;});
