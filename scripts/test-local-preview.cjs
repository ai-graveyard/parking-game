// Optional browser QA: GAME_URL=http://127.0.0.1:4173 PLAYWRIGHT_MODULE=/path/to/playwright node scripts/test-local-preview.cjs
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const qaDir=path.join(root,'dist','qa');
const base=process.env.GAME_URL || 'http://127.0.0.1:4173';
fs.mkdirSync(qaDir,{recursive:true});
(async()=>{
 const launch={headless:true};if(process.env.CHROMIUM_EXECUTABLE)launch.executablePath=process.env.CHROMIUM_EXECUTABLE;
 const browser=await chromium.launch(launch);
 try {
  for(const [width,height] of [[390,844],[320,568]]){
   const context=await browser.newContext({viewport:{width,height}});
   const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const vehicleResponse=page.waitForResponse(response=>new URL(response.url()).pathname==='/challenges.js');
   await page.addInitScript(()=>localStorage.setItem('parking-game.campaign.v2',JSON.stringify({1:{clears:2,plays:2,bestStars:3,bestTime:20}})));
   await page.goto(base+'/?simulate=1');
   assert.equal((await vehicleResponse).headers()['cache-control'],'no-store','vehicle config must not remain cached across preview reloads');
   const ui=page.locator('#localPreview');
   await page.waitForFunction(()=>window.ParkingLocalPreview && window.ParkingLocalPreview.storage.getItem('parking-game.browser-migration.v1')==='true');
   await page.waitForFunction(()=>document.querySelectorAll('.level-option').length===3&&!document.querySelector('.level-option:last-child').disabled);
   await page.locator('#garageGiftHint').waitFor();
   assert(await page.locator('#skinGiftOverlay').isHidden());
   const reward=page.getByRole('button',{name:'赞赏作者',exact:true});
   const heart=await reward.boundingBox(), sound=await page.locator('#clubSound').boundingBox();
   assert(heart && sound && heart.width>=44 && heart.height>=44 && heart.x+heart.width<=sound.x && sound.x+sound.width<=width,'lobby heart fits to the left of sound');
   await reward.click();
   await ui.locator('#dialogTitle').filter({hasText:'模拟赞赏作者'}).waitFor();
   assert.equal(await reward.getAttribute('aria-disabled'),'true');
   await ui.locator('#fail').click();
   await page.locator('#toast.is-visible').filter({hasText:'暂时无法打开赞赏'}).waitFor();
   await reward.click();
   await ui.locator('#confirm').click();
   assert(await reward.isVisible());
   assert.equal(await reward.getAttribute('aria-disabled'),'false');
   await page.locator('[data-journey="campaign"]').click();
   assert.equal(await page.locator('.level-option.is-locked').count(),0);
   assert.match(await page.locator('#campaignProgress').innerText(),/^0 \/ 12/,'real progress not imported into simulation');
   await page.locator('[data-level="3"]').click();await page.locator('#startButton').click();
   await page.waitForFunction(()=>!document.querySelector('#startOverlay').classList.contains('is-visible'));
   await ui.locator('#toggle').click();await ui.locator('#timeout').click();
   await page.locator('#rescueAction').waitFor({state:'visible'});await page.locator('#rescueAction').click();
   assert(await ui.locator('#dialog').isHidden(), 'rescue uses no simulated editor');
   await page.waitForFunction(()=>!document.querySelector('#rescueOverlay').classList.contains('is-visible'));
   assert(Number(await page.locator('#timer').innerText())<=30 && Number(await page.locator('#timer').innerText())>28);
   await ui.locator('#toggle').click();await ui.locator('#timeout').click();
   await page.locator('#resultOverlay.is-visible').waitFor();assert(await page.locator('#resultRescueButton').isHidden());
   await page.reload();
   await page.locator('#garageGiftHint').waitFor();
   assert(await page.locator('#skinGiftOverlay').isHidden());
   await page.locator('[data-journey="campaign"]').click();await ui.locator('#toggle').click();await ui.locator('#summary').filter({hasText:'今日续时已使用'}).waitFor();
   await ui.locator('#resetDay').click();await ui.locator('#summary').filter({hasText:'今日续时可用'}).waitFor();
   assert.match(await page.locator('#startButtonLabel').innerText(),/挑战/);
   if(width===390)await page.screenshot({path:path.join(qaDir,'local-preview-panel.png')});
   // Reset allowance then confirm hard free challenges cannot use rescue.
   await ui.locator('#toggle').click();await page.locator('#backToClub').click();await page.locator('[data-journey="free"]').click();await page.locator('.difficulty-option[data-difficulty="hard"]').click();
   await ui.locator('#toggle').click();await ui.locator('#timeout').click();await page.locator('#resultOverlay.is-visible').waitFor();assert(await page.locator('#resultRescueButton').isHidden());
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('parking-game.campaign.v2'))['1'].clears),2,'real save untouched');
   await page.goto(base+'/');assert.equal(await page.evaluate(()=>Boolean(window.xhs)),false,'ordinary mode has no fake SDK');
   assert(await page.locator('#clubRewardButton').isHidden(),'ordinary mode hides the native reward entry');
   assert.equal(await page.evaluate(()=>Boolean(window.ParkingLocalPreview)),false,'ordinary mode has no game hooks');assert.match(await ui.locator('#toggle').innerText(),/开启本地模拟/);

   for (const [scene, achievement] of [
    ['record', /用时刷新个人纪录/],
    ['stars', /首次困难三星/],
    ['podium', /进入停车综合榜前三 · 第 2 名/],
   ]) {
    await page.goto(base+'/?simulate=1&embed=1&scene=share-'+scene);
    const share = page.locator('#featuredShareSlot #shareXhsButton');
    await share.getByText('发笔记晒战绩', {exact:true}).waitFor();
    assert(await page.locator('#restartButton').isEnabled());
    assert(await page.locator('#resultComment').isHidden());
    if (width===390) {
     await page.waitForFunction(() => getComputedStyle(document.querySelector('#resultOverlay')).opacity === '1' &&
       getComputedStyle(document.querySelector('#toast')).opacity === '0');
     await page.screenshot({path:path.join(qaDir,'share-'+scene+'.png'), animations:'disabled'});
    }
    await share.click();
    await ui.locator('#dialogTitle').getByText('模拟笔记发布').waitFor();
    assert.match(await ui.locator('#noteText').inputValue(), achievement);
    await ui.locator('#cancel').click();
   }
   await page.goto(base+'/?simulate=1&embed=1&scene=share-crash');
   const comment = page.locator('#shareCommentButton');
   await comment.waitFor();
   const ordered = await page.evaluate(() => {
    const buttons = ['restartButton', 'resultRescueButton', 'shareCommentButton'].map(id => document.getElementById(id));
    return buttons.every((button, index) => !button.hidden && !button.disabled &&
      (index === 0 || buttons[index-1].getBoundingClientRect().bottom <= button.getBoundingClientRect().top));
   });
   assert(ordered, 'retry and rescue are both available above the comment action');
   if (width===390) await page.screenshot({path:path.join(qaDir,'share-crash.png')});
   await comment.click();
   await ui.locator('#dialogTitle').getByText('模拟评论草稿').waitFor();
   assert.match(await ui.locator('#noteText').inputValue(), /车也被压成饼了/);
   const commentImage = ui.locator('#noteImage');
   await commentImage.evaluate(img => img.decode());
   assert.equal(await commentImage.evaluate(img => img.naturalWidth), 720);
   assert.equal(await commentImage.evaluate(img => img.naturalHeight), 540);
   if (width===390) await page.screenshot({path:path.join(qaDir,'share-crash-draft.png')});
   await ui.locator('#fail').click();
   await page.locator('#shareCommentStatus').getByText('没能打开评论区，点按钮可重试').waitFor();
   await comment.click();
   await ui.locator('#cancel').click();
   await page.locator('#resultRescueButton').click();
   await page.locator('#rescueAction').getByText('使用续时 +30 秒', {exact:true}).waitFor();
   await page.reload();
   await comment.waitFor();
   await page.evaluate(() => {
    const sdk = window.xhs.miniTool;
    const write = sdk.writeTempFile;
    sdk.writeTempFile = options => { window.finishCommentImage = () => write(options); };
   });
   await comment.click();
   await page.waitForFunction(() => window.finishCommentImage);
   await page.locator('#restartButton').click();
   await page.evaluate(() => window.finishCommentImage());
   await page.waitForFunction(() => document.querySelector('#shareCommentButton').getAttribute('aria-busy') === 'false');
   assert(await ui.locator('#dialog').isHidden(), 'a retry cancels pending comment navigation');
   console.log(`PASS sharing results ${width}x${height}: record, first high-difficulty three stars, confirmed podium, photo comment draft, retry and rescue priority`);

   assert.deepEqual(errors,[]);console.log(`PASS local preview ${width}x${height}: isolated save, all courses open, direct 30s rescue, no second rescue, refresh persistence, daily reset, no challenge rescue, normal mode`);
   await context.close();
  }
  const gift = await browser.newPage({viewport:{width:390,height:844}});
  await gift.goto(base+'/?simulate=1');
  await gift.locator('#garageGiftHint').waitFor();
  assert(await gift.locator('#skinGiftOverlay').isHidden());
  await gift.locator('#quickPlay').click();
  await gift.locator('#pauseButton').waitFor({state:'visible'});
  await gift.locator('#localPreview').locator('#toggle').click();
  await gift.locator('#localPreview').locator('#timeout').click();
  await gift.locator('#rescueDecline').click();
  const offer = gift.locator('#skinGiftOverlay');
  await gift.locator('#resultSkinGift').click();
  await offer.waitFor({state:'visible'});
  await gift.locator('#claimSkinGift').click();
  await gift.locator('#skinGiftStatus').filter({hasText:'更多'}).waitFor();
  assert(await gift.locator('#localPreview').locator('#dialog').isHidden());
  await gift.evaluate(()=>window.ParkingLocalPreview.setFollowing(true));
  await gift.locator('#claimSkinGift').click();
  await offer.waitFor({state:'hidden'});
  assert(await gift.locator('#restartButton').isVisible());
  assert(await gift.locator('#clubRewardButton').isHidden());
  await gift.reload();
  await gift.locator('#openSkins[aria-label*="黑金冠军"]').waitFor();
  assert(await offer.isHidden());
  await gift.close();
  console.log('PASS champion gift: result entry, manual verification, successful claim and reload persistence');
  // Development response only: disk production files must not contain the panel or hooks.
  const html=fs.readFileSync(path.join(root,'src/index.html'),'utf8');const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
  assert(!html.includes('__local_preview'));assert(!app.includes('ParkingLocalPreview'));
  console.log('PASS packaging boundary: preview panel and state hooks are absent from shipping sources');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
