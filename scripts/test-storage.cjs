const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');

const campaignKey = 'parking-game.campaign.v3';
const freeKey = 'parking-game.free.v2';
const growthKey = 'parking-game.growth.v1';
const saved = { clears: 5, plays: 7, bestStars: 3, bestTime: 20 };
function fixture({ initial = {}, local = {}, failing = [], heldKey = '', browserStore, discardKey = '', missingData = null } = {}) {
  const native = { ...initial };
  const failures = new Set(failing);
  const writes = [];
  const held = [];
  const api = {
    getStorage(options) {
      if (failures.has(options.key)) options.fail(new Error('transient native read failure'));
      else if (options.key === heldKey) held.push(options);
      else options.success({ data: native[options.key] ?? missingData });
    },
    setStorage(options) {
      writes.push(options.key);
      if (options.key !== discardKey) native[options.key] = options.data;
      options.success({errMsg:'setStorage:ok'});
    },
  };
  const t = harness(local, '', 'https:', null, {
    xhs: { launchOptions: { miniToolEnv: { buildVersion: 9500000 } }, miniTool: api },
    browserStore,
  });
  return { ...t, native, failures, writes, held };
}
const success = id => ({ levelId: id, success: true, netTime: 30, stars: 2 });
async function ticks() { for (let i = 0; i < 20; i++) await Promise.resolve(); }
// persistGrowth returns the serialized native write queue, including earlier record writes.
async function flush(t) { await t.persistGrowth(); }

