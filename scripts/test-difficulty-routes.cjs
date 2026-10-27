// Bicycle-model paths must enter backwards and satisfy each tier's final angle.
const assert = require('node:assert/strict');
const { t, solve } = require('./solve-missions.cjs');
const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : [1, 17, 40];
for (const vehicle of Object.keys(t.vehicles)) for (const mode of ['reverse','parallel']) for (const difficulty of ['easy','hard','hell']) {
  if (process.env.DIFFICULTY_FILTER && difficulty !== process.env.DIFFICULTY_FILTER) continue;
  if (process.argv[3] && mode !== process.argv[3]) continue;
  for (const seed of seeds) {
    Object.assign(t.game, { journey:'free', vehicle, mode, difficulty });
    const l = t.game.layout = t.projectMap({ vehicle, mode, difficulty, seed, levelId:null });
    const route = solve(l.spawn, l.target);
    const label = `${vehicle}/${mode}/${difficulty}/seed=${seed}`;
    assert(route.path, label + ': collision-free rear-first route exists');
    // Replay every search substep through the production entry/parking checks.
    t.game.stage='park'; t.game.reverseEntered=false; t.game.lastParkingOverlap=false;
    Object.assign(t.game.car, l.spawn);
    for (const pose of route.path) for (let sub=0; sub<3; sub++) {
      Object.assign(t.game.car, t.advance(t.game.car, pose.d*7*l.scale/3, pose.s, t.vehicles[vehicle], l.scale), {speed:pose.d*20*l.scale});
      t.updateMissionStage(1/60);
    }
    t.game.car.speed=0; t.refreshParkStatus();
    assert(t.game.reverseEntered && t.game.park.inside && t.game.park.aligned && t.game.park.stopped, label + ': actual entry and full-body win checks pass');
    console.log(`PASS route ${label}: ${route.path.length} steps, ${route.visits} states`);
  }
}
