const assert=require('node:assert/strict');
const harness=require('./game-harness.cjs');
const text=[];const arcs=[];const noop=()=>{};
const paint=new Proxy({measureText:value=>({width:String(value).length*11}),createPattern:()=>({}),createLinearGradient:()=>({addColorStop:noop}),fillText:value=>text.push(String(value)),arc:(...args)=>arcs.push(args)}, {get:(o,k)=>k in o?o[k]:noop});
function setup(vehicle='car',mode='reverse',difficulty='hell') {
 const t=harness({},'','https:',paint);t.markIntroSeen();Object.assign(t.game,{journey:'free',vehicle,mode,difficulty});t.resetGame(true);return t;
}
for(const vehicle of ['car','van','truck'])for(const mode of ['reverse','parallel']){
 const t=setup(vehicle,mode),g=t.game,p=g.layout.target;
 Object.assign(g.car,{x:p.cx,y:p.cy,speed:0});g.reverseEntered=true;g.lastParkingOverlap=true;
 for(const [degrees,aligned,phrase] of [[7.4,false,'右偏'],[-7.4,false,'左偏'],[1.999,true,'1.9°'],[2-1e-9,false,'2.0°'],[2,false,'2.0°'],[-2,false,'2.0°'],[180,false,'反向']]){
  g.car.angle=p.angle+degrees*Math.PI/180+2*Math.PI;t.input.steer=-.8;t.refreshParkStatus();t.update(0,0);
  const state=t.hellAlignmentState();assert(state);assert.equal(state.aligned,aligned);assert.equal(state.aligned,g.park.aligned);assert(state.value.includes(phrase));
  assert.equal(t.elements.get('#hellAlignment').hidden,false);
  assert.equal(t.elements.get('#hellAlignment').classList.contains('is-aligned'),aligned);
  assert(t.elements.get('#mission').classList.contains('is-aligning'));
 }
 g.car.x+=1000;t.update(0,0);assert(t.elements.get('#hellAlignment').hidden);assert(!t.elements.get('#mission').classList.contains('is-aligning'));
 g.car.x=p.cx;g.guide.active=true;t.update(0,0);assert(t.elements.get('#hellAlignment').hidden);
 g.guide.active=false;g.difficulty='hard';t.update(0,0);assert(t.elements.get('#hellAlignment').hidden);
}
console.log('PASS heading feedback: six setups, signed body error independent of wheel input, wraparound, strict 2-degree boundary, correct rounding, near/far/tutorial/ordinary visibility');

