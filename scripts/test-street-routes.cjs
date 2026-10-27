// Run after solve-missions.cjs. Replay its continuous bicycle-model paths with
// traffic time advancing; the route never teleports directly to the target.
const fs=require('node:fs'),assert=require('node:assert/strict'),harness=require('./game-harness.cjs');
const routes=JSON.parse(fs.readFileSync(process.argv[2]||'/tmp/parking-routes.json','utf8'));
const ids=process.env.STREET_ROUTE_IDS?process.env.STREET_ROUTE_IDS.split(',').map(Number):harness().levels.filter(level=>level.layout.startsWith('street-')).map(level=>level.id);
for (const id of ids) {
  assert(routes[id]&&routes[id][0].path,'generate all routes using node scripts/solve-missions.cjs first');
  const t=harness();t.markIntroSeen();t.applyLevel(id);t.resetGame(true);
  const l=t.game.layout,s=l.scale;
  let elapsed=0,waited=0;
  // Observe the approaching car from the safe starting lane, then use the gap.
  // Entering the lane immediately can put both cars face to face; backing out
  // is then required, rather than letting the NPC pass through the player.
  if(l.kind==='street-traffic'||l.kind==='street-merge') { for(let i=0;i<480;i++)t.updateStreet(1/60); elapsed=8; waited=8; }
  if(l.street.crossing) {
    t.input.gas=true;for(let i=0;i<24;i++)t.updatePlaying(1/60);t.input.gas=false;
    for(let i=0;i<720&&l.street.crossing.phase!=='clear';i++)t.updatePlaying(1/60);
    assert.equal(l.street.crossing.phase,'clear');elapsed=t.game.elapsed;
    // The searched route starts a fraction behind the safety stop. Reverse
    // continuously to that pose before following the original search path.
    const spawn=l.spawn;
    while(t.game.car.x<spawn.x-.01*s) {
      const next=t.advance(t.game.car,-Math.min(.2*s,spawn.x-t.game.car.x),0,t.vehicles.car,s);
      assert(t.carFits(next.x,next.y,next.angle));Object.assign(t.game.car,next);t.updateStreet(.01);elapsed+=.01;
    }
  }
  for (let segment=0;segment<routes[id].length;segment++) {
  if(l.kind==='street-dispatch'&&segment===1) {
    const departureWait=Number(process.env.STREET_DEPARTURE_WAIT||8);
    for(let i=0;i<departureWait*60;i++)t.updateStreet(1/60);elapsed+=departureWait;waited+=departureWait;
  }
  for (const point of routes[id][segment].path) {
    for(let sub=0;sub<3;sub++) {
      const next=t.advance(t.game.car,point.d*7*s/3,point.s,t.vehicles[t.game.vehicle],s);
      let retries=0;
      t.updateStreet(7/60);elapsed+=7/60;
      while(!t.carFits(next.x,next.y,next.angle)&&retries<1200) {
        t.game.car.speed=0;t.updateStreet(1/60);elapsed+=1/60;waited+=1/60;retries++;
      }
      assert(retries<1200,'traffic blocked route '+id+' segment '+segment+' at '+JSON.stringify({car:t.game.car,next,traffic:l.street.traffic}));
      assert(!t.streetSafetyBlocked(next),'route respects people / stop line');
      Object.assign(t.game.car,next,{speed:point.d*20*s});t.updateMissionStage(1/60);
    }
    assert(Math.hypot(t.game.car.x-point.x,t.game.car.y-point.y)<.02*s,'continuous pose matches solver waypoint');
  }
  if(segment===0) assert(t.game.reverseEntered,'rear-first entry is recorded along the route');
  t.game.car.speed=0;t.refreshParkStatus();assert(t.game.park.inside&&t.game.park.aligned&&t.game.park.stopped);
  t.game.elapsed=elapsed;for(let i=0;i<45;i++)t.updatePlaying(1/60);elapsed=t.game.elapsed;
  if(segment<routes[id].length-1) { assert.equal(t.game.stage,'exit');assert.equal(t.game.state,'playing'); }
  }
  assert.equal(t.game.state,'success');assert.equal(t.game.hits,0);assert(elapsed<t.levels[id-1].starTime);
  if(l.street.detour) {
    assert.equal(waited,0,'the loading detour never requires a timed wait');
    const van=l.parkedCars.find(car=>car.loading);
    assert(routes[id][0].path.some(p=>Math.abs(p.x-van.x)<van.length/2&&p.y<van.y-van.width/2-l.carWidth/2),
      'continuous driving actually borrows the upper lane around the van');
  }
  console.log(`PASS street route ${id}: ${routes[id].map(r=>r.path.length*3).join('+')} continuous substeps, live traffic/yield, ${elapsed.toFixed(1)}s (${waited.toFixed(1)}s traffic wait), rear-first completion, no hits`);
}
