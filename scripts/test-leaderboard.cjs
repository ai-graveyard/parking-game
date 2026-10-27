const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
const tick = async () => { for (let i = 0; i < 30; i++) await Promise.resolve(); };
const validRun = (extra = {}) => ({ levelId: null, vehicle: 'car', mode: 'reverse', difficulty: 'hell', success: true, netTime: 15, timeLimit: 30, hits: 0, scrapes: 0, bonusTime: 0, score: 90, rank: {state: 'idle'}, ...extra });
function fixture(extra = {}, options = {}) {
  const calls = [];
  const api = {
    submitScore: o => { calls.push(['submit', o.board, o.score]); o.success({score: o.score}); },
    getRankList: o => { calls.push(['list', o.board, o.period]); o.success({data: [{rank: 1, score: 95.25, nickname: null, avatar: null}]}); },
    getMyRank: o => { calls.push(['mine', o.board, o.period]); o.success({status: 'EXACT', rank: 10, score: 90}); },
    ...extra,
  };
  const t = harness({}, '', 'https:', null, {...options, xhs: {miniTool: api}});
  return {...t, calls, api};
}
(async () => {
  const t = fixture();
  for (const [difficulty, max] of [['easy',60],['hard',80],['hell',100]]) {
    const run = validRun({difficulty, netTime: 0});
    assert.equal(t.challengeScore(run), max);
    assert.equal(t.challengeScore({...run, netTime: 15}), max - 10);
    assert.equal(t.challengeScore({...run, netTime: 15, hits: 2, scrapes: 3}), max - 26);
    assert.equal(t.challengeScore({...run, netTime: 1000}), max - 20);
    assert.equal(t.challengeScore({...run, hits: 100}), 0);
  }
  for (const extra of [{success:false},{levelId:1},{netTime:NaN},{netTime:-1},{timeLimit:0},{timeLimit:Infinity},{difficulty:'invalid'},{hits:NaN},{scrapes:NaN}]) assert.equal(t.challengeScore(validRun(extra)), null);
  assert.equal(t.challengeScore(validRun({netTime: 1, timeLimit: 30})), 99.33, 'absolute decimal score, no scaling');
  console.log('PASS score: difficulty caps, elapsed ratio, collisions/scrapes, 0–100 bounds, decimals and invalid/failed/campaign exclusion');

  for (const [vehicle,board] of [['car',1],['van',2],['truck',3]]) {
    const run = validRun({vehicle});
    await t.submitChallengeScore(run); await t.submitChallengeScore(run);
    assert.equal(run.rank.state, 'submitted');
    assert.equal(t.calls.filter(c=>c[0]==='submit' && c[1]===board).length, 1);
    assert.equal(t.calls.find(c=>c[0]==='submit' && c[1]===board)[2], 90);
  }
  for (const run of [validRun({success:false}), validRun({levelId:1}), validRun({bonusTime:30})]) await t.submitChallengeScore(run);
  assert.equal(t.calls.filter(c=>c[0]==='submit' && c[1]!==4).length, 3, 'only unassisted challenge clears submit');
  assert.equal(t.calls.filter(c=>c[0]==='submit' && c[1]===4).length, 3, 'each confirmed clear updates its overall score once');
  assert(t.calls.filter(c=>c[0]==='submit' && c[1]===4).every(c=>c[2]===270));
  const local = harness(); const localRun = validRun(); await local.submitChallengeScore(localRun); assert.equal(localRun.rank.state,'local');
  const promised = fixture({submitScore: o => Promise.resolve({score:o.score})}); const promisedRun = validRun(); await promised.submitChallengeScore(promisedRun); assert.equal(promisedRun.rank.state,'submitted');
  console.log('PASS submissions: three board mappings, original decimals, callbacks/Promises, once per run, no failure/campaign/rescue submissions and unsupported fallback');

  const combined = fixture({getMyRank:o=>o.success({status:'EXACT',rank:2,score:{1:98.76,2:85.12,3:73.45,4:257.33}[o.board]})});
  const combinedRun = validRun(); await combined.submitChallengeScore(combinedRun);
  assert.equal(combined.calls.find(c=>c[0]==='submit'&&c[1]===4)[2],257.33,'sum server historical bests, not current lower run or local rescue records');
  assert.equal(combinedRun.rank.overall,'submitted');
  combined.ranking.vehicle='overall'; combined.ranking.period='day'; await combined.loadLeaderboard();
  assert(combined.calls.some(c=>c[0]==='list'&&c[1]===4&&c[2]==='all'));
  assert(combined.elements.get('#rankPeriods').hidden);
  assert(!combined.elements.get('#rankBreakdown').hidden);
  assert.equal(combined.elements.get('#rankOverallRule').hidden,false);
  const partial=fixture({getMyRank:o=>o.success({status:'NO_SCORE'})});
  await partial.submitChallengeScore(validRun());
  assert.equal(partial.calls.find(c=>c[0]==='submit'&&c[1]===4)[2],90,'missing vehicles are zero; confirmed current best handles read lag');
  for (const bad of [{status:'EXACT',rank:1,score:101},{status:'EXACT',rank:1,score:-1},{status:'EXACT',rank:1,score:NaN}]) {
    const invalid=fixture({getMyRank:o=>o.success(bad)});const run=validRun();await invalid.submitChallengeScore(run);
    assert.equal(run.rank.state,'submitted');assert.equal(run.rank.overall,'failed');
    assert(!invalid.calls.some(c=>c[0]==='submit'&&c[1]===4));
  }
  const readFailure=fixture({getMyRank:o=>o.fail({errCode:2001})});const readRun=validRun();await readFailure.submitChallengeScore(readRun);
  assert.equal(readRun.rank.overall,'failed');assert(!readFailure.calls.some(c=>c[0]==='submit'&&c[1]===4),'read failure must never manufacture zero');
  let totalWrites=0;
  const totalUnknown=fixture({submitScore:o=>{if(o.board===4){totalWrites++;o.fail({errCode:2004});}else o.success({score:o.score});}});
  const totalRun=validRun();await totalUnknown.submitChallengeScore(totalRun);await totalUnknown.submitChallengeScore(totalRun);
  assert.equal(totalRun.rank.state,'submitted');assert.equal(totalRun.rank.overall,'unknown');assert.equal(totalWrites,1);
  totalUnknown.ranking.vehicle='overall';await totalUnknown.loadLeaderboard();assert.equal(totalRun.rank.overall,'unknown');
  totalUnknown.api.getMyRank=o=>o.success({status:'EXACT',rank:2,score:o.board===4?270:90});
  await totalUnknown.loadLeaderboard();assert.equal(totalRun.rank.overall,'confirmed');assert.equal(totalWrites,1,'reconcile without repeating an unknown write');
  const totalDenied=fixture({getRankList:o=>o.board===4?o.fail({errCode:1005}):o.success({data:[]})});
  totalDenied.ranking.vehicle='overall';await totalDenied.loadLeaderboard();assert(!totalDenied.ranking.denied);
  assert.match(totalDenied.elements.get('#rankStatus').textContent,/综合榜暂未开放/);
  totalDenied.ranking.vehicle='car';await totalDenied.loadLeaderboard();assert.match(totalDenied.elements.get('#rankStatus').textContent,/还没有成绩/);
  console.log('PASS overall: decimal sum, historical server bests, absent scores, read lag, invalid/failed reads, unknown write deduplication and independent availability');

  for (const period of ['all','month','week','day']) {
    t.ranking.period = period; t.ranking.vehicle = 'van'; await t.loadLeaderboard();
    assert.equal(t.ranking.rows.length,1); assert.match(t.elements.get('#rankMine').textContent,/#10/);
    assert(t.calls.some(c=>c[0]==='list'&&c[1]===2&&c[2]===period));
  }
  assert.match(t.renderMyRank({status:'OVER_LIMIT',rank:null,score:55}), /10000\+/);
  assert.match(t.renderMyRank({status:'NO_SCORE',rank:null,score:null}), /尚未上榜/);
  for (const mine of [{status:'BAD'},{status:'EXACT',rank:null,score:10},{status:'EXACT',rank:0,score:10},{status:'EXACT',rank:10001,score:10},{status:'OVER_LIMIT',score:NaN}]) assert.throws(()=>t.renderMyRank(mine));
  const empty = fixture({getRankList:o=>o.success({data:[]}),getMyRank:o=>o.success({status:'NO_SCORE'})});
  await empty.loadLeaderboard(); assert.match(empty.elements.get('#rankStatus').textContent,/还没有成绩/);
  for (const response of [{}, {data:null}, {data:[{rank:1,score:'90'}]}]) {
    const broken = fixture({getRankList:o=>o.success(response)}); await broken.loadLeaderboard(); assert.match(broken.elements.get('#rankStatus').textContent,/加载失败/);
  }
  console.log('PASS reads: every period/board, nullable profile, exact/over-limit/no-score states, actual empty list and malformed response failure');

  let retries=0; const delays=[];
  const ready = fixture({getRankList:o=>{retries++; if(retries<3)o.fail({errCode:2002});else o.success({data:[]});}}, {setTimeout:(fn,ms)=>{if(ms<6000){delays.push(ms);return setTimeout(fn,0);}return setTimeout(fn,ms);}});
  await ready.loadLeaderboard(); assert.equal(retries,3); assert.deepEqual(delays,[500,1000]); assert.match(ready.elements.get('#rankStatus').textContent,/还没有成绩/);
  let neverReadyCalls=0;
  const neverReady = fixture({getRankList:o=>{neverReadyCalls++;o.fail({errCode:2002});}}, {setTimeout:(fn,ms)=>setTimeout(fn,ms<6000?0:ms)});
  await neverReady.loadLeaderboard(); assert.equal(neverReadyCalls,5); assert.match(neverReady.elements.get('#rankStatus').textContent,/仍在生成/); assert(!neverReady.elements.get('#rankRefresh').disabled);
  const failed = fixture({getRankList:o=>o.fail({errCode:2001})}); await failed.loadLeaderboard(); assert.match(failed.elements.get('#rankStatus').textContent,/加载失败/); assert.doesNotMatch(failed.elements.get('#rankStatus').textContent,/还没有成绩/);
  const forbidden = fixture({getRankList:o=>o.fail({errCode:1005})}); await forbidden.loadLeaderboard(); assert(forbidden.ranking.denied); assert(forbidden.elements.get('#rankPeriods').hidden); assert.match(forbidden.elements.get('#leaderboardTitle').textContent,/个人/);
  console.log('PASS failures: bounded 2002 backoff, not-ready/error distinct from empty, refresh re-enabled, unauthorized local downgrade');

  const held=[];
  const race=fixture({getRankList:o=>held.push(o)});
  race.ranking.vehicle='car'; const old=race.loadLeaderboard();
  race.ranking.vehicle='truck'; race.ranking.period='day'; const current=race.loadLeaderboard();
  held[1].success({data:[{rank:1,score:97,nickname:'当前榜'}]}); await current;
  held[0].success({data:[{rank:1,score:12,nickname:'过期榜'}]}); await old;
  assert.equal(race.ranking.rows[0].nickname,'当前榜');
  race.ranking.vehicle='car'; const closing=race.loadLeaderboard(); race.closeLeaderboard(); held[2].success({data:[]}); await closing; assert(!race.elements.get('#leaderboardOverlay').classList.contains('is-visible'));
  console.log('PASS lifecycle: stale reads cannot overwrite switched vehicle/period, close invalidates requests');

  let writes=0;
  const unknown=fixture({submitScore:o=>{writes++;o.fail({errCode:2004});}});
  const uncertain=validRun(); await unknown.submitChallengeScore(uncertain); await unknown.submitChallengeScore(uncertain);
  assert.equal(writes,1); assert.equal(uncertain.rank.state,'unknown');
  await unknown.loadLeaderboard(); assert.equal(writes,1); assert.equal(uncertain.rank.state,'confirmed');
  const notSeen=fixture({submitScore:o=>o.fail({errCode:2004}),getMyRank:o=>o.success({status:'NO_SCORE'})});
  const notSeenRun=validRun(); await notSeen.submitChallengeScore(notSeenRun); await notSeen.loadLeaderboard(); assert.equal(notSeenRun.rank.state,'unknown'); assert.match(notSeen.elements.get('#rankStatus').textContent,/仍待确认/);
  const late=fixture({submitScore:()=>{}},{setTimeout:(fn,ms)=>setTimeout(fn,ms===6000?0:ms)}); const lateRun=validRun(); await late.submitChallengeScore(lateRun); assert.equal(lateRun.rank.state,'unknown');
  console.log('PASS unknown writes: 2004/timeout pending, no re-submit, reconciliation queries and confirmed/unconfirmed outcomes');

  const records=fixture(); records.game.journey='free'; Object.assign(records.game,{vehicle:'car',mode:'reverse',difficulty:'hell'}); records.resetGame(true); records.game.elapsed=10; records.game.state='success'; records.showResult(true); await tick();
  const saved=records.recordFor('reverse','hell'); assert.equal(saved.bestScore,88.89); assert.match(records.shareSummaryText(),/88.89 分/);
  const oldScore=saved.bestScore; records.resetGame(true); records.game.elapsed=20; records.game.hits=2; records.game.state='success'; records.showResult(true); await tick(); assert.equal(records.recordFor('reverse','hell').bestScore,oldScore);
  const restored=harness(records.data); restored.game.journey='free'; Object.assign(restored.game,{vehicle:'car',mode:'reverse',difficulty:'hell'}); assert.equal(restored.recordFor('reverse','hell').bestScore,oldScore);
  console.log('PASS integration: result score, local best kept across lower run/reload, share text contains score');
})().catch(error=>{console.error(error);process.exitCode=1;});
