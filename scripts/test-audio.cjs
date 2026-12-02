// Simulate WebKit's suspended/interrupted contexts and gesture requirements.
// These checks do not replace listening on an iPhone inside the mini-tool.
const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');

function setup(state = 'suspended', muted = false) {
  const t = harness(muted ? { 'parking-game.sound.v1': '"0"' } : {});
  const contexts = [], nodes = [], sessions = [];
  let sessionType = 'auto';
  t.sandbox.navigator.audioSession = {
    get type() { return sessionType; },
    set type(value) { sessionType = value; sessions.push(value); }
  };
  function param() {
    return { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {},
      linearRampToValueAtTime(value) { this.value = value; }, cancelScheduledValues() {}, setTargetAtTime() {} };
  }
  function node(kind) {
    const n = { kind, frequency: param(), gain: param(), Q: param(),
      connect(to) { this.to = to; return to; }, disconnect() { this.disconnected = true; },
      start() { this.started = true; }, stop() { this.stopped = true; } };
    nodes.push(n); return n;
  }
  t.sandbox.window.AudioContext = function () {
    const ctx = this;
    Object.assign(ctx, { state, currentTime: 0, sampleRate: 44100, destination: {}, resumes: 0,
      resume() { ctx.resumes++; return new Promise(resolve => { ctx.finishResume = resolve; }); },
      close() { ctx.closed = true; ctx.state = 'closed'; return Promise.resolve(); },
      createOscillator: () => node('osc'), createGain: () => node('gain'),
      createBiquadFilter: () => node('filter'),
      createBuffer: (channels, length, rate) => ({ channels, length, rate, getChannelData: () => new Float32Array(length) }),
      createBufferSource: () => node('buffer') });
    contexts.push(ctx);
  };
  return { ...t, contexts, nodes, sessions };
}

