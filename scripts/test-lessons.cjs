const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');

// Exercise the real HUD at different poses; advice must yield to parking errors
// and completion feedback rather than masking the reason a run cannot finish.
for (const size of [[320,568],[390,844],[430,932]]) {
  const t = harness(); t.markIntroSeen(); t.setSize(...size);
  const text = () => { t.update(0,0); return t.elements.get('#missionText').textContent; };
  function pose(along, across, angle, entered = false) {
    const target = t.game.layout.parkingTarget, scale = t.game.layout.scale;
    Object.assign(t.game.car, {
      x: target.cx + (target.fx * along + target.sx * across) * scale,
      y: target.cy + (target.fy * along + target.sy * across) * scale,
      angle: target.angle + angle, speed: 0,
    });
    t.game.reverseEntered = entered;
    t.game.lastParkingOverlap = entered;
  }
  t.applyLevel(2); t.resetGame(true);
  assert.match(text(), /^1\/3.*后退/);
  t.game.car.speed = -8 * t.game.layout.scale;
  assert.match(text(), /^1\/3/, 'driving keeps the actionable instruction');
  pose(110,55,.7); assert.match(text(), /^2\/3.*转向/);
  pose(100,0,0); assert.match(text(), /^3\/3.*回正/);
  pose(0,0,Math.PI,true); assert.match(text(), /方向反了/);
  pose(0,0,0,false); assert.match(text(), /驶出.*车尾倒入/);
  pose(0,0,.2,true); assert.equal(text(), '摆正车身');
  pose(0,0,0,true); assert.equal(text(), '停稳中…');
  t.pauseGame(); assert.equal(text(), '游戏已暂停');
  t.resetGame(true); assert.match(text(), /^1\/3/, 'retry starts from the first instruction');

  t.applyLevel(3); t.resetGame(true);
  assert.match(text(), /^1\/3.*前车侧面/);
  pose(70,40,0); assert.match(text(), /^2\/3.*车尾/);
  pose(20,35,.3,true); assert.match(text(), /^3\/3.*修正车头/);
  pose(0,0,Math.PI,true); assert.match(text(), /方向反了/);
  pose(0,0,0,true); assert.equal(text(), '停稳中…');
  t.applyLevel(4); t.resetGame(true); assert(!/^\d\/3/.test(text()), 'other lessons retain their hints');
  t.game.journey = 'free'; t.game.mode = 'parallel'; t.resetGame(true);
  assert(!/^\d\/3/.test(text()), 'free play has no campaign lesson instructions');
}
console.log('PASS lesson guidance: 2/3 pose-based steps, driving, retry, error priority, pause and other modes across 3 sizes');

const ordinary = Array.from({length:12}, (_,i) => i+1);
const entry = stars => ({clears:1, plays:1, bestTime:30, bestStars:stars});
function progress(ids, stars = 1) { return Object.fromEntries(ids.map(id => [id, entry(stars)])); }
function finish(t, id, success = true) {
  t.game.journey = 'campaign'; t.markIntroSeen(); t.applyLevel(id); t.resetGame(true);
  t.game.elapsed = 30; t.game.state = success ? 'success' : 'failed'; t.showResult(success);
}
for (const last of [1,7,12]) {
  const t = harness(); t.setProgress(progress(ordinary.filter(id => id !== last)));
  finish(t,last);
  assert(!t.elements.get('#graduation').hidden, 'any last ordinary course can trigger graduation');
  assert.equal(t.elements.get('#graduationTitle').textContent, '12 关全通！');
  assert.match(t.elements.get('#graduationCopy').textContent, /12 \/ 12/);
  assert.equal(Object.keys(t.getProgress()).length,12,'graduation does not award bonus clears');
  t.resetGame(false);
  assert.match(t.elements.get('#startStamp').textContent, /已毕业/, 'graduation remains visible in course selection');
  finish(t,last,false); assert(t.elements.get('#graduation').hidden, 'a failed run does not celebrate graduation');
}
const missing = harness(); missing.setProgress(progress(ordinary.filter(id => id !== 1)));
finish(missing,12); assert(missing.elements.get('#graduation').hidden, 'a missing course prevents graduation');
const complete = harness(); complete.setProgress(progress(Array.from({length:12},(_,i) => i+1)));
finish(complete,12); assert.equal(complete.elements.get('#graduationTitle').textContent,'12 关全通！');
complete.setProgress(progress(Array.from({length:12},(_,i) => i+1),3));
finish(complete,12); assert.equal(complete.elements.get('#graduationTitle').textContent,'全关三星 · 库神');
complete.game.journey = 'free'; complete.resetGame(true); complete.game.state = 'success'; complete.showResult(true);
assert(complete.elements.get('#graduation').hidden, 'free play cannot trigger campaign graduation');

(async () => {
  const t = harness({},'', 'https:',null,{xhs:{launchOptions:{miniToolEnv:{buildVersion:9510000}},miniTool:{
    getFollowStatus: o => o.success({follow_status:0}),
    followAuthor: () => { throw Error('ordinary graduation must not prompt to follow'); },
  }}});
  await t.initializeStorage(); t.setProgress(progress(ordinary.filter(id => id !== 12)));
  finish(t,12);
  assert(!t.elements.get('#graduation').hidden, 'non-followers graduate after 12 ordinary clears');
  assert(t.canPlayLevel(12), 'non-followers can complete all courses');
  assert.equal(t.elements.get('#nextDifficultyButtonspan').textContent,'去停车挑战');
  t.dispatch('#nextDifficultyButton','click'); assert.equal(t.game.journey,'free');
  const saved = JSON.stringify(t.getProgress());
  const reloaded = harness({'parking-game.campaign.v3':saved}); reloaded.resetGame(false);
  assert.match(reloaded.elements.get('#startStamp').textContent,/已毕业/,'existing local progress qualifies after reload');
  console.log('PASS graduation: 12 ordinary courses, out-of-order clears, missing ordinary course, 12/36-star honors, failure/free play, non-follower access and save reload');
})().catch(error => { console.error(error); process.exitCode = 1; });
