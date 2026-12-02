const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
const currentKey = 'parking-game.campaign.v3';
const legacyKey = 'parking-game.campaign.v2';
const legacyIds = [1,2,3,6,19,20,9,10,21,13,15,24];
const record = (time, stars = 2) => ({clears:2, plays:3, bestTime:time, bestStars:stars});
const legacy = Object.fromEntries(Array.from({length:24}, (_,i) => [i+1,record(30+i)]));
const original = JSON.stringify(legacy);

const local = harness({[legacyKey]:original});
assert.equal(local.levels.length,12);
assert.deepEqual(Array.from(local.sandbox.window.ParkingChallenges.chapters),['基础入门','街道实战','小货车','大卡车']);
for (const [index, id] of legacyIds.entries()) {
  const level = local.levels[index];
  assert.equal(level.id,index+1);
  assert.equal(level.legacyId,id);
  assert.equal(level.chapter,Math.floor(index/3));
  assert.equal(level.seed,40400+(id-1)*997,'numbering cannot change original geometry');
  assert.equal(local.getProgress()[index+1].bestTime,legacy[id].bestTime,'scores follow mission identity');
}
assert.equal(Object.keys(local.getProgress()).length,12,'retired courses do not inflate progress');
local.commitRun({levelId:4,success:true,netTime:20,stars:3});
assert.equal(local.data[legacyKey],original,'the original save remains recoverable');
const reloaded = harness(local.data);
assert.equal(reloaded.getProgress()[4].bestTime,20);
assert.equal(reloaded.getProgress()[4].clears,3,'migration merges best records without adding clears twice');
const unrelated = harness({[legacyKey]:JSON.stringify({4:record(10),12:record(11),16:record(12)})});
assert.equal(Object.keys(unrelated.getProgress()).length,0,'retired IDs never unlock a different mission');
console.log('PASS curriculum: four chapters of three, stable geometry seeds, local migration, retired IDs, reload and original-save preservation');

function nativeFixture({current=null, failLegacy=false}={}) {
  const native = {[legacyKey]:original};
  if (current !== null) native[currentKey] = current;
  const writes=[];
  const state={failLegacy};
  const t=harness({},'', 'https:',null,{xhs:{launchOptions:{miniToolEnv:{buildVersion:9500000}},miniTool:{
    getStorage(o) { if(state.failLegacy && o.key===legacyKey)o.fail(new Error('legacy read failed')); else o.success({data:native[o.key]||null}); },
    setStorage(o) { writes.push(o.key); native[o.key]=o.data; o.success({errMsg:'setStorage:ok'}); },
  }}});
  return {...t,native,writes,state};
}
(async()=>{
  const native=nativeFixture();await native.initializeStorage();await native.persistGrowth();
  assert.equal(native.getProgress()[12].bestTime,legacy[24].bestTime);
  assert.equal(JSON.parse(native.native[currentKey])[9].bestTime,legacy[21].bestTime);
  assert.equal(native.native[legacyKey],original);assert(!native.writes.includes(legacyKey));
  const failed=nativeFixture({failLegacy:true});await failed.initializeStorage();
  failed.commitRun({levelId:4,success:true,netTime:20,stars:3});await failed.persistGrowth();
  assert(!failed.writes.includes(currentKey),'failed migration cannot write an incomplete replacement');
  assert.equal(failed.native[legacyKey],original);
  failed.state.failLegacy=false;
  failed.commitRun({levelId:5,success:true,netTime:22,stars:3});await failed.persistGrowth();
  assert.equal(JSON.parse(failed.native[currentKey])[4].bestTime,20,'session progress survives migration retry');
  assert.equal(JSON.parse(failed.native[currentKey])[12].bestTime,legacy[24].bestTime);
  const existing=nativeFixture({current:JSON.stringify({4:record(15,3)}),failLegacy:true});
  await existing.initializeStorage();await existing.persistGrowth();
  assert.equal(existing.getProgress()[4].bestTime,15,'a current native save does not depend on the old key');
  assert.equal(Object.keys(existing.getProgress()).length,1,'a migrated native save is not reimported');
  console.log('PASS native curriculum migration: identity mapping, new-key writes, old-key preservation, failed-read protection, retry/session merge and existing-v3 isolation');
})().catch(e=>{console.error(e);process.exitCode=1;});
