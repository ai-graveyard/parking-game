// Local Chromium evidence for the curriculum UI, separate from platform validation.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.GAME_URL || 'http://127.0.0.1:4173';
const titles=[['宽位倒库','左侧倒库','标准侧方'],['绕过花坛','借道入位','停车再出发'],['货车初体验','窄门进院','便利店卸货'],['大车第一课','长车侧方','卸货再出发']];
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
  fs.mkdirSync('dist/qa/curriculum',{recursive:true});
  try {
    for(const [width,height] of [[320,568],[390,844],[430,932]]) {
      const page=await browser.newPage({viewport:{width,height}}),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base);
      assert.equal(await page.locator('[data-chapter]').count(),4);
      assert.match(await page.locator('#campaignProgress').innerText(),/^0 \/ 12 关 · 0 \/ 36 星$/);
      for(let chapter=0;chapter<4;chapter++) {
        await page.locator(`[data-chapter="${chapter}"]`).click();
        assert.deepEqual(await page.locator('#levelList .level-option span').allTextContents(),titles[chapter]);
        assert.equal(await page.locator('#levelList .is-locked').count(),0);
        for(let id=chapter*3+1;id<=chapter*3+3;id++) {
          await page.locator(`[data-level="${id}"]`).click();
          assert.match(await page.locator('#startButtonLabel').innerText(),new RegExp(String(id).padStart(2,'0')));
        }
        const selected=await page.locator('#levelDetail').innerText();
        await page.locator('#setupRules').click();await page.locator('#courseRulesPanel').waitFor({state:'visible'});
        assert.equal(await page.locator('#challengeRulesTitle').innerText(),'停车规则');assert(await page.locator('#challengeRulesPanel').isHidden());
        assert.match(await page.locator('#challengeRulesContext').innerText(),new RegExp(String(chapter*3+3).padStart(2,'0')+' '+titles[chapter][2]));
        assert((await page.locator('#courseRulesMission').innerText()).length>5);
        if(chapter===3)assert.match(await page.locator('#setupRule').innerText(),/绿色出口/);
        await page.waitForFunction(()=>getComputedStyle(document.querySelector('#challengeRulesOverlay')).opacity==='1' && getComputedStyle(document.querySelector('#startOverlay')).visibility==='hidden');
        await page.screenshot({path:`dist/qa/curriculum/rules-chapter-${chapter+1}-${width}.png`});
        await page.locator('#challengeRulesReturn').click();await page.waitForFunction(()=>document.activeElement.id==='setupRules');
        assert.equal(await page.locator('#levelDetail').innerText(),selected);
        const box=await page.locator('#startButton').boundingBox();
        const aux=await page.locator('#setupRules').boundingBox();
        assert(await page.locator('#setupRules svg').isVisible());assert.equal(await page.locator('#setupRules').innerText(),'停车规则');
        assert(await page.locator('#challengeRulesButton').isHidden());
        assert(aux.x+aux.width<box.x&&box.width>aux.width,'course rule is an auxiliary action to the left');
        assert(Math.abs(aux.y-box.y)<1&&Math.abs(aux.height-box.height)<1,'course actions align and have equal height');
        assert(box.x>=0&&box.x+box.width<=width+1&&box.y>=0&&box.y+box.height<=height,'start button fits without scrolling');
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        await page.screenshot({path:`dist/qa/curriculum/chapter-${chapter+1}-${width}.png`});
      }
      assert.deepEqual(errors,[]);await page.close();
      console.log(`PASS curriculum UI ${width}×${height}: four chapters, three courses each, all 12 selectable, 36-star progress and visible start button`);
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
