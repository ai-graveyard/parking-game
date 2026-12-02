const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
const validRun = (extra = {}) => Object.assign({levelId:null,vehicle:'car',mode:'reverse',difficulty:'hell',success:true,netTime:15,timeLimit:30,hits:0,scrapes:0,bonusTime:0,score:90,rank:{state:'idle'}},extra);

for (const levelId of [null, 4]) {
 const t = harness();
 const recommended = () => {
  t.syncSetupUi();
  return !t.elements.get('#homeNextChallenge').hidden;
 };
 assert(!recommended(), 'fresh lobby emphasizes the campaign');
 t.commitRun(validRun({levelId, success:false, score:null}));
 assert(!recommended(), 'an unsuccessful attempt does not enable the suggestion');
 t.commitRun(validRun({levelId, stars:2}));
 assert(recommended(), 'a clear in either journey enables challenge suggestions');
}
const oldScore = harness({'parking-game.free.v2': JSON.stringify({
 'car:reverse:easy': {bestTime:23, plays:1, clears:1, bestStars:2}
})});
oldScore.syncSetupUi();
assert(!oldScore.elements.get('#homeNextChallenge').hidden, 'legacy timed finish also qualifies');
function fixture(initial = [], overrides = {}) {
  const items = initial.map((content,i)=>({id:String(i),collection:'challenge_bests_v2',content})); const calls=[]; const boards={};
  const api={
    queryCloudStorage:o=>{
      calls.push(['query',o.cursor]);
      const start=Number(o.cursor||0), end=start+2;
      o.success({items:items.slice(start,end),...(end<items.length?{nextCursor:String(end)}:{})});
    },
    addCloudStorage:o=>{calls.push(['add',o.items[0].content]);items.push({id:String(items.length),collection:o.collection,content:o.items[0].content});o.success({data:[{id:String(items.length-1),status:'SUCCESS'}]});},
    submitScore:o=>{calls.push(['submit',o.board,o.score]);boards[o.board]=Math.max(boards[o.board]||0,o.score);o.success({score:boards[o.board]});},
    getRankList:o=>{calls.push(['list',o.board,o.period]);o.success({data:[]});},
    getMyRank:o=>o.success(Object.prototype.hasOwnProperty.call(boards,o.board)?{status:'EXACT',rank:1,score:boards[o.board]}:{status:'NO_SCORE'}),
    ...overrides
  };
  const t=harness({},'', 'https:',null,{xhs:{launchOptions:{miniToolEnv:{buildVersion:9510000}},miniTool:api}}); return {...t,api,items,calls,boards};
}
(async()=>{
 const t=fixture();
 assert.match(t.renderMyRank({status:'EXACT',rank:500,score:0}), /#500/);
 assert.throws(()=>t.renderMyRank({status:'EXACT',rank:501,score:0}));
 assert.match(t.renderMyRank({status:'OVER_LIMIT',rank:null,score:null}), /500 名以外$/);
 assert.match(t.renderMyRank({status:'NOT_PARTICIPATING',rank:null,score:null}), /尚未参与/);
 for(const [difficulty,max] of [['easy',60],['hard',80],['hell',100]]) {
  assert.equal(t.challengeScore(validRun({difficulty,netTime:0})),max);
  assert.equal(t.challengeScore(validRun({difficulty,netTime:15,hits:2,scrapes:3})),max-26);
 }
 assert.equal(t.challengeScore(validRun({success:false})),null);
 const rounds=[
  ['car','reverse','easy',50.12],['car','reverse','hard',70.25],['car','reverse','hell',90.33],
  ['car','parallel','easy',55.42],['car','parallel','hard',75.11],['car','parallel','hell',95.66],
  ['van','reverse','easy',40.10],['truck','parallel','hard',60.15]
 ];
 for(const [vehicle,mode,difficulty,score] of rounds) {const run=validRun({vehicle,mode,difficulty,score});await t.submitChallengeScore(run);assert.equal(run.rank.state,'submitted');}
 assert.equal(t.boards[1],436.89);assert.equal(t.boards[2],40.1);assert.equal(t.boards[3],60.15);assert.equal(t.boards[4],537.14);
 assert(t.calls.some(c=>c[0]==='query'&&c[1]==='2'),'reads all cloud pages');
 const before=t.items.length;await t.submitChallengeScore(validRun({difficulty:'easy',score:20}));assert.equal(t.items.length,before,'lower score does not create another record');assert.equal(t.boards[1],436.89);
 const improved=validRun({difficulty:'easy',score:56});await t.submitChallengeScore(improved);assert.equal(t.boards[1],442.77);assert.equal(t.boards[4],543.02);
 for(const r of [validRun({success:false}),validRun({levelId:1}),validRun({bonusTime:30})]) await t.submitChallengeScore(r);
 assert.equal(t.items.length,before+1,'excluded results do not enter cloud');
 const restored=fixture(t.items.map(i=>i.content));const another=validRun({vehicle:'van',mode:'parallel',difficulty:'hell',score:98});await restored.submitChallengeScore(another);assert.equal(restored.boards[4],641.02,'cloud records restore across devices');
 const bad=fixture([],{queryCloudStorage:o=>o.fail({errCode:2001})});const badRun=validRun();await bad.submitChallengeScore(badRun);assert.equal(badRun.rank.state,'failed');assert(!bad.calls.some(c=>c[0]==='submit'),'failed cloud read never becomes zero');
 let adds=0;const unknown=fixture([],{addCloudStorage:o=>{adds++;o.fail({errCode:2004});}});const unknownRun=validRun();await unknown.submitChallengeScore(unknownRun);await unknown.submitChallengeScore(unknownRun);assert.equal(adds,1);assert.equal(unknownRun.rank.state,'unknown');assert(!unknown.calls.some(c=>c[0]==='submit'));
 const partial=fixture([],{addCloudStorage:o=>o.success({data:[{status:'FAILED'}]})});const partialRun=validRun();await partial.submitChallengeScore(partialRun);assert.equal(partialRun.rank.state,'failed');
 const malformed=fixture([{vehicle:'car',mode:'reverse',difficulty:'easy',score:61}]);const malformedRun=validRun();await malformed.submitChallengeScore(malformedRun);assert.equal(malformedRun.rank.state,'failed');assert(!malformed.calls.some(c=>c[0]==='submit'));
 const cursor=fixture([],{queryCloudStorage:o=>o.success({items:[],hasMore:true,nextCursor:'same'})});const cursorRun=validRun();await cursor.submitChallengeScore(cursorRun);assert.equal(cursorRun.rank.state,'failed');assert(!cursor.calls.some(c=>c[0]==='submit'),'invalid pagination never produces partial totals');
 const unconfirmed=fixture([],{addCloudStorage:o=>o.success({data:[{status:'SUCCESS'}]})});const unconfirmedRun=validRun();await unconfirmed.submitChallengeScore(unconfirmedRun);assert.equal(unconfirmedRun.rank.state,'unknown');
 const serial=fixture();const first=validRun({difficulty:'easy',score:55}),second=validRun({difficulty:'hard',score:75});await Promise.all([serial.submitChallengeScore(first),serial.submitChallengeScore(second)]);assert.equal(serial.boards[1],130);assert.equal(serial.boards[4],130,'simultaneous same-device finishes serialize');
 let reads=0;const lag=fixture([],{queryCloudStorage:o=>{reads++;o.success({items:reads===1?[{content:{vehicle:'van',mode:'reverse',difficulty:'easy',score:55}}]:[],hasMore:false});}});await lag.submitChallengeScore(validRun());assert.equal(lag.boards[2],55);assert.equal(lag.boards[4],145,'post-write read lag does not erase previously observed scores');
 const noCloud=fixture();delete noCloud.api.addCloudStorage;const local=validRun();await noCloud.submitChallengeScore(local);assert.equal(local.rank.state,'local');
 t.ranking.vehicle='car';t.ranking.period='day';await t.loadLeaderboard();assert(t.elements.get('#rankPeriods').hidden);assert(t.calls.some(c=>c[0]==='list'&&c[1]===1&&c[2]==='all'));assert.match(t.elements.get('#rankRule').textContent,/480/);
 t.ranking.vehicle='overall';await t.loadLeaderboard();assert.match(t.elements.get('#rankRule').textContent,/1440/);
 const readCount=t.calls.filter(c=>c[0]==='list').length;await t.loadLeaderboard();assert.equal(t.calls.filter(c=>c[0]==='list').length,readCount,'reopening reuses fresh public ranks');
 const limited=fixture([],{getMyRank:o=>o.success(o.board===2?{status:'OVER_LIMIT',rank:null,score:null}:{status:'EXACT',rank:1,score:20})});
 limited.ranking.vehicle='overall';await limited.loadLeaderboard();assert(!limited.elements.get('#rankBreakdown').hidden);assert.doesNotMatch(limited.elements.get('#rankStatus').textContent,/三车合计/,'withheld scores never become zero in totals');
 const brokenBoard=fixture([],{getRankList:o=>o.fail({errCode:2001})});await brokenBoard.loadLeaderboard();assert.match(brokenBoard.elements.get('#rankStatus').textContent,/加载失败/);assert(!brokenBoard.elements.get('#rankRefresh').disabled);
 const denied=fixture([],{getRankList:o=>o.fail({errCode:1005})});await denied.loadLeaderboard();assert(denied.ranking.denied);assert.match(denied.elements.get('#leaderboardTitle').textContent,/个人/);
 const deniedOverall=fixture([],{getMyRank:o=>o.fail({errCode:1005})});deniedOverall.ranking.vehicle='overall';await deniedOverall.loadLeaderboard();assert(deniedOverall.ranking.denied);assert.equal(deniedOverall.ranking.vehicle,'car');assert(deniedOverall.elements.get('#rankViews').hidden);
 const pending=[];const switched=fixture([],{getRankList:o=>pending.push(o)});switched.ranking.vehicle='car';const old=switched.loadLeaderboard();switched.ranking.vehicle='truck';const current=switched.loadLeaderboard();pending[1].success({data:[{rank:1,score:320,nickname:'当前'}]});await current;pending[0].success({data:[{rank:1,score:20,nickname:'旧数据'}]});await old;assert.equal(switched.ranking.rows[0].nickname,'当前');
 console.log('PASS leaderboard: six bests, replacement, decimal totals, three vehicles, cloud pagination and cross-device restore, excluded rounds, read/write failures and total-only display');
})().catch(e=>{console.error(e);process.exitCode=1;});
