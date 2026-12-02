const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');

// Drive from spawn through the visible instructions, with ordinary key events.
// In particular, holding reverse until the car is aligned is too late to coast.
for (const size of [[320, 568], [390, 844], [430, 932]]) {
  const t = harness();
  t.setSize(...size); t.applyLevel(1); t.resetGame(true);
  const press = key => t.dispatch('window', 'keydown', {key});
  const release = key => t.dispatch('window', 'keyup', {key});
  const hint = () => t.elements.get('#missionText').textContent;
  function driveUntil(condition) {
    for (let frame = 0; frame < 300; frame++) {
      t.update(1 / 60, frame / 60);
      if (condition()) return;
    }
    assert.fail('Driving instruction stalled at ' + hint());
  }
  press('ArrowDown');
  driveUntil(() => hint().includes('滑到黄色打方向线'));
  release('ArrowDown');
  driveUntil(() => t.game.car.speed === 0);
  press('ArrowLeft');
  driveUntil(() => hint().includes('别松'));
  press('ArrowDown');
  driveUntil(() => hint().includes('保持左转滑'));
  release('ArrowDown');
  driveUntil(() => hint().includes('已对准'));
  release('ArrowLeft');
  driveUntil(() => Math.abs(t.input.steer) < .01);
  press('ArrowDown');
  driveUntil(() => hint().includes('滑进黄框'));
  release('ArrowDown');
  driveUntil(() => t.game.state === 'success');
  t.showResult(true);
  assert.deepEqual([t.game.hits, t.game.scrapes, t.getProgress()[1].bestStars], [0, 0, 3]);
  assert.equal(t.getProgress()[1].plays, 1);
}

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
  // Start at a known near miss, then use only the displayed instructions
  // and the normal keyboard controls to finish the maneuver.
  const tick = count => {
    for (let i = 0; i < count && t.game.state === 'playing'; i++) t.update(1/60,i/60);
  };
  const key = (down, value) => t.dispatch('window', down ? 'keydown' : 'keyup', {key:value});
  t.applyLevel(1);
  t.resetGame(true);
  const wheelCue = t.elements.get('#turnWheelCue');
  const cueLabel = t.elements.get('#turnWheelLabel');
  const brakeHighlighted = () => t.elements.get('#brake').classList.contains('is-turn-target');
  assert(wheelCue.hidden && !brakeHighlighted(), 'no wheel cue on the approach');
  t.game.car.x = t.game.layout.lessonTurnX;
  const turnLeft = '左手把方向盘向左打满';
  const holdWheel = '左手别松，右手按住后退';
  assert.equal(text(), turnLeft, 'stopped at the line');
  t.dispatch('#wheelPad', 'pointerdown', {pointerId: 1, clientX: 350, clientY: 422});
  t.input.steer = -.25;
  assert.equal(text(), turnLeft, 'partial left turn');
  assert.equal(cueLabel.textContent, '还差 270°');
  assert(!wheelCue.hidden && !brakeHighlighted());
  t.dispatch('#wheelPad', 'pointerup', {pointerId: 1});
  assert.equal(text(), turnLeft, 'releasing from a partial turn does not trigger recovery');
  t.dispatch('#wheelPad', 'pointerdown', {pointerId: 1, clientX: 350, clientY: 422});
  t.input.steer = -1;
  t.dispatch('#wheelPad', 'pointercancel', {pointerId: 1});
  assert.equal(text(), turnLeft, 'interrupted gestures do not count as an early release');
  t.dispatch('#wheelPad', 'pointerdown', {pointerId: 1, clientX: 350, clientY: 422});
  t.input.steer = -1;
  t.game.elapsed = t.game.timeLimit / 2 + 1;
  assert.equal(text(), holdWheel, 'held lock takes priority over the generic halftime tip');
  assert.equal(cueLabel.textContent, '保持');
  assert(brakeHighlighted());
  t.dispatch('#wheelPad', 'pointerup', {pointerId: 1});
  assert.equal(text(), '方向盘松早了。再向左打满并按住');
  assert(t.elements.get('#mission').classList.contains('is-early-release'));
  assert(!brakeHighlighted() && cueLabel.textContent !== '保持');
  key(true, 'ArrowLeft');
  assert.match(text(), /按住 ← 别松.*↓ 后退/);
  key(false, 'ArrowLeft');
  assert.doesNotMatch(text(), /松早了/, 'only one recovery prompt per attempt');
  key(true, 'ArrowLeft');
  key(true, 'ArrowDown');
  assert.doesNotMatch(text(), /左手|按住 ←/, 'moving players get driving guidance');
  key(false, 'ArrowDown'); key(false, 'ArrowLeft');
  t.resetGame(true);
  t.game.car.x = t.game.layout.lessonTurnX;
  key(true, 'ArrowLeft'); tick(90); key(false, 'ArrowLeft');
  assert.match(text(), /方向键松早了/);
  t.resetGame(true);
  const layout = t.game.layout;
  const turnPose = (offsetX, offsetY, degrees) => {
    Object.assign(t.game.car, {
      x: layout.lessonTurnX + offsetX * layout.scale, y: layout.spawn.y + offsetY * layout.scale,
      angle: degrees * Math.PI / 180, speed: -20 * layout.scale,
    });
    return text();
  };
  t.input.steer = -1;
  // Positions sampled across the old jump back to step 1 during a genuine reverse turn.
  for (const point of [[-16.1,.9,7],[-16.6,2.1,20],[-32.9,.6,23]]) {
    assert.equal(turnPose(...point), '保持左转，慢慢后退');
    assert(wheelCue.hidden && !brakeHighlighted(), 'arc driving retires the wheel cue');
  }
  t.game.elapsed = t.game.timeLimit / 2 + 1;
  assert.equal(turnPose(-32.9,.6,23), '保持左转，慢慢后退', 'halftime advice yields to an ongoing turn');
  assert.match(turnPose(-54.5,-23.1,81), /回正方向/);
  t.resetGame(true);
  assert.match(turnPose(-19,0,0), /向前挪回/, 'straight reverse overshoot');
  assert.match(turnPose(-48,0,7), /向前挪回/, 'pointing left while well outside the curve');
  for (const [along, across, degrees] of [[20,0,0],[-20,0,0],[0,0,15],[0,0,-15],
    [-5,-13,-4],[0,-14,0],[0,12,-8],[0,-12,8],[0,15,5],[0,-15,-5]]) {
    t.resetGame(true); pose(along, across, degrees*Math.PI/180, true);
    tick(60); assert(!t.game.correction, 'give the player time to self-correct');
    for (let attempt=0; attempt<8 && t.game.state==='playing'; attempt++) {
      tick(100); if(t.game.state==='success') break;
      const hint=text();
      assert.match(hint, /压线|车身偏斜|车身越线/);
      const steering = hint.includes('左打') ? 'ArrowLeft' : hint.includes('右打') ? 'ArrowRight' : null;
      const pedal = hint.includes('前进') ? 'ArrowUp' : 'ArrowDown';
      if (steering) key(true, steering);
      tick(30); key(true, pedal);
      for(let frame=0; frame<54; frame++) {
        tick(1);
        if(t.elements.get('#missionText').textContent.includes('松开踏板')) break;
      }
      key(false, pedal); tick(90);
      if (steering) key(false, steering);
    }
    assert.equal(t.game.state,'success', 'displayed nudges recover pose '+[along,across,degrees]);
    assert.equal(t.game.hits + t.game.scrapes,0);
  }
  console.log('PASS first bay: ten stopped poses corrected using steering, pedal and release guidance at '+size.join('x'));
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

