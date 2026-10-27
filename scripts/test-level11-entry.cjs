const assert = require('node:assert/strict');
const harness = require('./game-harness.cjs');
for (const size of [[320,568], [390,844], [430,932]]) {
  const t = harness(); t.markIntroSeen(); t.setSize(...size); t.applyLevel(11); t.resetGame(true);
  const l=t.game.layout, s=l.scale, target=l.parkingTarget;
  assert.equal(Math.round(target.halfLength*2/s),168);
  assert.equal(Math.round(target.halfWidth*2/s),70);
  const curb=l.obstacles.find(item=>item.label==='路沿');
  const rail=l.obstacles.find(item=>item.label==='护栏');
  assert(Math.abs((curb.y-l.oy)/s-28)<1e-6,'curb position stays fixed');
  assert.equal(Math.round(rail.h/s),84,'guardrail size stays fixed');
  const cone=l.obstacles.find(item=>item.label==='倒车引导雪糕桶');
  assert(cone && cone.type==='cone');
  assert(cone.x < target.cx-target.halfLength && cone.y > target.cy+target.halfWidth);
  assert(t.carFits(target.cx,target.cy,target.angle),'cone leaves a complete parked truck clear');
  // A forward diagonal approach from the left intersects the guide cone, not another obstacle.
  const pose={x:cone.x-50*s,y:cone.y+30*s,angle:-Math.PI/6};
  assert(!t.carFits(pose.x,pose.y,pose.angle));
  const i=l.obstacles.indexOf(cone);l.obstacles.splice(i,1);
  assert(t.carFits(pose.x,pose.y,pose.angle),'guide cone blocks this forward approach');
  l.obstacles.splice(i,0,cone);
  t.update(1/60,0);
  assert(t.elements.get('#missionText').textContent.includes('车尾先入'));
  Object.assign(t.game.car,{x:target.cx,y:target.cy,angle:target.angle,speed:10*s});
  t.game.lastParkingOverlap=false;t.game.reverseEntered=false;t.updateMissionStage(1/60);
  assert(!t.game.reverseEntered,'forward entry cannot satisfy rear-first rule');
  assert(t.elements.get('#toast').textContent.includes('车头不能先入'));
  t.game.car.speed=0;t.refreshParkStatus();t.update(1/60,0);
  assert.notEqual(t.game.state,'success','forward entry cannot win by stopping');
}
console.log('PASS level 11: near-normal bay, fixed walls, front-approach cone, rear-first warning and rule at 3 viewport sizes');
