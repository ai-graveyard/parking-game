// Local Chromium UI / rendering QA; does not certify a Xiaohongshu WebView.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs'), assert=require('node:assert/strict');
(async()=>{
  fs.mkdirSync('dist/qa/streets',{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
  try {
    for(const [width,height] of [[320,568],[390,844],[430,932]]) {
      const page=await browser.newPage({viewport:{width,height},hasTouch:true}), errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>{
        localStorage.setItem('mock-native:parking-game.skins.v1', JSON.stringify({championUnlocked:true, selected:'classic'}));
        localStorage.setItem('mock-native:parking-game.intro.v1','"1"'); localStorage.setItem('mock-native:parking-game.sound.v1','"0"');
        window.xhs={launchOptions:{miniToolEnv:{buildVersion:9510000}},miniTool:{
          getStorage:o=>o.success({data:localStorage.getItem('mock-native:' + o.key)}),setStorage:o=>{localStorage.setItem('mock-native:' + o.key,o.data);o.success({errMsg:'setStorage:ok'});},getFollowStatus:o=>o.success({follow_status:0}),
        }};
      });
      await page.route('**/app.js?*',route=>route.fulfill({contentType:'text/javascript',body:fs.readFileSync('src/app.js','utf8').replace('  progress = cleanProgress(progress);',
        '  window.__streetQA = {game,input,update,draw,updatePlaying,updateStreet,streetTrafficBodies,streetWalkerBodies,streetCrossingGroup,streetSafetyBlocked,resize,buildShareImage};\n  progress = cleanProgress(progress);')}));
      await page.goto(process.env.GAME_URL || 'http://127.0.0.1:4173');
      await page.locator('[data-journey="campaign"]').click();
      await page.locator('[data-chapter="1"]').click();
      assert.equal(await page.locator('#levelList [data-level]').count(),3);
      assert.match(await page.locator('#campaignProgress').innerText(),/12.*36/);
      assert(!await page.locator('[data-level="5"]').isDisabled(),'street levels open to non-followers');
      await page.screenshot({path:`dist/qa/streets/selection-${width}.png`});
      for(const id of [5,6,9,12]) {
        await page.locator(`[data-chapter="${Math.floor((id-1)/3)}"]`).click();
        assert.equal(await page.locator('#levelList [data-level]').count(),3);
        if(id===9) await page.screenshot({path:`dist/qa/streets/cargo-selection-${width}.png`});
        await page.locator(`[data-level="${id}"]`).click();
        await page.locator('#startButton').scrollIntoViewIfNeeded();await page.locator('#startButton').click();
        if (await page.locator('#switchLevelOverlay').isVisible()) await page.locator('#switchLevelConfirm').click();
        await page.waitForFunction(()=>window.__streetQA.game.state==='playing'&&getComputedStyle(document.querySelector('#startOverlay')).visibility==='hidden');
        await page.waitForTimeout(200);
        assert.equal(await page.evaluate(()=>window.__streetQA.game.levelId),id);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        if(id===5) {
          assert.equal(await page.evaluate(()=>window.__streetQA.game.layout.street.crossing),null);
          assert.equal(await page.evaluate(()=>window.__streetQA.game.layout.street.traffic.length),0);
          assert.match(await page.locator('#missionText').innerText(),/借道/);
          // Real pedal input must move immediately; collision belongs to the van,
          // with no artificial stop at the old painted line.
          const start=await page.evaluate(()=>window.__streetQA.game.car.x);
          const pedal=await page.locator('#gas').boundingBox();
          await page.mouse.move(pedal.x+pedal.width/2,pedal.y+pedal.height/2);await page.mouse.down();
          await page.waitForTimeout(350);await page.mouse.up();
          assert(await page.evaluate(()=>window.__streetQA.game.car.x)<start,'pedal starts driving immediately');
          assert.equal(await page.evaluate(()=>window.__streetQA.game.hits),0,'opening lane allows time to steer');
        }
        await page.screenshot({path:`dist/qa/streets/level-${id}-${width}.png`});
        // Freeze/resume through the actual pause button.
        await page.locator('#pauseButton').click();
        const state=await page.evaluate(()=>JSON.stringify(window.__streetQA.game.layout.street));
        await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>JSON.stringify(window.__streetQA.game.layout.street)),state);
        await page.locator('#continueButton').click();
        if(id===6||id===12) {
          await page.evaluate(()=>{
            const {game}=window.__streetQA,t=game.layout.parkingTarget;
            Object.assign(game.car,{x:t.cx,y:t.cy,angle:t.angle,speed:0});game.reverseEntered=true;game.lastParkingOverlap=true;
          });
          await page.waitForFunction(()=>window.__streetQA.game.stage==='exit');
          assert.equal(await page.evaluate(()=>window.__streetQA.game.state),'playing');
          await page.screenshot({path:`dist/qa/streets/departure-${id}-${width}.png`});
          await page.evaluate(()=>{
            const {game}=window.__streetQA,t=game.layout.exitTarget;
            Object.assign(game.car,{x:t.cx,y:t.cy,angle:t.angle,speed:0});
          });
          await page.waitForFunction(()=>window.__streetQA.game.state==='success'&&Boolean(window.__streetQA.game.lastRun));
        }
        if(id===5) {
          // Rendering and result transition are separate from route acceptance
          // (the solver / replay test checks continuous reachability).
          await page.evaluate(()=>{
            const {game}=window.__streetQA,t=game.layout.target;
            Object.assign(game.car,{x:t.cx,y:t.cy,angle:t.angle,speed:0});game.reverseEntered=true;game.lastParkingOverlap=true;
          });
          await page.waitForFunction(()=>window.__streetQA.game.state==='success');
          await page.waitForFunction(()=>Boolean(window.__streetQA.game.lastRun));
          const share=await page.evaluate(()=>window.__streetQA.buildShareImage(window.__streetQA.game.lastRun));
          fs.writeFileSync(`dist/qa/streets/share-${width}.png`,Buffer.from(share.split(',')[1],'base64'));
        }
        await page.locator([5,6,12].includes(id)?'#changeDifficultyButton':'#levelSelectButton').click();
      }
      assert.deepEqual(errors,[]); await page.close();
      console.log(`PASS streets browser ${width}×${height}: chapters 02/03/04, 4 scenes, non-follower access, immediate pedal/loading detour, staged departures, pause/resume, completion and share render; no page errors`);
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
