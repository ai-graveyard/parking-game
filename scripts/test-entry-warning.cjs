const assert = require('node:assert/strict');
const harness=require('./game-harness.cjs');
function check(t,label) {
 const g=t.game, l=g.layout, target=l.parkingTarget;
 g.guide.active=false; g.stage='park'; g.reverseEntered=false;
 Object.assign(g.car,{x:target.cx,y:target.cy,angle:target.angle,speed:0});
 t.refreshParkStatus(); t.update(0,0);
 assert(g.park.inside && g.park.aligned && g.park.stopped,label+' satisfies physical parking conditions');
 assert.equal(g.state,'playing',label+' does not finish on invalid entry');
 assert.equal(t.elements.get('#missionText').textContent,'车头先入无效！驶出后车尾倒入');
 assert(t.elements.get('#mission').classList.contains('is-entry-warning'));
 assert(!t.elements.get('#mission').classList.contains('is-aligning'),'red message takes precedence over angle feedback');
 g.reverseEntered=true;t.update(0,0);
 assert(!t.elements.get('#mission').classList.contains('is-entry-warning'),'clears for valid entry');
 g.reverseEntered=false;g.stage='exit';t.update(0,0);
 assert(!t.elements.get('#mission').classList.contains('is-entry-warning'),'exit stage does not require reverse entry');
}
for(let id=1;id<=12;id++) { const t=harness();t.markIntroSeen();t.applyLevel(id);t.resetGame(true);check(t,'level '+id); }
for(const difficulty of ['easy','hard','hell']) {
 const t=harness();t.markIntroSeen();Object.assign(t.game,{journey:'free',vehicle:'car',mode:'parallel',difficulty});t.resetGame(true);check(t,difficulty);
}
console.log('PASS red entry warning: 12 levels, easy/hard/hell and exit/valid-entry clearing');
