const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');

function setup(vehicle = 'car', size = [390, 844], sprite = true, ctx = null) {
  const t = harness({}, '', 'https:', ctx);
  t.setSize(...size);
  Object.assign(t.game, { journey: 'free', vehicle });
  t.markIntroSeen();
  t.resetGame(true);
  Object.assign(t.game.layout, { bounds: { left: -10000, right: 10000, top: -10000, bottom: 10000 }, parkedCars: [], obstacles: [] });
  Object.assign(t.game.car, { x: 0, y: 0, angle: 0, speed: 0 });
  if (sprite) t.vehicleArt[vehicle].image = { complete: true, naturalWidth: 768 };
  return t;
}
function drive(t, speedRatio, direction, gas, brake, steer = 0, dt = 1 / 60) {
  const v = t.vehicles[t.game.vehicle];
  t.game.car.speed = direction * (direction > 0 ? v.forward : v.reverse) * speedRatio * t.game.layout.scale;
  Object.assign(t.input, { gas, brake, steer });
  t.game.actualSteer = steer;
  t.updatePlaying(dt);
}
const close = (a, b, label) => assert(Math.abs(a - b) < 1e-8, label + `: ${a} vs ${b}`);
let cases = 0;
for (const vehicle of ['car', 'van', 'truck']) for (const size of [[320, 568], [390, 844], [430, 932]]) {
  for (const direction of [-1, 1]) {
    for (const [label, ratio, gas, brake, steer, expect] of [
      ['fast opposite pedal', .95, direction < 0, direction > 0, 0, true],
      ['fast turning brake', .95, direction < 0, direction > 0, .8, true],
      ['low-speed opposite pedal', .4, direction < 0, direction > 0, .8, false],
      ['below new threshold', .65, direction < 0, direction > 0, .8, false],
      ['threshold', .70, direction < 0, direction > 0, 0, false],
      ['above new threshold', .75, direction < 0, direction > 0, 0, true],
      ['accelerating turn', .95, direction > 0, direction < 0, .8, false],
      ['coasting turn', .95, false, false, .8, false],
      ['both pedals', .95, true, true, .8, false],
      ['stationary opposite pedal', 0, direction < 0, direction > 0, .8, false],
    ]) {
      const t = setup(vehicle, size);
      drive(t, ratio, direction, gas, brake, steer);
      assert.equal(t.game.skidMarks.length > 0, expect, `${vehicle}/${size}/${direction}/${label}`);
      cases++;
    }
    const t = setup(vehicle, size), s = t.game.layout.scale;
    drive(t, .95, direction, direction < 0, direction > 0, .8);
    const first = t.game.skidMarks[0];
    assert.equal(first.from.length, vehicle === 'truck' ? 6 : 4, 'one trace per tire');
    const art = t.vehicleArt[vehicle], body = art.body;
    const artScale = Math.min(t.game.layout.carLength / body.width, t.game.layout.carWidth / body.height);
    close(first.from[0].x, (art.tires.axles[0] - body.x - body.width / 2) * artScale, 'trace starts at rendered axle');
    close(first.from[0].y, (art.tires.top - body.y - body.height / 2) * artScale, 'trace starts at rendered tire');
    t.updatePlaying(1 / 60);
    for (let i = 1; i < t.game.skidMarks.length; i++) {
      const prev = t.game.skidMarks[i - 1], next = t.game.skidMarks[i];
      for (let wheel = 0; wheel < next.from.length; wheel++) {
        close(next.from[wheel].x, prev.to[wheel].x, 'continuous x through turning');
        close(next.from[wheel].y, prev.to[wheel].y, 'continuous y through turning');
      }
    }
    let frames = 0;
    while (Math.abs(t.game.car.speed) > .1 * s && frames++ < 300) t.updatePlaying(1 / 60);
    const count = t.game.skidMarks.length;
    for (let i = 0; i < 60; i++) t.updatePlaying(1 / 60);
    assert.equal(t.game.skidMarks.length, count, 'no new marks after braking becomes reverse acceleration');
    // Releasing and reapplying must start at the new wheel position, never bridge the gap.
    t.game.car.x = t.game.skidMarks[count - 1].to[0].x + 200 * s;
    drive(t, .95, direction, direction < 0, direction > 0);
    assert(Math.abs(t.game.skidMarks[count].from[0].x - t.game.skidMarks[count - 1].to[0].x) > 50 * s);
    t.resetGame(true);
    assert.equal(t.game.skidMarks.length, 0, 'restart clears paths');
  }
}
for (const vehicle of ['car', 'van', 'truck']) {
  const t = setup(vehicle, [390, 844], false);
  drive(t, .95, 1, false, true);
  assert.equal(t.game.skidMarks[0].from.length, vehicle === 'truck' ? 6 : 4, 'fallback tires match fallback vehicle');
  // A wall braking the car is not a pedal skid.
  t.game.skidMarks.length = 0;
  t.game.car.x = 0;
  const s = t.game.layout.scale;
  t.game.layout.obstacles = [{ x: t.game.layout.carLength * .48 + 5 * s, y: 0, w: 10 * s, h: 400 * s, angle: 0 }];
  drive(t, .95, 1, false, true);
  assert.equal(t.game.skidMarks.length, 0, 'collision does not generate a skid');
}
const strokes = [];
const ctx = { setTransform() {}, save() {}, restore() {}, beginPath() {}, moveTo(x, y) { strokes.push(['from', x, y]); }, lineTo(x, y) { strokes.push(['to', x, y]); }, stroke() {} };
const render = setup('car', [390, 844], true, ctx);
drive(render, .95, 1, false, true, .8, .1);
assert(render.game.skidMarks.length > 1, 'long movement is subdivided by distance');
render.drawSkids();
assert.equal(strokes.length, render.game.skidMarks.length * 8, 'renderer draws all four tire segments per sample');
const old = render.game.layout, point = { ...render.game.skidMarks[0].from[0] };
render.elements.get('#game').getBoundingClientRect = () => ({ left: 0, top: 0, width: 430, height: 932 });
render.resize();
const layout = render.game.layout, projected = render.game.skidMarks[0].from[0];
close((projected.x - layout.ox) / layout.scale, (point.x - old.ox) / old.scale, 'resize keeps ground x');
close((projected.y - layout.oy) / layout.scale, (point.y - old.oy) / old.scale, 'resize keeps ground y');
render.input.gas = render.input.brake = false;
render.game.state = 'ready';
render.update(17, 0);
assert.equal(render.game.skidMarks.length, 0, 'old paths fade away');
const bounded = setup();
for (let i = 0; i < 600; i++) drive(bounded, .95, 1, false, true);
assert.equal(bounded.game.skidMarks.length, 480, 'path history stays bounded');
console.log(`PASS brake skids: ${cases} trigger cases, three vehicles/viewports, forward/reverse braking, tire alignment, connected turning paths, collision exclusion, reset, fade, resize and bounded history`);