// Use the actual boundary crossing and HUD for this first-lesson milestone.
{
  const t = harness();
  const message = '车尾进库了，回正慢慢倒';
  const hud = () => t.elements.get('#missionText').textContent;
  function atEdge(along, speed, angle = 0, across = 0) {
    const l = t.game.layout, bay = l.parkingTarget;
    Object.assign(t.game.car, {
      x: bay.cx + bay.fx * along + bay.sx * across,
      y: bay.cy + bay.fy * along + bay.sy * across,
      angle: bay.angle + angle, speed: speed * l.scale,
    });
    t.update(0, 0);
  }
  function entry(backwards = true, offset = 0) {
    const l = t.game.layout;
    const edge = l.target.halfLength + l.carLength / 2;
    atEdge(edge + l.carLength, 0);
    atEdge(edge - 3 * l.scale, backwards ? -8 : 8, backwards ? 0 : Math.PI, offset);
  }
  t.applyLevel(1); t.resetGame(true);
  assert(t.elements.get('#guideTip').hidden && t.elements.get('#leftThumbHint').hidden);
  assert(!t.elements.get('#rightThumbHint').hidden);
  assert.match(hud(), /按住后退，倒到黄线/);
  t.update(4, 0); t.pauseGame(); t.resumeGame(); t.update(1, 0);
  assert.equal(t.game.elapsed, 0);
  assert(!t.introSeen(), 'viewing or pausing the course does not consume onboarding');
  t.dispatch('#brake', 'pointerdown', {pointerId: 2});
  t.update(.1, 0);
  assert(t.game.car.speed < 0 && t.game.elapsed > 0 && t.introSeen());
  assert(t.elements.get('#rightThumbHint').hidden);
  t.dispatch('#brake', 'pointerup', {pointerId: 2});
  const elapsed = t.game.elapsed;
  t.update(.1, 0);
  assert(t.game.elapsed > elapsed, 'coasting and steering count toward the same result');
  t.pauseGame(); t.dispatch('#relearnButton', 'click');
  entry(); assert.notEqual(hud(), message, 'manual practice does not consume the milestone');
  t.finishGuide();
  entry(false); assert.notEqual(hud(), message, 'front-first entry');
  entry(true, t.game.layout.target.halfWidth + t.game.layout.carWidth * .2);
  assert.notEqual(hud(), message, 'a side overlap alone does not qualify');
  entry(); assert.equal(hud(), message, 'first proper entry after mistakes');
  entry(); assert.notEqual(hud(), message, 'exiting and re-entering cannot replay it');
  t.resetGame(true); entry(); assert.equal(hud(), message, 'fresh attempt');
  t.game.car.speed = 0;
  for (let frame = 0; frame < 125; frame++) t.update(1/60, frame/60);
  assert.notEqual(hud(), message, 'normal HUD resumes');
  entry(); assert.notEqual(hud(), message, 'expired feedback stays consumed');
  t.applyLevel(2); t.resetGame(true); entry(); assert.notEqual(hud(), message, 'other course');
  t.game.journey = 'free'; t.resetGame(true); entry(); assert.notEqual(hud(), message, 'free challenge');
  console.log('PASS first rear entry: practice, front/side overlap, correct entry, exit/re-entry, expiry, retry and scope');
}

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

