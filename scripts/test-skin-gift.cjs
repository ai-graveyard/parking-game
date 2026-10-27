const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
const skinKey = 'parking-game.skins.v1';
const watchdog = setTimeout(() => { console.error('Entry gift tests stalled'); process.exit(1); }, 15000);
function fixture({ status = 0, version = 9510000, initial = {}, queryError = false, holdQuery = false, storageError = false } = {}) {
  const native = { ...initial }, calls = [], queries = [];
  let follow;
  const api = {
    getStorage: o => storageError ? o.fail({ errCode: 10002 }) : o.success({ data: native[o.key] || null }),
    setStorage: o => { if (storageError) o.fail({ errCode: 10002 }); else { native[o.key] = o.data; o.success({}); } },
    getFollowStatus: o => { calls.push('query'); if (holdQuery) queries.push(o); else if (queryError) o.fail({ errCode: 10002 }); else o.success({ follow_status: status }); },
    followAuthor: o => { calls.push('follow'); follow = o; },
  };
  const t = harness({}, '', 'https:', null, { xhs: { launchOptions: { miniToolEnv: { buildVersion: version } }, miniTool: api } });
  t.elements.get('#startOverlay').classList.add('is-visible');
  t.resetGame(false);
  return { ...t, native, calls, queries, setStatus: value => { status = value; }, get follow() { return follow; } };
}
const visible = t => t.elements.get('#skinGiftOverlay').classList.contains('is-visible');
(async () => {
  const first = fixture(); await first.initializeStorage();
  assert(visible(first), 'unfollowed visitors get the offer on entry');
  assert(!first.elements.get('#startOverlay').classList.contains('is-visible'));
  assert.equal(first.game.state, 'ready', 'offer never starts the timer');
  assert(!first.calls.includes('follow'), 'displaying the offer never follows automatically');
  assert.equal(first.elements.get('#claimSkinGiftLabel').textContent, '关注并领取');
  for (let id = 1; id <= 12; id++) assert(first.canPlayLevel(id));
  first.dispatch('#closeSkinGift', 'click');
  assert(!visible(first)); assert(first.elements.get('#startOverlay').classList.contains('is-visible'));
  assert.equal(first.game.state, 'ready'); assert(!first.getSkins().pandaUnlocked);
  await first.refreshFollowStatus(true); first.syncSetupUi();
  assert(!visible(first), 'closing suppresses repeat prompts within this visit');
  const nextVisit = fixture({ initial: first.native }); await nextVisit.initializeStorage();
  assert(visible(nextVisit), 'still-unfollowed users get the offer on the next entry');
  nextVisit.dispatch('#closeSkinGift', 'click'); assert(!visible(nextVisit), 'top-right close works');
  const escape = fixture(); await escape.initializeStorage();
  escape.dispatch('window', 'keydown', { key: 'Escape' }); assert(!visible(escape));
  for (const status of [1, 2, -1]) {
    const t = fixture({ status }); await t.initializeStorage();
    assert(!visible(t), 'followers, author and unknown status do not get an unfollowed offer');
    assert(!t.calls.includes('follow'));
  }
  for (const config of [{ version: 9500000 }, { queryError: true }]) {
    const t = fixture(config); await t.initializeStorage();
    assert(!visible(t), 'unsupported SDK / failed query keep normal play available');
  }
  const claim = fixture(); await claim.initializeStorage();
  const cancel = claim.claimPandaSkin(); await claim.claimPandaSkin();
  assert.equal(claim.calls.filter(x => x === 'follow').length, 1);
  claim.follow.fail({ errCode: 20002 }); await cancel;
  assert(visible(claim)); assert(!claim.getSkins().pandaUnlocked);
  assert.match(claim.elements.get('#skinGiftStatus').textContent, /取消/);
  const failed = claim.claimPandaSkin(); claim.follow.success({ follow_status: -1 }); await failed;
  assert(visible(claim)); assert(!claim.getSkins().pandaUnlocked);
  const success = claim.claimPandaSkin();
  for (let tick = 0; tick < 30 && claim.elements.get('#claimSkinGiftLabel').textContent !== '正在领取…'; tick++) await Promise.resolve();
  claim.follow.success({ follow_status: 1 }); await success;
  assert(!visible(claim)); assert.equal(claim.getSkins().selected, 'panda');
  assert.deepEqual(JSON.parse(claim.native[skinKey]), { pandaUnlocked: true, selected: 'panda' });
  const owned = fixture({ initial: { [skinKey]: JSON.stringify({ pandaUnlocked: true, selected: 'classic' }) } });
  await owned.initializeStorage(); assert(visible(owned), 'owned but unfollowed still gets the requested entry offer');
  const ownedClaim = owned.claimPandaSkin(); assert.equal(owned.calls.filter(x => x === 'follow').length, 1);
  owned.follow.success({ follow_status: 1 }); await ownedClaim;
  assert(!visible(owned)); assert.equal(owned.getSkins().selected, 'panda');
  const limited = fixture(); await limited.initializeStorage();
  const limit = limited.claimPandaSkin(); limited.follow.fail({ errCode: 15404 }); await limit;
  assert(visible(limited)); assert.match(limited.elements.get('#skinGiftStatus').textContent, /明天/);
  limited.dispatch('#closeSkinGift', 'click'); assert(!visible(limited));
  const changed = fixture(); await changed.initializeStorage(); changed.setStatus(1); await changed.refreshFollowStatus();
  assert(!visible(changed), 'a confirmed following status closes an already displayed offer');
  const delayed = fixture({ holdQuery: true }); const initializing = delayed.initializeStorage();
  for (let tick = 0; tick < 100 && !delayed.queries.length; tick++) await Promise.resolve();
  assert.equal(delayed.queries.length, 1);
  delayed.elements.get('#startOverlay').classList.remove('is-visible'); delayed.resetGame(true);
  delayed.queries[0].success({ follow_status: 0 }); await initializing;
  assert(!visible(delayed), 'late status does not interrupt driving');
  delayed.resetGame(false); delayed.elements.get('#startOverlay').classList.add('is-visible'); delayed.syncSetupUi();
  assert(visible(delayed), 'deferred offer appears when safely back at setup');
  console.log('PASS entry skin gift: every unfollowed entry, follower/author/unknown/old-client handling, close/Escape, no course gating, verified claim, duplicates/cancel/failure/rate limit, owned-but-unfollowed, foreground status change and late-query driving safety');
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => clearTimeout(watchdog));
