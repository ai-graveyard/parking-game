const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
const t = harness();
t.markIntroSeen();
t.applyLevel(1);
t.resetGame(true);
const point = (pointerId, clientX = 300, clientY = 422) => ({ pointerId, clientX, clientY });

t.dispatch('#wheelPad', 'pointerdown', point(1));
t.dispatch('#wheelPad', 'pointermove', point(1, 195, 600));
assert(t.input.steer > 0, 'first pointer turns the wheel');
t.dispatch('#wheelPad', 'lostpointercapture', point(1));
assert.equal(t.input.steerPointer, null, 'unexpected capture loss releases the wheel');
assert.equal(t.input.steerTarget, 0, 'capture loss starts automatic centering');
const releasedSteer = t.input.steer;
t.dispatch('#wheelPad', 'pointermove', point(1, 90, 422));
assert.equal(t.input.steer, releasedSteer, 'moves after capture loss cannot keep steering');
t.update(.034, 0);
assert(t.input.steer < releasedSteer, 'wheel returns toward center after capture loss');

t.dispatch('#wheelPad', 'pointerdown', point(2));
t.dispatch('#wheelPad', 'pointerdown', point(3));
assert.equal(t.input.steerPointer, 2, 'extra finger cannot steal the steering wheel');
t.dispatch('#wheelPad', 'pointerup', point(3));
assert.equal(t.input.steerPointer, 2, 'unrelated release leaves steering active');
t.dispatch('#wheelPad', 'pointercancel', point(2));
assert.equal(t.input.steerPointer, null, 'pointer cancellation releases steering');

for (const [id, key] of [['#gas', 'gas'], ['#brake', 'brake']]) {
  t.dispatch(id, 'pointerdown', point(10));
  t.dispatch(id, 'pointerdown', point(11));
  t.dispatch(id, 'pointerup', point(11));
  assert.equal(t.input[key], true, 'extra finger release leaves the held pedal active');
  t.dispatch(id, 'lostpointercapture', point(11));
  assert.equal(t.input[key], true, 'unrelated capture loss leaves the pedal active');
  t.dispatch(id, 'pointercancel', point(10));
  assert.equal(t.input[key], false, 'owner cancellation releases the pedal');
  t.dispatch(id, 'pointerdown', point(12));
  t.pauseGame();
  t.resumeGame();
  t.dispatch(id, 'pointerdown', point(13));
  t.dispatch(id, 'lostpointercapture', point(12));
  assert.equal(t.input[key], true, 'stale loss after pause cannot release a new press');
  t.dispatch(id, 'lostpointercapture', point(13));
  assert.equal(t.input[key], false, 'owner capture loss releases the pedal');
}

t.dispatch('#wheelPad', 'pointerdown', point(20));
t.dispatch('#gas', 'pointerdown', point(21));
assert.equal(t.input.steerPointer, 20);
assert.equal(t.input.gas, true, 'wheel and pedal remain independently active');
t.dispatch('#wheelPad', 'pointerup', point(20));
assert.equal(t.input.gas, true, 'wheel release does not release the pedal');
t.dispatch('#gas', 'pointerup', point(21));
console.log('PASS input: capture loss and centering, extra fingers, cancellation, stale capture after pause, independent wheel and pedal');

function wheelGesture(start, degrees, chunks = 12) {
  const q = harness(); q.markIntroSeen(); q.resetGame(true);
  q.input.steer = start;
  q.dispatch('#wheelPad', 'pointerdown', point(100, 295, 422));
  for (let i = 1; i <= chunks; i++) {
    const angle = degrees * i / chunks * Math.PI / 180;
    q.dispatch('#wheelPad', 'pointermove', point(100, 195 + Math.cos(angle)*100, 422 + Math.sin(angle)*100));
  }
  return q;
}
for (const sign of [-1, 1]) {
  const center = Math.abs(wheelGesture(0, sign*30).input.steer);
  const middle = Math.abs(wheelGesture(sign*.5, sign*30).input.steer) - .5;
  const edge = Math.abs(wheelGesture(sign*.85, sign*30).input.steer) - .85;
  assert(center > 30/360*.99, 'small center corrections remain light');
  assert(middle < center && edge < middle*.9, 'same hand movement slows progressively near either lock');
  assert(Math.abs(wheelGesture(sign*.8, -sign*30).input.steer - sign*(.8-30/360)) < 1e-9, 'turning back toward center stays direct');
  assert(Math.abs(wheelGesture(sign*.7, sign*90, 1).input.steer - wheelGesture(sign*.7, sign*90, 90).input.steer) < 1e-9, 'pointer event frequency does not change the final angle');
  const crossing = wheelGesture(sign*.1, -sign*90);
  assert(crossing.input.steer*sign < 0, 'can cross center without a dead zone');
  assert(Math.abs(crossing.input.steer) < .15 && Math.abs(crossing.input.steer) > .14, 'opposite-side resistance starts after crossing center');
  const locked = wheelGesture(0, sign*540, 54);
  assert.equal(locked.input.steer, sign, 'full steering lock remains reachable and bounded');
  const last = sign*540*Math.PI/180, back = last-sign*20*Math.PI/180;
  locked.dispatch('#wheelPad', 'pointermove', point(100, 195 + Math.cos(back)*100, 422 + Math.sin(back)*100));
  assert(Math.abs(locked.input.steer-sign*(1-20/360)) < 1e-9, 'dragging past lock never creates sticky return travel');
  locked.dispatch('#wheelPad', 'pointerup', point(100));
  for(let i=0;i<240;i++)locked.update(1/120,i*1000/120);
  assert.equal(locked.input.steer,0,'release still returns completely to center');
}
const keyboard = harness(); keyboard.markIntroSeen(); keyboard.resetGame(true);
keyboard.dispatch('window','keydown',{key:'ArrowRight'});
let middleStep, outerStep;
for(let i=0;i<360;i++) {
  const before = keyboard.input.steer;
  keyboard.update(1/120,i*1000/120);
  if(!middleStep && before>.4) middleStep=keyboard.input.steer-before;
  if(!outerStep && before>.8) outerStep=keyboard.input.steer-before;
}
assert(outerStep < middleStep && keyboard.input.steer>.999,'keyboard also eases toward full lock');
keyboard.dispatch('window','keyup',{key:'ArrowRight'});
for(let i=0;i<240;i++)keyboard.update(1/120,i*1000/120);
assert.equal(keyboard.input.steer,0,'keyboard release still centers');
console.log('PASS progressive wheel resistance: light center, slower outer travel, left/right symmetry, direct return/crossing, event frequency independence, reachable lock, no sticky overshoot and keyboard control');
