const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
const watchdog = setTimeout(() => { console.error('Entry gift tests stalled'); process.exit(1); }, 15000);
function fixture({ status = 0, version = 9510000, initial = {}, holdQuery = false, storageError = false } = {}) {
  const native = { ...initial }, calls = [], queries = [];
  const api = {
    getStorage: o => storageError ? o.fail({ errCode: 10002 }) : o.success({ data: native[o.key] || null }),
    setStorage: o => { if (storageError) o.fail({ errCode: 10002 }); else { native[o.key] = o.data; o.success({errMsg:"setStorage:ok"}); } },
    getFollowStatus: o => { calls.push('query'); if (holdQuery) queries.push(o); else o.success({ follow_status: status }); },
    followAuthor: () => { calls.push('follow'); throw Error('unexpected follow dialog'); },
  };
  const t = harness({}, '', 'https:', null, { xhs: { launchOptions: { miniToolEnv: { buildVersion: version } }, miniTool: api } });
  t.elements.get('#startOverlay').classList.add('is-visible');
  t.resetGame(false);
  return { ...t, native, calls, queries, setStatus: value => { status = value; } };
}
const visible = t => t.elements.get('#skinGiftOverlay').classList.contains('is-visible');
const resultCard = t => t.elements.get('#resultSkinGift');
const settle = () => new Promise(resolve => setImmediate(resolve));
function finishRun(t) {
  t.markIntroSeen(); t.applyLevel(1); t.resetGame(true);
  t.game.state = 'success'; t.showResult(true);
}
(async () => {
  const first = fixture(); await first.initializeStorage();
  assert(!visible(first) && !first.elements.get('#garageGiftHint').hidden, 'unclaimed gift is an inline garage hint');
  assert.equal(first.calls.length, 0, 'opening the local gift does not query or follow');
  first.renderSkins();
  assert(!visible(first), 'closing the gift keeps it closed on lobby updates');
  for (const status of [1, 2]) {
    const returning = fixture({status});
    await returning.initializeStorage();
    assert(!visible(returning) && !returning.elements.get('#garageGiftHint').hidden);
    finishRun(returning);
    await settle();
    assert(resultCard(returning).hidden, 'followers and the author never see the result offer');
    returning.resetGame(false);
    returning.elements.get('#startOverlay').classList.add('is-visible');
    await returning.openSkins();
    await returning.claimChampionSkin();
    assert(!visible(returning) && returning.getSkins().championUnlocked && returning.elements.get('#garageGiftHint').hidden);
  }
  const away = fixture();
  away.elements.get('#clubHome').hidden = true;
  await away.initializeStorage();
  assert(!visible(away), 'a late ownership read cannot interrupt another screen');
  for (let id = 1; id <= 12; id++) assert(first.canPlayLevel(id));
  first.markIntroSeen(); first.applyLevel(1); first.resetGame(true);
  assert(!visible(first));
  first.game.state = 'success'; first.showResult(true);
  assert(!visible(first), 'results keep next level and retry accessible');
  assert(resultCard(first).hidden, 'hidden until this result gets a confirmed status');
  await settle();
  assert(!first.elements.get('#resultSkinGift').hidden);
  first.dispatch('#resultSkinGift', 'click'); assert(visible(first));
  first.dispatch('window', 'keydown', {key: 'Escape'}); assert(!visible(first));
  assert(first.elements.get('#resultOverlay').classList.contains('is-visible'));
  first.dispatch('#resultSkinGift', 'click');
  assert(!first.elements.get('#giftFollowCue').hidden);
  await first.claimChampionSkin(); assert(visible(first));
  assert.match(first.elements.get('#skinGiftStatus').textContent,/更多/);
  first.setStatus(1);
  first.dispatch('document', 'visibilitychange'); await settle();
  assert(first.elements.get('#giftFollowCue').hidden);
  assert.equal(first.elements.get('#claimSkinGiftLabel').textContent, '领取并使用');
  await first.claimChampionSkin(); assert(!visible(first));
  assert(first.elements.get('#resultSkinGift').hidden);
  assert.equal(first.getSkins().selected,'champion');
  assert(!first.calls.includes('follow'), 'never opens the retired native dialog');
  for (const config of [{initial:first.native},{version:9500000},{storageError:true}]) {
    const t = fixture(config); await t.initializeStorage();
    finishRun(t); await settle();
    assert(!visible(t) && t.elements.get('#garageGiftHint').hidden); assert(t.elements.get('#resultSkinGift').hidden);
    assert.equal(t.calls.length,0,'no status query when ownership is already claimed or cannot be verified');
  }
  const informational = fixture();
  delete informational.sandbox.window.xhs.miniTool.getFollowStatus;
  await informational.initializeStorage();
  finishRun(informational); await settle();
  assert(resultCard(informational).hidden, 'no status API');
  assert(!visible(informational) && !informational.elements.get('#garageGiftHint').hidden);
  assert.match(informational.elements.get('#skinGiftStatus').textContent, /暂时无法核验/);
  const stale = fixture({holdQuery:true});
  await stale.initializeStorage();
  finishRun(stale);
  stale.sandbox.document.hidden = true;
  stale.dispatch('document', 'visibilitychange');
  stale.sandbox.document.hidden = false;
  stale.dispatch('document', 'visibilitychange');
  stale.queries[1].success({follow_status:1}); await settle();
  stale.queries[0].success({follow_status:0}); await settle();
  assert(resultCard(stale).hidden, 'a pre-background response cannot override the latest status');
  for (const response of [{follow_status:'0'}, {follow_status:1, supported:false}, {follow_status:0, errCode:10002}, {follow_status:0, errMsg:'getFollowStatus:fail'}, {}, {follow_status:-1}, null, {follow_status:0}]) {
    stale.dispatch('document', 'visibilitychange');
    assert(resultCard(stale).hidden, 'a pending refresh hides the card');
    const req = stale.queries[stale.queries.length - 1];
    if (response) req.success(response); else req.fail({errCode:10002});
    await settle();
    assert.equal(resultCard(stale).hidden, !response || !!response.errCode || !!response.errMsg || response.follow_status !== 0);
  }
  stale.dispatch('#resultSkinGift','click');
  const retry = stale.claimChampionSkin();
  stale.queries[stale.queries.length-1].fail({errCode:10002});
  await retry; stale.dismissSkinGift();
  assert(resultCard(stale).hidden, 'a failed claim verification also hides a previously confirmed offer');
  const timedOut = fixture({holdQuery:true});
  await timedOut.initializeStorage();
  let expireQuery;
  timedOut.sandbox.setTimeout = (callback, delay) => {
    if (delay === 6000) { expireQuery = callback; return; }
    return setTimeout(callback, delay);
  };
  finishRun(timedOut);
  expireQuery();
  await settle();
  timedOut.queries[0].success({follow_status:0});
  await settle();
  assert(resultCard(timedOut).hidden, 'an unfollowed response received after timeout cannot reveal the card');
  const pending = fixture({holdQuery:true}); await pending.initializeStorage();
  pending.resetGame(false);
  const open = pending.openSkins(); pending.queries[0].success({follow_status:0}); await open;
  const claim = pending.claimChampionSkin(); await pending.claimChampionSkin();
  assert.equal(pending.queries.length,2,'one in-flight verification');
  pending.queries[1].fail({errCode:10002}); await claim;
  assert(!pending.getSkins().championUnlocked);
  for (const failure of [{supported:false}, {errCode:10002}, {errMsg:'getFollowStatus:fail'}]) {
    const retryClaim = pending.claimChampionSkin();
    pending.queries[pending.queries.length - 1].success({...failure, follow_status:1});
    await retryClaim;
    assert(!pending.getSkins().championUnlocked, 'an error envelope cannot grant a reward');
  }
  console.log('PASS lobby gift: inline garage hint, unobstructed lobby, claimed owner suppression, result open/return, verified claim, failed query, ownership, old clients and duplicate taps');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => clearTimeout(watchdog));
