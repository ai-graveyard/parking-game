// Difficulty must change space, precision and collision cost, for every vehicle.
const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
const tiers = ['easy', 'hard', 'hell'];
const expected = { easy: [16, .45, 1], hard: [9, .7, 3], hell: [2, 1.5, 0] };
const t = harness(); t.markIntroSeen();
let layouts = 0;
for (const size of [[320,568], [390,844], [430,932]]) {
  t.setSize(...size);
  for (const vehicle of Object.keys(t.vehicles)) for (const mode of ['reverse','parallel']) {
    for (let seed = 1; seed <= 40; seed++) {
      let previous;
      for (const difficulty of tiers) {
        Object.assign(t.game, { journey:'free', vehicle, mode, difficulty });
        const map = { vehicle, mode, difficulty, seed, levelId:null };
        const l = t.game.layout = t.projectMap(map);
        const label = `${size}/${vehicle}/${mode}/${difficulty}/${seed}`;
        const area = l.target.halfLength * l.target.halfWidth / (l.scale * l.scale);
        const pressure = l.parkedCars.length + l.obstacles.length;
        if (previous) {
          assert(area < previous.area * .85, label + ': each tier removes substantial bay space');
          assert(pressure >= previous.pressure, label + ': obstacle/neighbor count never falls');
        }
        previous = { area, pressure };
        assert.equal(l.parkedCars.length, difficulty === 'easy' ? 0 : difficulty === 'hard' || vehicle === 'truck' && mode === 'parallel' ? 1 : 2);
        assert(t.carFits(l.spawn.x, l.spawn.y, l.spawn.angle), label + ': safe spawn');
        assert(t.carFits(l.target.cx, l.target.cy, l.target.angle), label + ': physical parking fits');
        assert.equal(JSON.stringify(t.projectMap(map)), JSON.stringify(l), label + ': deterministic retry');
        layouts++;
      }
    }
  }
}
console.log(`PASS difficulty: ${layouts} seeded layouts, progressively smaller bays, no fewer obstacles, safe spawn/target and stable retries`);

for (const vehicle of Object.keys(t.vehicles)) for (const mode of ['reverse','parallel']) for (const difficulty of tiers) {
  Object.assign(t.game, { journey:'free', vehicle, mode, difficulty }); t.resetGame(true);
  const [angle, hold, penalty] = expected[difficulty], g = t.game, target = g.layout.target;
  assert.equal(t.parkingRules().alignDegrees, angle);
  for (const error of [-angle, -angle + .01, 0, angle - .01, angle]) {
    Object.assign(g.car, { x:target.cx, y:target.cy, angle:target.angle + error*Math.PI/180, speed:0 });
    t.refreshParkStatus();
    assert.equal(g.park.aligned, Math.abs(error) < angle, difficulty + ': strict angular boundary');
    if (Math.abs(error) < angle) {
      assert(g.park.inside, vehicle + ': allowed angle fits bay');
      assert(t.carFits(g.car.x, g.car.y, g.car.angle), vehicle + ': allowed angle clears physical objects');
    }
  }
  Object.assign(g.car, { angle:target.angle, speed:0 });
  g.reverseEntered = true; g.lastParkingOverlap = true;
  for (let time = 0; time < hold - .02; time += .01) t.updatePlaying(.01);
  assert.equal(g.state, 'playing', difficulty + ': cannot pass before full hold');
  // Misalignment resets the hold, then requires the entire period again.
  g.car.angle = target.angle + (angle+.1)*Math.PI/180; t.updatePlaying(.01);
  assert.equal(g.stableTime, 0);
  g.car.angle = target.angle;
  for (let time = 0; time < hold + .02; time += .01) t.updatePlaying(.01);
  assert.equal(g.state, 'success', difficulty + ': passes after continuous tier-specific hold');
  t.resetGame(true); t.registerImpact(30*g.layout.scale);
  assert.equal(g.penalty, penalty); assert.equal(g.hits, 1);
  if(difficulty==='hell') {
    assert.equal(g.state,'assessment','one hit fails the hell challenge');
    assert.equal(g.failureFx.reason,'contact');
    assert(!t.canRescue(),'hell cannot use a rescue');
    for(let i=0;i<420;i++)t.updateAssessment(1/60);
    assert.equal(g.lastRun.failureReason,'contact');
    assert.match(t.elements.get('#resultAdvice').textContent,/一碰即败/);
  } else assert.equal(g.timeLeft, g.timeLimit - penalty);
  t.registerImpact(30*g.layout.scale); assert.equal(g.penalty, penalty, 'cooldown blocks duplicate penalty');
  t.syncSetupUi();
  assert.match(t.elements.get('#challengeParkingRule').textContent, /车尾先倒入.*整车进黄框.*车头应朝/);
  assert.equal(t.elements.get('#challengeRulesAngle').textContent, '小于 ' + angle + '°');
  assert.equal(t.elements.get('#challengeRulesHold').textContent, hold + ' 秒');
  assert.equal(t.elements.get('#rulesImpactPenalty').textContent, String(penalty));
}
for (const level of t.levels) {
  t.game.journey = 'campaign'; t.applyLevel(level.id); t.resetGame(true);
  assert.deepEqual(JSON.parse(JSON.stringify(t.parkingRules())), { alignDegrees:10, stableTime:.65, impactPenalty:2 });
  assert.equal(t.game.timeLimit, level.time);
}
console.log('PASS difficulty rules: 18 setups, strict heading thresholds, continuous hold/reset, collision penalty/cooldown, truthful setup copy; 12 lessons retain original rules');
