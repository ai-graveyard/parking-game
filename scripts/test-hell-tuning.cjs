const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
function setup(vehicle='car',mode='reverse',reducedMotion=false) {
 const t=harness({},'','https:',null,{reducedMotion});t.markIntroSeen();
 Object.assign(t.game,{journey:'free',vehicle,mode,difficulty:'hell'});t.resetGame(true);return t;
}
let geometry=0;
for(const size of [[320,568],[390,844],[430,932]]) for(const vehicle of ['car','van','truck']) for(const mode of ['reverse','parallel']) {
 const t=setup(vehicle,mode);t.setSize(...size);const g=t.game,v=t.vehicles[vehicle];
 for(const seed of [1,2,17,88,907]) {
  g.map={mode,vehicle,difficulty:'hell',levelId:null,seed};g.layout=t.projectMap(g.map);
  const l=g.layout,p=l.target,s=l.scale;
  const extraLength=mode==='parallel'?(vehicle==='truck'?16:16):10;
  const extraWidth=vehicle==='truck'?12:10;
  assert(Math.abs(p.halfLength*2/s-v.length-extraLength)<1e-8);
  assert(Math.abs(p.halfWidth*2/s-v.width-extraWidth)<1e-8);
  // Three units of lateral error previously missed the car/van bay; now it fits
  // while the actual neighboring vehicles and 2-degree judgement remain present.
  Object.assign(g.car,{x:p.cx+p.sx*3*s,y:p.cy+p.sy*3*s,angle:p.angle,speed:0});
  t.refreshParkStatus();assert(g.park.inside);assert(t.carFits(g.car.x,g.car.y,g.car.angle));
  const along=mode==='parallel'?6:3.5;
  Object.assign(g.car,{x:p.cx+p.fx*along*s,y:p.cy+p.fy*along*s});
  t.refreshParkStatus();assert(g.park.inside);assert(t.carFits(g.car.x,g.car.y,g.car.angle));
  for(const degrees of [1.99,2,2.01]) {
   Object.assign(g.car,{x:p.cx,y:p.cy,angle:p.angle+degrees*Math.PI/180});
   t.refreshParkStatus();assert.equal(g.park.aligned,degrees<2);
  }
  assert.equal(t.parkingRules().failOnContact,true);assert.equal(t.parkingRules().stableTime,1.5);
  assert.equal(JSON.stringify(l),JSON.stringify(t.projectMap(g.map)));
  geometry++;
 }
}
console.log('PASS hell micro-adjust space: '+geometry+' layouts; real lateral/longitudinal offsets fit, physical neighbors stay, strict 2 degrees and 1.5-second hold unchanged');
// Sample the entire swept body, not just the cab or endpoint. These ideal
// geometric maneuvers guard the turning apron; browser playtests verify inputs/time.
let truckTurns=0;
const truckMirrors=new Set();
for(const size of [[320,568],[390,844],[430,932]])for(const mode of ['reverse','parallel'])for(let seed=1;seed<=40;seed++) {
 const t=setup('truck',mode);t.setSize(...size);
 const map={vehicle:'truck',mode,difficulty:'hell',levelId:null,seed};
 const g=t.game,l=g.layout=t.projectMap(map),v=t.vehicles.truck,s=l.scale;
 assert(Math.abs((l.bounds.right-l.bounds.left)/s-512)<1e-8,'truck turning lot spans 512 usable world units');
 assert(Math.abs((l.bounds.bottom-l.bounds.top)/s-380)<1e-8);
 assert.equal(l.parkedCars.length,mode==='parallel'?1:2);
 for(const car of l.parkedCars) {
  assert.equal(car.length/s,128,'neighbors keep their full physical length');
  assert.equal(car.width/s,40,'neighbors keep their full physical width');
 }
 const mirrored=l.spawn.angle>1;truckMirrors.add(mirrored);
 let pose=Object.assign({},l.spawn);
 const move=function(distance,steer) {
  pose=t.advance(pose,-distance*s,steer,v,s);
  assert(t.carFits(pose.x,pose.y,pose.angle),mode+'/'+seed+': whole truck clears the complete maneuver');
 };
 const arc=function(degrees,steer) {
  let remaining=degrees*Math.PI/180*(v.length*v.wheelbase)/Math.tan(v.steer);
  while(remaining>1e-8) {const distance=Math.min(.5,remaining);move(distance,steer);remaining-=distance;}
 };
 arc(mode==='reverse'?90:48,mirrored?1:-1);
 if(mode==='parallel')arc(48,mirrored?-1:1);
 else {
  let remaining=(pose.y-l.target.cy)/s;
  while(remaining>1e-8) {const distance=Math.min(.5,remaining);move(distance,0);remaining-=distance;}
 }
 assert.equal(JSON.stringify(l),JSON.stringify(t.projectMap(map)),'same-map retry and resize never reroll the apron');
 truckTurns++;
}
assert.equal(truckMirrors.size,2);
console.log('PASS '+truckTurns+' truck hell swept-body paths: two subjects, both mirrors, 40 seeds, 3 viewports; full-size neighbors and narrow bays retained');
let skips=0;
for(const vehicle of ['car','van','truck'])for(const mode of ['reverse','parallel'])for(const reducedMotion of [false,true])for(const reason of ['contact','timeout'])for(const seconds of [0,1.05,1.6,2.7]) {
 const t=setup(vehicle,mode,reducedMotion),g=t.game;
 const map=JSON.stringify(g.map),layout=JSON.stringify(g.layout);
 t.dispatch('#skipFailureButton','click');assert.equal(g.state,'playing','skip cannot fail a live attempt');
 g.elapsed=3;g.timeLeft=g.timeLimit-3;
 if(reason==='contact')t.registerScrape(5*g.layout.scale);else t.failAssessment('timeout');
 assert.equal(g.state,'assessment');assert(!t.elements.get('#failureActions').hidden);
 assert(t.elements.get('#game').classList.contains('is-reviewing-failure'));
 for(let i=0;i<seconds*60;i++)t.updateAssessment(1/60);
 const contact=JSON.stringify(g.failureFx.contact),remaining=g.timeLeft,hits=g.hits,scrapes=g.scrapes;
 assert.equal(g.state,'assessment');t.dispatch('#skipFailureButton','click');
 assert.equal(g.state,'failed');assert(g.car.destroyed);assert(g.failureFx.impacted);assert.equal(g.failureFx.reviewLeft,0);
 assert(g.resultRecorded);assert.equal(g.lastRun.success,false);assert.equal(g.lastRun.failureReason,reason);
 assert.equal(g.timeLeft,remaining);assert.equal(g.hits,hits);assert.equal(g.scrapes,scrapes);
 assert.equal(JSON.stringify(g.failureFx.contact),contact);
 assert.equal(JSON.stringify(g.map),map);assert.equal(JSON.stringify(g.layout),layout);
 assert(t.elements.get('#failureActions').hidden);assert(!t.elements.get('#game').classList.contains('is-reviewing-failure'));
 assert(t.elements.get('#resultOverlay').classList.contains('is-visible'));
 const saved=JSON.stringify(t.data);
 for(let i=0;i<3;i++)t.dispatch('#skipFailureButton','click');
 for(let i=0;i<420;i++)t.updateAssessment(1/60);
 assert.equal(JSON.stringify(t.data),saved,'double taps and an old animation update cannot record another attempt');
 if(reason==='contact') {
  assert(!t.elements.get('#reviewContactButton').hidden);
  t.closeResultDialog();t.dispatch('#sceneReturnButton','click');assert.equal(JSON.stringify(t.data),saved);
 }
 t.dispatch('#restartButton','click');assert.equal(g.state,'playing');assert.equal(JSON.stringify(g.map),map);
 assert.equal(g.failureFx,null);assert(!g.car.destroyed);assert.equal(g.hits,0);assert.equal(g.scrapes,0);assert.equal(g.timeLeft,g.timeLimit);
 assert(t.elements.get('#failureActions').hidden);skips++;
}
for(const journey of ['free','campaign']) {
 const t=setup();t.game.journey=journey;t.game.difficulty='hard';
 if(journey==='campaign')t.applyLevel(1);
 t.resetGame(true);t.failAssessment('timeout');assert(t.elements.get('#failureActions').hidden);
 t.dispatch('#skipFailureButton','click');assert.equal(t.game.state,'assessment','skip is scoped to hell');
}
console.log('PASS '+skips+' skip-animation cases: contact/timeout, all phases, reduced motion, faithful failure result, one record, contact review, same-map retry, no skip outside hell');