async function run() {
  const driving = setup('running');
  driving.initAudio(); driving.markIntroSeen();
  const engineGain = driving.nodes.find(n => n.kind === 'gain').gain;
  for (const size of [[320, 568], [390, 844], [430, 932]]) {
    driving.setSize(...size);
    for (const vehicle of ['car', 'van', 'truck']) {
      Object.assign(driving.game, { journey: 'free', vehicle, mode: 'reverse', difficulty: 'easy' });
      driving.resetGame(true);
      for (const direction of [-1, 1]) {
        const limit = driving.vehicles[vehicle][direction < 0 ? 'reverse' : 'forward'] * driving.game.layout.scale;
        for (const ratio of [0, .5, .97, .99, 1, .9]) {
          driving.game.car.speed = direction * limit * ratio;
          driving.setEngine(true);
          assert.equal(engineGain.value, ratio >= .98 ? .004 : 0,
            `${vehicle} ${direction} @ ${size}: quiet until near directional top speed`);
        }
        driving.game.car.speed = direction * limit;
        driving.setEngine(true); driving.pauseGame();
        assert.equal(engineGain.value, 0, 'pause silences top-speed tone');
        driving.game.state = 'playing';
      }
    }
  }
  driving.setEngine(true);
  driving.dispatch('#soundToggle', 'click');
  assert.equal(engineGain.value, 0, 'mute silences top-speed tone');
  const reverse = setup('running');
  reverse.markIntroSeen(); reverse.resetGame(true); reverse.initAudio();
  reverse.sandbox.performance.now = () => 1000;
  reverse.dispatch('#brake', 'pointerdown', { pointerId: 1 });
  reverse.dispatch('window', 'keydown', { key: 'ArrowDown' });
  reverse.updatePlaying(1 / 60);
  assert.equal(reverse.nodes.filter(n => n.kind === 'osc').length, 2, 'reverse pedal, keyboard and driving add no beeps');

  const cues = setup('running');
  cues.markIntroSeen();
  Object.assign(cues.game, { journey: 'free', vehicle: 'car', difficulty: 'hell' });
  cues.resetGame(true);
  cues.initAudio();
  const { game, input } = cues;
  const layout = game.layout;
  Object.assign(layout, { parkedCars: [], obstacles: [], bounds: { left: -10000, right: 10000, top: -10000, bottom: 10000 } });
  const noiseCount = () => cues.nodes.filter(n => n.kind === 'buffer' && n.buffer.length > 1).length;
  const frames = n => { for (let i = 0; i < n; i++) cues.updatePlaying(1 / 60); };
  for (const direction of [1, -1]) {
    const limit = cues.vehicles.car[direction > 0 ? 'forward' : 'reverse'] * layout.scale;
    Object.assign(game.car, { x: 0, y: 0, angle: 0, speed: direction * limit * .65 });
    Object.assign(input, { brake: direction > 0, gas: direction < 0 });
    const before = noiseCount();
    frames(1);
    assert.equal(noiseCount(), before, 'low-speed braking stays quiet');
    game.car.speed = direction * limit;
    frames(3);
    assert.equal(noiseCount(), before + 1, 'one friction sound per hard brake in either direction');
    input.brake = input.gas = false;
    frames(24);
  }
  game.car.speed = 0;
  function placeInBay() {
    Object.assign(game.car, { x: layout.target.cx, y: layout.target.cy, angle: layout.target.angle });
    game.lastParkingOverlap = game.reverseEntered = true;
  }
  const noteCount = () => cues.nodes.filter(n => n.kind === 'osc').length;
  const notesBefore = noteCount();
  placeInBay();
  frames(1);
  assert.equal(noteCount(), notesBefore, 'hell ring is still below its display threshold');
  frames(6);
  assert.equal(noteCount(), notesBefore + 1, 'one soft note as the ring appears');
  game.car.x = 0;
  frames(1);
  placeInBay();
  frames(4);
  assert.equal(noteCount(), notesBefore + 1, 'brief instability does not chatter');
  game.car.x = 0;
  frames(24);
  placeInBay();
  frames(4);
  assert.equal(noteCount(), notesBefore + 2, 'an independent parking attempt gets its cue');
  cues.dispatch('#soundToggle', 'click');
  game.car.x = 0;
  frames(24);
  placeInBay();
  frames(4);
  assert.equal(noteCount(), notesBefore + 2, 'muted ring stays silent');
  const beforeMutedBrake = noiseCount();
  Object.assign(game.car, { x: 0, y: 0, speed: cues.vehicles.car.forward * layout.scale });
  input.brake = true;
  frames(4);
  assert.equal(noiseCount(), beforeMutedBrake, 'muted hard brake stays silent');

  for (const state of ['suspended', 'interrupted']) {
    const t = setup(state);
    assert(t.initAudio(), 'fresh initialization succeeds');
    const ctx = t.contexts[0];
    assert.equal(ctx.resumes, 1, 'first initialization explicitly resumes ' + state);
    t.initAudio(); t.initAudio();
    assert.equal(ctx.resumes, 1, 'pending resume is not queued repeatedly');
    t.dispatch('document', 'touchend');
    assert.equal(ctx.resumes, 2, 'touchend retries even when an older resume never settles');
    const source = t.nodes.find(n => n.kind === 'buffer');
    assert(source.started && source.to === ctx.destination, 'gesture primes the output');
    assert.equal(source.buffer.length, 1, 'unlock uses only one silent sample');
    source.onended();
    assert(source.disconnected, 'unlock source is released');
    ctx.state = 'running'; ctx.finishResume(); await Promise.resolve();
    const count = t.nodes.length;
    t.dispatch('document', 'pointerdown'); t.dispatch('document', 'touchend');
    assert.equal(t.contexts.length, 1, 'gestures share one context');
    assert.equal(t.nodes.length, count, 'running audio does not allocate new unlock nodes');
    ctx.state = 'interrupted';
    t.sandbox.document.hidden = true;
    t.dispatch('document', 'visibilitychange');
    assert.equal(t.sessions.at(-1), 'auto', 'backgrounding releases the playback session');
    t.dispatch('document', 'touchend');
    assert.equal(ctx.resumes, 2, 'hidden page does not unlock audio');
    t.sandbox.document.hidden = false;
    t.dispatch('document', 'visibilitychange');
    assert.equal(ctx.resumes, 3, 'foreground return resumes interrupted audio');
    assert.equal(t.sessions.at(-1), 'playback', 'foreground return restores output routing');
  }

  const waiting = setup();
  waiting.initAudio(true);
  const firstPrime = waiting.nodes.find(n => n.kind === 'buffer');
  waiting.dispatch('document', 'touchend');
  assert(firstPrime.stopped && firstPrime.disconnected, 'blocked unlock samples do not accumulate on retries');

  const muted = setup('suspended', true);
  muted.dispatch('document', 'touchend');
  assert.equal(muted.contexts.length, 0, 'saved mute does not activate an audio session');
  muted.dispatch('#soundToggle', 'click');
  assert.equal(muted.contexts[0].resumes, 1, 'enabling sound resumes inside the toggle gesture');
  assert.equal(JSON.parse(muted.data['parking-game.sound.v1']), '1');
  muted.dispatch('#soundToggle', 'click');
  assert.equal(muted.sessions.at(-1), 'auto');
  const mutedResumes = muted.contexts[0].resumes;
  muted.dispatch('document', 'touchend');
  assert.equal(muted.contexts[0].resumes, mutedResumes, 'mute prevents recovery attempts');

  const retry = setup();
  const Constructor = retry.sandbox.window.AudioContext;
  retry.sandbox.window.AudioContext = function () {
    Constructor.call(this);
    this.createOscillator = () => { throw Error('host not ready'); };
  };
  assert.equal(retry.initAudio(true), false);
  assert(retry.contexts[0].closed, 'failed initialization releases its partial context');
  assert.equal(retry.data['parking-game.sound.v1'], undefined, 'failure does not persist mute');
  retry.sandbox.window.AudioContext = Constructor;
  retry.dispatch('document', 'touchend');
  assert.equal(retry.contexts.length, 2, 'next gesture retries after temporary failure');
  retry.contexts[1].state = 'closed';
  retry.dispatch('document', 'touchend');
  assert.equal(retry.contexts.length, 3, 'host-closed context is recreated');

  const refused = setup();
  refused.initAudio();
  const ctx = refused.contexts[0];
  ctx.finishResume(); await Promise.resolve();
  ctx.resume = () => { ctx.resumes++; return Promise.reject(Error('gesture required')); };
  refused.dispatch('document', 'touchend');
  await Promise.resolve(); await Promise.resolve();
  ctx.resume = () => { ctx.resumes++; throw Error('host interrupted'); };
  assert.doesNotThrow(() => refused.dispatch('document', 'touchend'));
  assert.equal(refused.data['parking-game.sound.v1'], undefined);
  Object.defineProperty(refused.sandbox.navigator, 'audioSession', { get() { throw Error('not supported'); } });
  assert.doesNotThrow(() => refused.initAudio(true), 'session enhancement is optional');
  delete refused.sandbox.window.AudioContext;
  ctx.state = 'closed';
  assert.equal(refused.initAudio(), false, 'unavailable Web Audio degrades without crashing');

  console.log('PASS audio: three vehicles/viewports, forward/reverse quiet below top speed, faint peak/mute/pause, no reverse beep, gesture unlock and iPhone context recovery');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
