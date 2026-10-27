const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
const noop = () => {};
const paint = new Proxy({measureText: text => ({width: String(text).length * 12})}, {get: (obj, key) => obj[key] || noop});
const initialTime = Date.parse('2026-10-26T04:00:00Z');
async function ticks() { for (let i = 0; i < 30; i++) await Promise.resolve(); }

async function fixture(target = 'rescue') {
  let now = initialTime, nextTimer = 0;
  const timers = new Map(), notes = [], native = {};
  const t = harness({}, '', 'https:', paint, {now, setTimeout: (fn, delay) => {
    const id = ++nextTimer; timers.set(id, {fn, at: now + delay}); return id;
  }, clearTimeout: id => timers.delete(id), xhs: {
    launchOptions: {miniToolEnv: {buildVersion: 9510000}}, miniTool: {
      getStorage: o => o.success({data: native[o.key] || null}),
      setStorage: o => {native[o.key] = o.data; o.success({});},
      getFollowStatus: o => o.success({follow_status: 1}),
      writeTempFile: o => o.success({filePath: 'local-test.png'}),
      postNote: o => { notes.push(o); },
    },
  }});
  await t.initializeStorage(); t.markIntroSeen(); t.applyLevel(1); t.resetGame(true);
  if (target === 'rescue') { t.game.elapsed = t.game.timeLimit; t.handleTimeout(); }
  else { t.game.state = 'success'; t.showResult(true); }
  const status = t.elements.get(target === 'rescue' ? '#rescueStatus' : '#shareStatus');
  const button = t.elements.get(target === 'rescue' ? '#rescueAction' : '#shareXhsButton');
  function jump(ms) { now += ms; t.setClock(now); }
  async function advance(ms) {
    const end = now + ms;
    for (;;) {
      const entry = [...timers].sort((a, b) => a[1].at - b[1].at).find(([, timer]) => timer.at <= end);
      if (!entry) break;
      jump(entry[1].at - now); timers.delete(entry[0]); entry[1].fn(); await ticks();
    }
    jump(end - now); await ticks();
  }
  function leave() { t.sandbox.document.hidden = true; t.dispatch('document', 'visibilitychange'); }
  function back() { t.sandbox.document.hidden = false; t.dispatch('document', 'visibilitychange'); }
  return {...t, notes, timers, status, button, jump, advance, leave, back,
    publish: () => target === 'rescue' ? t.useOrShareRescue() : t.postShareNote()};
}

(async () => {
  for (const target of ['rescue', 'result']) {
    const t = await fixture(target);
    const pending = t.publish();
    assert.equal(t.status.dataset.state, 'preparing');
    assert(t.button.classList.contains('is-loading'));
    await ticks(); assert.equal(t.status.dataset.state, 'publishing');
    assert.equal(t.notes.length, 1); assert(!t.dailyGrowth().earned);
    const frozen = t.game.elapsed;
    await t.advance(60000); // Time spent editing must not use the 15-second confirmation window.
    assert(t.button.disabled); assert.equal(t.status.dataset.state, 'publishing');
    t.leave(); t.back(); assert.equal(t.status.dataset.state, 'confirming');
    await t.advance(14000); assert(t.button.disabled);
    t.dispatch('window', 'blur'); t.dispatch('window', 'focus'); // Does not reset the deadline.
    await t.advance(1000); await pending;
    assert.equal(t.status.dataset.state, 'timeout'); assert(!t.button.disabled);
    assert(!t.button.classList.contains('is-loading')); assert(!t.dailyGrowth().earned); assert(!t.dailyGrowth().used);
    assert.match(t.status.textContent, /超时.*机会未扣除/); assert.equal(t.game.elapsed, frozen);
    if (target === 'rescue') assert(!t.elements.get('#rescueCloseButton').disabled);
    else assert(!t.elements.get('#resultCloseButton').disabled);
    const retry = t.publish(); await ticks(); assert.equal(t.notes.length, 2);
    t.notes[0].success({errMsg: 'postNote:ok'}); await ticks();
    assert(!t.dailyGrowth().earned, 'late success cannot reward the retry'); assert(t.button.disabled);
    t.notes[1].success({errMsg: 'postNote:ok'}); await retry;
    assert(t.dailyGrowth().earned); assert(!t.dailyGrowth().used); assert.equal(t.status.dataset.state, 'success');
    assert(!t.button.disabled); assert.equal(t.timers.size, 0, 'request timers cleaned up');
    if (target === 'rescue') assert.equal(t.game.state, 'rescue', 'success still needs an explicit resume click');
    for (const [error, state] of [[{errCode: 20002}, 'cancelled'], [{errCode: 999}, 'failed'], [undefined, 'failed']]) {
      const failed = await fixture(target), request = failed.publish(); await ticks();
      failed.notes[0].fail(error); await request;
      assert.equal(failed.status.dataset.state, state); assert(!failed.button.disabled);
      failed.notes[0].success({}); await ticks(); assert(!failed.dailyGrowth().earned);
      assert.equal(failed.timers.size, 0);
    }
    const success = await fixture(target), request = success.publish(); await ticks();
    success.dispatch('window', 'blur'); success.dispatch('window', 'focus');
    assert.equal(success.status.dataset.state, 'confirming', 'focus fallback when visibility is not emitted');
    await success.advance(14999); success.notes[0].success({}); await request;
    assert(success.dailyGrowth().earned, 'delayed callback before deadline grants reward'); assert.equal(success.timers.size, 0);
    const max = await fixture(target), maxRequest = max.publish(); await ticks();
    await max.advance(180000); await maxRequest;
    assert.equal(max.status.dataset.state, 'timeout', 'hard ceiling without lifecycle events'); assert(!max.button.disabled);
    max.notes[0].success({}); await ticks(); assert(!max.dailyGrowth().earned);
    // Simulate a WebView suspending all timers in the background: check wall time on callback too.
    for (const returned of [false, true]) {
      const suspended = await fixture(target), waiting = suspended.publish(); await ticks();
      suspended.leave(); if (returned) suspended.back();
      suspended.jump(returned ? 15000 : 180000);
      suspended.notes[0].success({}); await waiting;
      assert.equal(suspended.status.dataset.state, 'timeout'); assert(!suspended.dailyGrowth().earned);
      assert.equal(suspended.timers.size, 0);
    }
    console.log(`PASS ${target} publish: loading, editing allowance, 15-second return deadline, 3-minute ceiling, delayed/cancel/failed callbacks, retry isolation, suspended timers and cleanup`);
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