for(const vehicle of ['car','van','truck']) {
 const t=setup(vehicle),g=t.game,l=g.layout,s=l.scale,originalMap=JSON.stringify(g.map),originalLayout=JSON.stringify(l);
 const x=l.ox+195*s,y=l.oy+270*s;
 l.parkedCars=[];l.obstacles=[{x:x+l.carLength*.48+5*s+.02*s,y,w:10*s,h:120*s,angle:0,type:'wall',label:'隔离带'}];
 Object.assign(g.car,{x,y,angle:0,speed:5*s});t.updatePlaying(1/60);t.update(0,0);
 assert.equal(g.state,'assessment');const fx=g.failureFx,c=fx.contact;
 assert.equal(c.label,'隔离带');assert.equal(c.part,'车头');assert(c.remaining>0);assert.equal(g.timeLeft,c.remaining);
 assert.equal(t.elements.get('#timerLabel').textContent,'接触时剩余');
 t.updateAssessment(.4);assert.equal(fx.age,0);assert(!g.car.destroyed,'initial review holds the undamaged contact scene');
 t.updateAssessment(.46);assert(fx.age>0&&fx.age<.02);
 for(let i=0;i<420;i++)t.update(1/60,i*1000/60);
 assert.equal(g.state,'failed');assert.match(t.elements.get('#contactSummary').textContent,/车头 · 隔离带/);
 assert(!t.elements.get('#reviewContactButton').hidden);assert(!t.elements.get('#hellNewMapButton').hidden);
 const saved=JSON.stringify(t.data),fixed=JSON.stringify(c);
 t.elements.get('#game').getBoundingClientRect=()=>({left:0,top:0,width:320,height:568});t.resize();
 assert.equal(JSON.stringify(fx.contact),fixed,'world contact and frozen car pose survive resizing');
 arcs.length=0;t.drawFailureContact();assert(arcs.some(a=>Math.abs(a[0]-(g.layout.ox+c.x*g.layout.scale))<1e-8&&Math.abs(a[1]-(g.layout.oy+c.y*g.layout.scale))<1e-8),'marker projects its saved world point');
 t.closeResultDialog();text.length=0;t.draw();assert(text.some(value=>value.includes('车头接触隔离带')));
 assert(!text.some(value=>value.includes('考核不通过')),'review renders the frozen contact scene without the weight stamp');
 assert(g.car.destroyed,'viewing the scene does not restore the actual failed run');
 t.dispatch('#sceneReturnButton','click');assert.equal(JSON.stringify(t.data),saved,'reviewing does not duplicate results');
 t.elements.get('#game').getBoundingClientRect=()=>({left:0,top:0,width:390,height:844});t.resize();
 t.dispatch('#restartButton','click');assert.equal(g.state,'playing');assert.equal(JSON.stringify(g.map),originalMap);
 assert.equal(JSON.stringify(g.layout),originalLayout,'retry restores the exact original scene, including neighbor colors and cones');
 assert.equal(g.failureFx,null);assert.equal(g.hits,0);assert.equal(g.elapsed,0);assert.equal(g.timeLeft,g.timeLimit);
 t.pauseGame();const seed=g.map.seed;t.dispatch('#pauseRestartButton','click');assert.equal(g.map.seed,seed,'pause restart also keeps the scene');
 const random=t.sandbox.Math.random;try{t.sandbox.Math.random=()=>.25;t.dispatch('#hellNewMapButton','click');}finally{t.sandbox.Math.random=random;}
 assert.equal(g.map.seed,Math.floor(.25*0xffffffff));assert.notEqual(g.map.seed,seed,'a separate action still offers a fresh scene');
}
console.log('PASS contact/retry feedback: real low-speed collisions, named contact/body part, frozen pre-impact review, remaining clock, resize, intact review rendering, no duplicated results, exact retries, pause retry and explicit new map');

// Drive into a wall at different distances. Match each selectable frame against
// a pose from the actual run, including runs too short for one earlier frame.
for (const gap of [.02, 5, 65]) {
 const t=setup(),g=t.game,l=g.layout,s=l.scale,x=l.ox+160*s,y=l.oy+260*s;
 l.parkedCars=[];
 l.obstacles=[{x:x+(gap+5)*s+l.carLength*.48,y,w:10*s,h:100*s,angle:0,type:'wall',label:'隔离带'}];
 Object.assign(g.car,{x,y,angle:0,speed:12*s});
 t.input.gas=true;
 const trace=[];
 for(let i=0;i<180 && g.state==='playing';i++){
  trace.push({at:g.elapsed,carX:(g.car.x-l.ox)/s,carY:(g.car.y-l.oy)/s,angle:g.car.angle});
  t.updatePlaying(1/60);
 }
 assert.equal(g.state,'assessment');
 const frames=g.failureFx.contact.before;
 assert.equal(frames.length,gap===.02?0:2);
 for(const frame of frames) {
  assert(trace.some(p=>p.at===frame.at && p.carX===frame.carX && p.carY===frame.carY && p.angle===frame.angle));
  assert.equal(frame.seconds,(g.elapsed-frame.at).toFixed(1));
 }
 if(gap===65) assert.equal(frames.map(f=>f.seconds).join(','),'0.8,0.4');
 for(let i=0;i<420;i++)t.update(1/60,i*1000/60);
 t.closeResultDialog();
 assert.equal(t.elements.get('#contactTimeline').hidden,!frames.length);
 if(frames.length){
  for(const id of ['#contactEarlier','#contactLater']){
   t.dispatch(id,'click');text.length=0;t.draw();
   assert(!text.some(value=>value.includes('接触隔离带')),'contact marker is absent before impact');
  }
  t.dispatch('#contactInstant','click');text.length=0;t.draw();assert(text.includes('车头接触隔离带'));
 }
 t.dispatch('#sceneReturnButton','click');t.dispatch('#restartButton','click');
 assert.equal(g.contactHistory.length,0);
}