const passport = harness();
passport.setProgress(progress([1]));
finish(passport, 2);
assert(passport.elements.get('#stampReward').hidden, 'an incomplete chapter does not show a stamp');
passport.setProgress(progress([1, 3]));
finish(passport, 2);
assert(!passport.elements.get('#stampReward').hidden);
assert.equal(passport.elements.get('#rewardTitle').textContent, '新章入册！');
assert.match(passport.elements.get('#nextLevelTitle').textContent, /^04 /, 'skip a course already cleared out of order');
finish(passport, 2);
assert(passport.elements.get('#stampReward').hidden, 'a replay does not show an earned stamp');
passport.setProgress(progress(ordinary, 3));
passport.getProgress()[5].bestStars = 1;
passport.syncSetupUi();
assert.match(passport.elements.get('#quickMission').textContent, /05.*借道入位/);
assert.equal(passport.elements.get('#quickPlayLabel').textContent, '挑战三星');
passport.dispatch('#quickPlay','click');
assert.equal(passport.game.levelId, 5);
const stars = () => { passport.update(0,0); return passport.elements.get('#liveStars').textContent; };
assert.equal(stars(), '可拿 ★★★');
passport.game.elapsed = passport.levels[4].starTime + 1;
assert.equal(stars(), '可拿 ★★☆');
passport.game.scrapes = 1;
assert.equal(stars(), '可拿 ★☆☆');
finish(passport, 5, false);
assert(passport.elements.get('#stampReward').hidden);
console.log('PASS passport: out-of-order chapter stamp, no repeat award, replay target, live star thresholds and failure');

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