(async () => {
  const accesses = [];
  const forbiddenStore = {
    getItem(k) { accesses.push(['read', k]); return null; },
    setItem(k) { accesses.push(['write', k]); },
  };
  const opts = buildVersion => ({miniToolEnv:{buildVersion}});
  for (const xhs of [null, {miniTool:{}}, {launchOptions:opts('9450000.0'),miniTool:{}},
      {launchOptions:opts('1'),miniTool:{}}, {launchOptions:opts(9450000)},
      {launchOptions:opts(9500000),miniTool:{}}, {miniTool:{getLaunchOptions:o=>o.fail({})}}]) {
    const t = harness({}, '', 'https:', null, {xhs, browserStore:forbiddenStore});
    await t.initializeStorage();
    t.markIntroSeen();
    t.commitRun(success(1));
    assert.equal(t.getProgress()[1].clears, 1, 'session remains playable');
    assert.deepEqual(accesses, [], 'unknown/unsupported SDK cannot read or write browser storage');
  }
  const old = harness({}, '', 'https:', null, {xhs:{miniTool:{getLaunchOptions:o=>o.success(opts('9450001'))}}});
  await old.initializeStorage();
  old.markIntroSeen();
  assert.equal(JSON.parse(old.data['parking-game.intro.v1']), '1', 'confirmed old client retains compatibility storage');

  const marker = 'parking-game.browser-migration.v1';
  const ios = fixture({ missingData: '' });
  await ios.initializeStorage();
  ios.commitRun(success(1));
  await flush(ios);
  assert.equal(ios.native[marker], 'true', 'iOS empty-string response means the key is absent');
  assert.equal(JSON.parse(ios.native[campaignKey])[1].clears, 1, 'a fresh iOS install can save its first clear');
  const note = {'parking-game.intro.v1':'1', [freeKey]:JSON.stringify({'car:reverse:easy':saved})};
  const upgraded = fixture({local:note});
  await upgraded.initializeStorage();
  assert.equal(JSON.parse(upgraded.native[freeKey])['car:reverse:easy'].bestTime, 20);
  assert.equal(upgraded.native[marker], 'true');
  assert.deepEqual(upgraded.data, note, 'migration keeps original saves intact');
  const again = fixture({initial:upgraded.native, browserStore:forbiddenStore});
  await again.initializeStorage();
  assert.deepEqual(accesses, [], 'confirmed migration never visits historical browser storage again');
  const droppedWrite = fixture({local:note, discardKey:freeKey});
  await droppedWrite.initializeStorage();
  assert.equal(droppedWrite.native[marker], undefined, 'a mismatched read-back cannot complete migration');
  const retryDropped = fixture({initial:droppedWrite.native});
  await retryDropped.initializeStorage();
  assert.equal(JSON.parse(retryDropped.native[freeKey])['car:reverse:easy'].bestTime, 20, 'interrupted migration retries even when browser data was cleared');
  assert.equal(retryDropped.native[marker], 'true');
  const newer = JSON.stringify({'car:reverse:easy':{...saved,bestTime:12}});
  const conflict = fixture({initial:{...droppedWrite.native,[freeKey]:newer},local:note});
  await conflict.initializeStorage();
  assert.equal(conflict.native[freeKey], newer, 'unexpected native data is never overwritten with stale browser data');
  assert.equal(conflict.native[marker], undefined, 'a persistent mismatch cannot silently complete on restart');
  conflict.game.journey = 'free';
  Object.assign(conflict.game, {vehicle:'car', mode:'reverse', difficulty:'easy'});
  assert.equal(conflict.recordFor('reverse', 'easy').bestTime, 12);
  conflict.commitRun({vehicle:'car',mode:'reverse',difficulty:'easy',success:false});
  await flush(conflict);
  const continued = JSON.parse(conflict.native[freeKey])['car:reverse:easy'];
  assert.equal(continued.bestTime, 12, 'a newer native score remains the starting point');
  assert.equal(continued.plays, saved.plays + 1, 'the next play can save after the native conflict');
  assert.equal(conflict.native[marker], 'true', 'a verified new user save resolves the conflict');
  assert.equal(conflict.data[freeKey], note[freeKey], 'the original browser copy remains intact');
  const damaged = fixture({local:{[freeKey]:'{"car:reverse:easy":"damaged"}'}});
  await damaged.initializeStorage();
  assert.equal(damaged.native[freeKey], undefined);
  assert.equal(damaged.native[marker], undefined, 'malformed history is preserved for retry');
  const refused = fixture({failing:[marker], browserStore:forbiddenStore});
  await refused.initializeStorage();
  assert.deepEqual(accesses, [], 'a failed native read never enables a browser storage fallback');
  console.log('PASS storage contract: unknown, malformed, missing and old versions; retryable verified migration and preserved legacy data');

  const isolated = fixture({ initial: { [campaignKey]: JSON.stringify({ 12: saved }) }, failing: [growthKey] });
  await isolated.initializeStorage();
  assert.equal(isolated.getProgress()[12].bestStars, 3, 'one failed key does not skip other native records');
  isolated.commitRun(success(1));
  await flush(isolated);
  assert.deepEqual(JSON.parse(isolated.native[campaignKey])[12], saved, 'unrelated read failure preserves earned records');
  assert.equal(JSON.parse(isolated.native[campaignKey])[1].clears, 1);

  const retry = fixture({ initial: { [campaignKey]: JSON.stringify({ 12: saved }) }, failing: [campaignKey] });
  const original = retry.native[campaignKey];
  await retry.initializeStorage();
  await flush(retry);
  retry.commitRun(success(1));
  await flush(retry);
  assert.equal(retry.native[campaignKey], original, 'a key that cannot be read must never be overwritten');
  assert(!retry.writes.includes(campaignKey));
  retry.failures.delete(campaignKey);
  retry.commitRun(success(2));
  await flush(retry);
  const recovered = JSON.parse(retry.native[campaignKey]);
  assert.deepEqual(recovered[12], saved, 'retry merges native data before saving');
  assert.equal(recovered[1].clears, 1, 'unsaved session records survive until the retry');
  assert.equal(recovered[2].clears, 1);

  const corrupt = fixture({ initial: { [campaignKey]: '{invalid JSON' } });
  await corrupt.initializeStorage();
  corrupt.commitRun(success(1));
  await flush(corrupt);
  assert.equal(corrupt.native[campaignKey], '{invalid JSON', 'unparseable native data is preserved for recovery');

  const delayed = fixture({ initial: { [campaignKey]: JSON.stringify({ 12: saved }) }, heldKey: campaignKey });
  const initializing = delayed.initializeStorage();
  await ticks();
  assert.equal(delayed.held.length, 1);
  delayed.commitRun(success(1));
  await ticks();
  assert.equal(delayed.held.length, 1, 'initialization and a pending save share the same read');
  delayed.held[0].success({ data: delayed.native[campaignKey] });
  await initializing;
  await flush(delayed);
  const merged = JSON.parse(delayed.native[campaignKey]);
  assert.equal(merged[1].clears, 1);
  assert.deepEqual(merged[12], saved, 'finishing a run during native loading preserves both record sets');

  const combo = 'car:reverse:easy';
  const stale = { clears: 1, plays: 2, bestStars: 1, bestTime: 50 };
  const migrated = fixture({ initial: { [freeKey]: JSON.stringify({ [combo]: saved }) }, local: { [freeKey]: JSON.stringify({ [combo]: stale }) } });
  await migrated.initializeStorage();
  migrated.game.journey = 'free';
  Object.assign(migrated.game, { vehicle: 'car', mode: 'reverse', difficulty: 'easy' });
  assert.equal(migrated.recordFor('reverse', 'easy').bestTime, 20, 'stale browser data cannot replace a better native free record');
  migrated.commitRun({ vehicle: 'car', mode: 'reverse', difficulty: 'easy', success: false });
  await flush(migrated);
  assert.equal(JSON.parse(migrated.native[freeKey])[combo].bestStars, 3);
  assert.equal(JSON.parse(migrated.native[freeKey])[combo].plays, 8);

  const setupKey = 'parking-game.challenge-setup.v1';
  const choice = { vehicle: 'truck', mode: 'parallel', difficulty: 'hell' };
  const preferences = fixture({ initial: { [setupKey]: JSON.stringify(choice) } });
  await preferences.initializeStorage(); preferences.game.journey = 'free'; preferences.applyChallengePreference();
  for (const key of Object.keys(choice)) assert.equal(preferences.game[key], choice[key], 'native preference restored: ' + key);
  Object.assign(preferences.game, {vehicle:'van',mode:'reverse',difficulty:'hard'}); preferences.rememberChallengePreference(); await flush(preferences);
  const savedChoice = JSON.parse(preferences.native[setupKey]); assert.equal(savedChoice.vehicle,'van'); assert.equal(savedChoice.difficulty,'hard');
  const restoredChoice = harness({[setupKey]: JSON.stringify(savedChoice)}); restoredChoice.applyChallengePreference(); assert.equal(restoredChoice.game.vehicle,'van'); assert.equal(restoredChoice.game.mode,'reverse');
  const delayedPreference = fixture({initial:{[setupKey]:JSON.stringify(choice)},heldKey:setupKey});
  const initializingPreference = delayedPreference.initializeStorage(); for (let i=0; i<5 && !delayedPreference.held.length; i++) await ticks();
  assert.equal(delayedPreference.held.length,1);
  delayedPreference.game.journey='free'; Object.assign(delayedPreference.game,{vehicle:'car',mode:'reverse',difficulty:'easy'}); delayedPreference.rememberChallengePreference();
  delayedPreference.held[0].success({data:JSON.stringify(choice)}); await initializingPreference; await flush(delayedPreference);
  assert.equal(delayedPreference.game.vehicle,'car','late native read never replaces a new user selection'); assert.equal(JSON.parse(delayedPreference.native[setupKey]).vehicle,'car');
  const invalidChoice=harness({[setupKey]:JSON.stringify({vehicle:'unknown',mode:'unknown',difficulty:'unknown'})}); invalidChoice.applyChallengePreference(); assert.equal(invalidChoice.game.vehicle,'car'); assert.equal(invalidChoice.game.mode,'reverse'); assert.equal(invalidChoice.game.difficulty,'easy');
  console.log('PASS challenge preferences: native/browser reload, new selections win over late native reads, malformed preference fallback');

  console.log('PASS storage: isolated read failures, no unread/corrupt overwrite, retry recovery, concurrent initialization and save, stale browser/native free-record merge');
})().catch(error => { console.error(error); process.exitCode = 1; });
