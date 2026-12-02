const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');

// The empty space must move outside the HUD/scene/controls group while the
// proportional scene and its world coordinates stay in their original position.
for (const [width, height] of [[320,568],[375,667],[360,800],[390,844],[412,915],[430,932]]) {
  for (const [safeTop, safeBottom] of [[0,0],[44,34],[59,34]]) {
    const t = harness();
    const properties = {};
    const controlsHeight = (height <= 670 ? 178 : Math.min(232, Math.max(190, height * .27))) + safeBottom;
    const basePlayTop = (height <= 670 ? 114 : 118) + safeTop;
    t.elements.get('#game').style.setProperty = (key,value) => { properties[key] = value; };
    t.elements.get('#controls').offsetHeight = controlsHeight;
    t.elements.get('#drivingHud').getBoundingClientRect = () => ({bottom:basePlayTop-8});
    t.setSize(width,height);
    for (let id=1;id<=t.levels.length;id++) {
      t.applyLevel(id);
      const map=t.makeMap(), layout=t.projectMap(map);
      const outerSpace=parseFloat(properties['--game-edge-space']);
      assert(outerSpace>=0);
      assert(Math.abs(layout.roadTop-layout.playTop-6)<.01,'HUD-to-scene gap stays compact');
      assert(Math.abs(layout.controlTop-(layout.roadTop+350*layout.scale)-6)<.01,'scene-to-controls gap stays compact');
      assert(Math.abs(layout.playTop-basePlayTop-outerSpace)<.01,'extra height goes above the content');
      assert(Math.abs(height-controlsHeight-layout.controlTop-outerSpace)<.01,'equal extra height goes below the controls');
      assert(layout.scale<=(width-12)/390+.001,'scene never stretches beyond its proportional width');
      const previousSceneTop=basePlayTop+(height-controlsHeight-basePlayTop-350*layout.scale)/2;
      assert(Math.abs(layout.roadTop-previousSceneTop)<.01,'packing keeps the scene position stable');
    }
  }
}
console.log('PASS packed layout: 6 sizes × 3 safe areas × 12 courses, compact middle gaps, balanced outer space, proportional/stable scene');

{
  const t=harness();
  t.setSize(320,568);
  t.elements.get('#controls').offsetHeight=212;
  t.elements.get('#drivingHud').getBoundingClientRect=()=>({bottom:205});
  const layout=t.projectMap(t.makeMap());
  assert(layout.playTop>=213,'HUD and safe area leave room for both header rows');
  assert(layout.roadTop>=213&&layout.scale>0,'the compact scene remains visible');
}
console.log('PASS short-screen HUD and safe area never overlap the scene');

(async () => {
  const capsule = {left:300, right:380, bottom:96, width:80, height:32};
  const back = {left:8, right:48, bottom:85, width:40, height:40};
  for (const [version, rect, expected] of [[9550000,capsule,102],[9550000,{...capsule,width:0},91],[9540000,capsule,91]]) {
    const t = harness({}, '', 'https:', null, {xhs:{
      launchOptions:{miniToolEnv:{buildVersion:version}},
      miniTool:{getWindowInfo(o) {
        o.success({windowHeight:844,safeArea:{top:44,bottom:810},menuButtons:{capsule:rect,back}});
      }}
    }});
    const game = t.elements.get('#game'), properties = {};
    game.getBoundingClientRect = () => ({left:0,right:390,width:390,height:844});
    game.style.setProperty = (key, value) => { properties[key] = value; };
    await t.initializeStorage();
    assert.equal(properties['--game-top-inset'], expected + 'px');
  }
  console.log('PASS native window geometry: full capsule, invalid capsule fallback, older client buttons');

  let viewportHeight = 844;
  let reportedHeight = 844;
  const t = harness({}, '', 'https:', null, { xhs: {
    launchOptions: { miniToolEnv: { buildVersion: 9550000 } },
    miniTool: { getWindowInfo(options) {
      options.success({ windowHeight: reportedHeight, safeArea: { top: 44, bottom: reportedHeight - 34 } });
    } }
  } });
  const game = t.elements.get('#game');
  const properties = new Map();
  game.getBoundingClientRect = () => ({ left: 0, right: 390, width: 390, height: viewportHeight });
  game.style.setProperty = (key, value) => properties.set(key, value);
  game.style.removeProperty = key => properties.delete(key);
  await t.initializeStorage();
  assert.equal(properties.get('--game-safe-bottom'), '34px');

  viewportHeight = 750;
  t.resize();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(properties.has('--game-top-inset'), false, 'stale native geometry clears on resize');
  assert.equal(properties.has('--game-safe-bottom'), false, 'a previous window height cannot replace the CSS fallback');

  reportedHeight = viewportHeight;
  t.dispatch('document', 'visibilitychange');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(properties.get('--game-safe-bottom'), '34px', 'returning to the tool refreshes the safe area');
  console.log('PASS native insets: stale resize results yield to CSS until the current geometry arrives');
})().catch(error => { console.error(error); process.exitCode = 1; });
