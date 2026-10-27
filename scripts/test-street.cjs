const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
const noop = () => {};
const paint = new Proxy({measureText: s => ({width: String(s).length * 8}), createPattern: () => ({})}, {get: (o,k) => k in o ? o[k] : noop});
function start(id, size = [390,844]) {
  const t = harness({}, '', 'https:', paint); t.markIntroSeen(); t.setSize(...size);
  t.applyLevel(id); t.resetGame(true); return t;
}
function tick(t, seconds, drive = true) { for(let n=0;n<Math.round(seconds*60);n++) (drive ? t.updatePlaying : t.updateStreet)(1/60); }
function place(t,x,y,angle=Math.PI) {
  const l=t.game.layout; Object.assign(t.game.car,{x:l.ox+x*l.scale,y:l.oy+y*l.scale,angle,speed:0});
}
for (const size of [[320,568],[390,844],[430,932]]) {
  for (const id of [5,6,9,12]) {
    const t=start(id,size), l=t.game.layout;
    assert(t.canPlayLevel(id)); assert.equal(t.game.difficulty,'easy');
    assert(l.street); assert.equal(l.parkedCars[0].vehicle,'van');
    assert(t.carFits(l.spawn.x,l.spawn.y,l.spawn.angle)); assert(t.carFits(l.target.cx,l.target.cy,l.target.angle));
    assert(!t.carFits(l.spawn.x,l.oy+64*l.scale,0),'the sidewalk is protected by a physical curb');
    t.draw();
    const before=JSON.stringify(l.street); t.pauseGame(); t.update(2,0); assert.equal(JSON.stringify(l.street),before);
    t.resumeGame(); t.game.guide.active=true; t.updateStreet(1); assert.equal(JSON.stringify(l.street),before);
    t.game.guide.active=false; t.sandbox.document.hidden=true; t.updateStreet(1); assert.equal(JSON.stringify(l.street),before);
    t.sandbox.document.hidden=false; t.updateStreet(.2); assert(l.street.clock>0);
    const snapshot=JSON.stringify(l.street); t.resize(); assert.equal(JSON.stringify(t.game.layout.street),snapshot,'resize preserves world actors');
    t.game.rescueSnapshot={u:(t.game.car.x-t.game.layout.ox)/t.game.layout.scale,v:(t.game.car.y-t.game.layout.oy)/t.game.layout.scale,angle:t.game.car.angle};
    t.restoreRescueScene(); assert.equal(JSON.stringify(t.game.layout.street),snapshot,'rescue preserves actors / completed yield');
    t.resetGame(true); assert.equal(t.game.layout.street.clock,0,'retry resets traffic and crossing');
    assert.equal(t.game.layout.street.traffic.length,[6,12].includes(id)?1:0);
  }
  for (const id of [6,12]) {
    const t=start(id,size),l=t.game.layout;
    if(id===12) assert.equal(t.streetTrafficBodies(l).length,0,'dispatch traffic starts after unloading');
    Object.assign(t.game.car,{x:l.exitTarget.cx,y:l.exitTarget.cy,angle:l.exitTarget.angle,speed:0});
    tick(t,1); assert.equal(t.game.stage,'park'); assert.equal(t.game.state,'playing','cannot finish at the exit before parking');
    Object.assign(t.game.car,{x:l.parkingTarget.cx,y:l.parkingTarget.cy,angle:l.parkingTarget.angle,speed:0});
    t.game.reverseEntered=true;t.game.lastParkingOverlap=true;
    tick(t,.8); assert.equal(t.game.stage,'exit'); assert.equal(t.game.state,'playing','parking advances the task instead of awarding a clear');
    assert.equal(t.getProgress()[id],undefined);assert.equal(l.target,l.exitTarget);
    if(id===12) assert.equal(t.streetTrafficBodies(l).length,1,'traffic becomes active during departure');
    t.resize(); assert.equal(t.game.layout.target,t.game.layout.exitTarget,'resize retains the exit target');
    const trafficState=JSON.stringify(t.game.layout.street);
    t.game.rescueSnapshot={u:(t.game.car.x-t.game.layout.ox)/t.game.layout.scale,v:(t.game.car.y-t.game.layout.oy)/t.game.layout.scale,angle:t.game.car.angle};
    t.restoreRescueScene();assert.equal(t.game.layout.target,t.game.layout.exitTarget,'rescue keeps departure stage');
    assert.equal(JSON.stringify(t.game.layout.street),trafficState,'rescue does not restart departure traffic');
    t.dispatch('#levelSelectButton','click');t.dispatch('#startCloseButton','click');
    assert.equal(t.game.stage,'exit');assert.equal(JSON.stringify(t.game.layout.street),trafficState,'returning from selection preserves departure');
    const e=t.game.layout.exitTarget;
    Object.assign(t.game.car,{x:e.cx,y:e.cy,angle:e.angle+Math.PI,speed:0});tick(t,1);
    assert.equal(t.game.state,'playing','exit also enforces heading');
    t.game.car.angle=e.angle;tick(t,.8);assert.equal(t.game.state,'success');
    t.showResult(true);assert.equal(t.getProgress()[id].clears,1);
    t.resetGame(true);assert.equal(t.game.stage,'park');assert.equal(t.game.layout.target,t.game.layout.parkingTarget);
  }
  const t=start(5,size), l=t.game.layout, s=l.scale;
  assert.equal(l.street.crossing,null,'redesigned course has no stop-line gate');
  assert.equal(l.street.traffic.length,0,'the detour is an active steering challenge');
  const van=l.parkedCars.find(car=>car.loading);
  assert(van&&van.noBay&&van.vehicle==='van','loading van is a full-size physical obstacle without a parking bay');
  assert.equal(van.length/s,t.vehicles.van.length);
  assert(!t.carFits(van.x,van.y,Math.PI),'the loading van has real collision');
  for(let y=235;y<=268;y++)assert(!t.carFits(van.x,l.oy+y*s,Math.PI),'the curb prevents squeezing under the van');
  assert(t.carFits(van.x,l.oy+190*s,Math.PI),'upper lane leaves a drivable detour');
  const pose=JSON.stringify(t.game.car), blocker=JSON.stringify(van);
  tick(t,12); assert.equal(JSON.stringify(t.game.car),pose,'waiting does not perform any of the task');
  assert.equal(JSON.stringify(l.parkedCars.find(car=>car.loading)),blocker,'the obstruction never disappears on a timer');
  assert.match(t.streetMissionHint(),/借道/);assert(!/等待|礼让|停止线/.test(t.streetMissionHint()));
  assert.equal(t.game.state,'playing');assert.equal(t.game.hits,0);
  t.input.gas=true;tick(t,2);t.input.gas=false;
  assert(t.game.hits>0,'holding straight ahead contacts the obstruction');
  assert(t.game.car.x>van.x,'straight driving cannot pass through the van');
  t.resetGame(true);place(t,170,180);assert.match(t.streetMissionHint(),/摆正.*倒入/);
  const bay=t.game.layout.target;Object.assign(t.game.car,{x:bay.cx,y:bay.cy,angle:bay.angle,speed:0});
  t.game.reverseEntered=true;t.game.lastParkingOverlap=true;tick(t,.8);
  assert.equal(t.game.state,'success','correct parking completes without waiting for an unrelated event');
  assert(t.game.elapsed<1,'no minimum waiting time');
}
// Traffic cannot push into a stationary player even through a dropped frame.
{
  const t=start(6),l=t.game.layout,actor=l.street.traffic[0]; place(t,175,157,0);
  tick(t,8,false); assert(actor.stopped); assert(actor.x<135);
  const body=t.streetTrafficBodies(l)[0]; assert(!t.obbOverlap(t.makeObb(body.x,body.y,body.length,body.width,body.angle),t.makeObb(t.game.car.x,t.game.car.y,l.carLength,l.carWidth,0)));
  assert(!t.carFits(body.x,body.y,body.angle),'moving traffic is a real collision body');
  place(t,313,230,0); t.updateStreet(4); assert(actor.x>135,'traffic resumes after the player clears the lane');
  actor.x=444; t.updateStreet(1); assert(actor.x<0,'wrap happens fully outside the scene');
}
console.log('PASS streets: 4 levels × 3 sizes, physical loading detour, no timed gate, collision/clearance, stationary waiting, real input, prompt/parking completion, pause/resize/rescue, staged departures and traffic spacing');
