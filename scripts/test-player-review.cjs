const assert=require('node:assert/strict');
const harness=require('./game-harness.cjs');
const fs=require('node:fs');
const html=fs.readFileSync('src/index.html','utf8');
const t=harness();t.markIntroSeen();t.applyLevel(1);t.resetGame(true);
t.dispatch('window','keydown',{key:'ArrowUp'});t.dispatch('window','keydown',{key:'ArrowRight'});
const pose=JSON.stringify(t.game.car),time=t.game.elapsed;
t.dispatch('window','blur');t.update(1,0);
assert.equal(t.game.state,'paused');assert(!t.input.gas&&!t.input.brake);assert.equal(t.input.steerTarget,0);
assert.equal(JSON.stringify(t.game.car),pose);assert.equal(t.game.elapsed,time);
t.dispatch('window','focus');assert.equal(t.game.state,'paused','return requires explicit resume');
console.log('PASS player review: loss of window focus freezes pose/time and releases controls');
for(const [first,second,expected] of [['ArrowLeft','ArrowRight',1],['ArrowRight','ArrowLeft',-1]]){
 t.resetGame(true);t.dispatch('window','keydown',{key:first});t.dispatch('window','keydown',{key:second});
 t.dispatch('window','keyup',{key:first});assert.equal(t.input.steerTarget,expected);
 t.dispatch('window','keyup',{key:second});assert.equal(t.input.steerTarget,0);
 t.dispatch('window','keydown',{key:first});t.pauseGame();t.resumeGame();t.dispatch('window','keyup',{key:second});
 assert.equal(t.input.steerTarget,0,'pause clears held-key ownership');
}
console.log('PASS player review: alternating steering keys preserve the held direction and clear on pause');
{
 const drive = harness();
 drive.markIntroSeen();
 drive.applyLevel(2);
 drive.resetGame(true);
 const label = drive.elements.get('#pedalMotion');
 for (const [speed, gas, brake, expected, braking] of [
   [24, false, false, '正在前进', false],
   [24, false, true, '向前减速', true],
   [-24, false, true, '正在倒车', false],
   [-24, true, false, '向后减速', true],
   [-24, true, true, '正在倒车', false],
   [0, false, false, '已停稳', false],
 ]) {
   drive.game.car.speed = speed * drive.game.layout.scale;
   Object.assign(drive.input, { gas, brake });
   drive.update(0, 0);
   assert.equal(label.textContent, expected);
   assert.equal(label.classList.contains('is-braking'), braking);
 }
}
console.log('PASS pedal motion: travel direction, opposite pedal, coasting, both pedals and standstill');
for(const id of [1,3,6,7,12]){
 t.applyLevel(id);t.resetGame(false);
 assert.equal(t.elements.get('#courseRulesStarTime').textContent,t.levels[id-1].starTime+' 秒内');
 assert.match(t.elements.get('#courseRulesParking').textContent,/车尾先倒入.*整车进黄框.*车头应朝/);
 assert.equal(t.elements.get('#courseRulesAngle').textContent,'小于 10°');
 assert.equal(t.elements.get('#courseRulesHold').textContent,'0.65 秒');
 assert.match(t.elements.get('#courseRulesPenalty').textContent,/罚 2 秒/);
 assert.equal(t.elements.get('#courseRulesExit').hidden,id!==6 && id!==12);
 if(id===6 || id===12)assert.match(t.elements.get('#courseRulesExit').textContent,/绿色出口.*车头应朝右方.*停稳/);
}
console.log('PASS player review: pre-start rules follow the selected mission and disclose stars, heading and penalties');
t.applyLevel(1);t.resetGame(true);t.game.elapsed=15;const map=t.game.map;
t.pauseGame();t.dispatch('#relearnButton','click');assert(t.game.guide.active);
assert.equal(t.game.map,map);assert.equal(t.game.elapsed,0);assert.equal(t.game.state,'playing');
t.update(1,0);assert.equal(t.game.elapsed,0,'relearning remains untimed');
assert(t.introSeen(),'relearning does not erase the saved intro preference');
t.finishGuide();assert(!t.game.guide.active);assert.equal(t.game.elapsed,0);
console.log('PASS player review: explicit relearn resets the current attempt on the same map and preserves saved progress');
t.resetGame(true);t.pauseGame();t.dispatch('#relearnButton','click');
t.dispatch('window','keydown',{key:'ArrowRight'});assert.match(t.elements.get('#guideText').textContent,/键盘：← →/);
t.game.guide.step=1;t.dispatch('window','keydown',{key:'ArrowUp'});assert.match(t.elements.get('#guideText').textContent,/↑ 前进/);
t.game.guide.step=2;t.dispatch('window','keydown',{key:'ArrowDown'});assert.match(t.elements.get('#guideText').textContent,/↓ 后退/);
t.dispatch('#gas','pointerdown',{pointerId:88});assert.match(t.elements.get('#guideText').textContent,/按住「后退」/);
t.dispatch('#gas','pointerup',{pointerId:88});t.finishGuide();
console.log('PASS player review: tutorial changes to keyboard instructions and back to touch with the actual input');
for(const size of [[320,568],[390,844],[430,932]])for(const id of [1,3,7,10]){
 t.setSize(...size);t.applyLevel(id);t.resetGame(true);
 const target=t.game.layout.target;const across=target.halfWidth-t.game.layout.carWidth*.25;
 Object.assign(t.game.car,{x:target.cx+target.sx*across,y:target.cy+target.sy*across,angle:target.angle,speed:0});
 t.game.reverseEntered=true;t.game.lastParkingOverlap=true;t.update(0,0);
 assert(!t.game.park.inside);assert.match(t.elements.get('#missionText').textContent,/车身还没完全进框/);
 t.game.car.angle=target.angle+Math.PI;t.update(0,0);assert.match(t.elements.get('#missionText').textContent,/方向反了/);
 Object.assign(t.game.car,{x:target.cx,y:target.cy,angle:target.angle});t.update(0,0);
 assert.equal(t.elements.get('#missionText').textContent,'停稳中…');
}
console.log('PASS player review: partial bay feedback across vehicles/sizes yields to wrong heading and valid parking');
function advice({success=false,inside=false,wrong=false,aligned=true,entered=true,hits=0,scrapes=0,elapsed=30,stage='park'}={}){
 t.applyLevel(1);t.resetGame(true);Object.assign(t.game,{elapsed,hits,scrapes,stage,reverseEntered:entered});
 Object.assign(t.game.park,{inside,wrongDirection:wrong,aligned,stopped:false});
 t.game.state=success?'success':'failed';t.showResult(success);return t.elements.get('#resultAdvice').textContent;
}
assert.match(advice({stage:'checkpoint'}),/先让车身经过绿色检查区/);
assert.match(advice({inside:true,wrong:true}),/调整朝向/);
assert.match(advice({inside:true,entered:false}),/车尾先/);
assert.match(advice({inside:true,aligned:false}),/摆正车身/);
assert.match(advice({inside:true}),/0.65 秒停稳/);
assert.match(advice({hits:1}),/障碍前/);
assert.match(advice({stage:'exit'}),/绿色出口/);
assert.match(advice({success:true,hits:1}),/零撞击、零剐蹭/);
assert.match(advice({success:true,elapsed:60}),/再快 18\.0 秒/);
assert.match(advice({success:true,scrapes:1}),/用时已达标。.*剐蹭 1 次/);
assert.match(advice({success:true,hits:1,scrapes:1,elapsed:45.2}),/撞击 1 次、剐蹭 1 次.*缩短 3\.2 秒/);
assert.match(advice({success:true}),/已达三星/);
console.log('PASS player review: next-attempt advice explains checkpoint, heading, entry, alignment, stopping, contact and star goals');
assert.match(html,/id="timerBox" role="timer" aria-live="off"/);
t.applyLevel(1);t.resetGame(true);t.game.elapsed=t.game.timeLimit-9.9;t.update(0,0);
assert.equal(t.elements.get('#countdownAnnouncement').textContent,'考核还剩 10 秒');
t.game.elapsed+=.2;t.update(0,0);assert.equal(t.elements.get('#countdownAnnouncement').textContent,'考核还剩 10 秒');
t.game.elapsed=t.game.timeLimit-4.9;t.update(0,0);assert.equal(t.elements.get('#countdownAnnouncement').textContent,'考核还剩 5 秒');
t.pauseGame();t.update(0,0);assert.equal(t.elements.get('#countdownAnnouncement').textContent,'');
t.resumeGame();t.update(0,0);assert.equal(t.elements.get('#countdownAnnouncement').textContent,'考核还剩 5 秒');
t.resetGame(true);t.update(0,0);assert.equal(t.elements.get('#countdownAnnouncement').textContent,'');
console.log('PASS player review: visual timer is quiet, discrete countdown notices reset on pause/retry');
