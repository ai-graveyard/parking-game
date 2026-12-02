// Local Chromium evidence for the curriculum UI, separate from platform validation.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.GAME_URL || 'http://127.0.0.1:4173';
const titles=[['宽位倒库','左侧倒库','标准侧方'],['绕过花坛','借道入位','停车再出发'],['货车初体验','窄门进院','便利店卸货'],['大车第一课','长车侧方','卸货再出发']];

async function assertBackAlignment(page, selector) {
  const back = page.locator(selector);
  await back.waitFor({state:'visible'});
  const bounds = await back.evaluate(button => {
    const rect = button.getBoundingClientRect();
    const center = element => {
      const box = element.getBoundingClientRect();
      return box.top + box.height / 2;
    };
    const nav = button.closest('.yard-nav');
    return {
      height: rect.height,
      button: center(button),
      icon: center(button.querySelector('svg')),
      label: center(button.querySelector('span')),
      row: nav && center(nav) - parseFloat(getComputedStyle(nav).borderBottomWidth) / 2
    };
  });
  assert(bounds.height >= 44, selector + ' keeps a 44px touch target');
  assert(Math.abs(bounds.icon - bounds.button) < 0.5, selector + ' centers its arrow');
  assert(Math.abs(bounds.label - bounds.icon) < 0.5, selector + ' aligns its label and arrow');
  if (bounds.row !== null) {
    assert(Math.abs(bounds.button - bounds.row) < 0.5, selector + ' centers within its navigation bar');
  }
}

async function assertSetupProgressCentered(page) {
  const [back, progress, action] = await page.locator('.setup-bar > :visible').evaluateAll(items =>
    items.map(item => {
      const {left, right} = item.getBoundingClientRect();
      return {left, right};
    }));
  assert(Math.abs(progress.left + progress.right - page.viewportSize().width) < 1, 'progress stays centered');
  assert(progress.left - back.right >= 4 && action.left - progress.right >= 4, 'navigation labels leave clear gaps');
}

async function yardParkingBounds(page) {
  return page.locator('#currentSkinPreview').evaluate(car => {
    const art = document.querySelector('.yard-art').getBoundingClientRect();
    const box = car.getBoundingClientRect();
    const orientation = new DOMMatrixReadOnly(getComputedStyle(car).transform);
    return {
      x: (box.left + box.width / 2 - art.left) / art.width,
      y: (box.top + box.height / 2 - art.top) / art.height,
      top: (box.top - art.top) / art.height,
      bottom: (box.bottom - art.top) / art.height,
      heading: Math.atan2(orientation.b, orientation.a) * 180 / Math.PI
    };
  });
}

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
  fs.mkdirSync('dist/qa/curriculum',{recursive:true});
  try {
    for(const [width,height] of [[320,568],[390,844],[430,932],[1440,900]]) {
      const page=await browser.newPage({viewport:{width,height},hasTouch:true}),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base);
      const home = page.locator('#clubHome');
      assert(await home.isVisible());
      assert.equal(await page.title(), '会停车吗你');
      assert.equal(await home.getByRole('heading', {name:'会停车吗你', exact:true}).count(), 1);
      assert.equal(await page.locator('#homeStars').innerText(), '0 / 36');
      assert.equal(await home.locator('.passport').count(), 0, 'the yard leaves space for play and scores');
      assert.equal(await page.locator('.yard-header img, .yard-nav img').count(), 0, 'yard headers omit the repeated game icon');
      await home.locator('.yard-art').evaluate(image => image.decode());
      const checkYardEdges = () => page.waitForFunction(() => {
        const bounds = selector => document.querySelector(selector).getBoundingClientRect();
        const frame = bounds('.yard-viewport');
        const art = bounds('.yard-art');
        const start = bounds('#quickPlay');
        const footer = bounds('.yard-results');
        const touching = (a, b) => Math.abs(a - b) <= 1;
        if (!touching(bounds('.yard-header').bottom, frame.top)) return false;
        if (art.left + .04 * art.width < frame.left - 1 || art.right - .04 * art.width > frame.right + 1 ||
            art.top + .01 * art.height < frame.top - 1 || art.top + .87 * art.height > frame.bottom + 1) return false;
        for (const sign of document.querySelectorAll('.yard-sign')) {
          const box = sign.getBoundingClientRect();
          if (box.left < frame.left || box.right > frame.right || box.top < frame.top || box.bottom > frame.bottom) return false;
          if (document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest('button') !== sign.parentElement) return false;
        }
        return document.querySelector('.yard-scene').classList.contains('start-on-map')
          ? touching(frame.bottom, footer.top) && start.top >= frame.top && start.bottom <= frame.bottom
          : touching(frame.bottom, start.top) && touching(start.bottom, footer.top);
      });
      await checkYardEdges();
      const nativeInsets = await page.addStyleTag({content:'#game { --game-top-inset: 88px; --game-safe-bottom: 34px; }'});
      await checkYardEdges();
      const scene = await home.locator('.yard-scene').boundingBox();
      const sound = await home.locator('#clubSound').boundingBox();
      const rank = await home.locator('#homeRankBoard').boundingBox();
      assert(sound.y >= 88 + 8, 'lobby header clears the native top inset with room to spare');
      assert(rank.y + rank.height <= height - 34 - 10, 'lobby footer clears the bottom gesture area even on a short screen');
      for (const marker of await home.locator('.yard-sign,.start-marker').all()) {
        const bounds = await marker.boundingBox();
        assert(bounds.y >= scene.y && bounds.y + bounds.height <= scene.y + scene.height, 'all road signs fit the visible yard');
      }
      await page.waitForFunction(() => {
        const image = document.querySelector('.yard-art');
        const art = image.getBoundingClientRect();
        return image.complete && image.naturalWidth > 0 &&
          Math.abs(art.width / art.height - image.naturalWidth / image.naturalHeight) < .003;
      });
      if (width === 320) assert(await home.locator('.yard-art').evaluate(img => img.currentSrc.endsWith('parking-yard-compact.webp')));
      await nativeInsets.evaluate(style => style.remove());
      const tapYard = async (x, y) => {
        const art = await home.locator('.yard-art').boundingBox();
        await page.touchscreen.tap(art.x + x * art.width, art.y + y * art.height);
      };
      // Tap features in the background painting, independently of the overlaid signs.
      await tapYard(.39, .24);
      await page.waitForFunction(() => {
        const y = parseFloat(document.querySelector('#currentSkinPreview').style.top);
        return y < 62 && y > 27 && !document.querySelector('#clubHome').hidden;
      });
      await tapYard(.79, .16); // A second landmark cannot steal the current drive.
      await page.locator('#campaignPanel').waitFor({state:'visible'});
      const passport = page.locator('#campaignPanel .passport');
      assert(await passport.isVisible());
      assert.equal(await passport.locator('[data-passport-chapter]').count(), 4);
      await assertBackAlignment(page, '#backToClub');
      const chapters = await page.locator('.chapter-option').evaluateAll(buttons => buttons.map(button => {
        const [number, label] = button.querySelectorAll('span');
        return {
          height: button.getBoundingClientRect().height,
          numberY: number.getBoundingClientRect().top,
          labelY: label.getBoundingClientRect().top,
          labelFits: label.scrollWidth <= label.clientWidth || getComputedStyle(label).display === 'inline'
        };
      }));
      assert(chapters.every(chapter => chapter.height >= 44 && chapter.labelFits));
      assert(chapters.every(chapter => chapter.height === chapters[0].height && chapter.labelY === chapters[0].labelY));
      if (width <= 380) assert(chapters.every(chapter => chapter.numberY < chapter.labelY));
      await assertSetupProgressCentered(page);
      await page.locator('#backToClub').click();
      const bay = await yardParkingBounds(page);
      const compactArt = await home.locator('.yard-art').evaluate(img => img.naturalWidth === img.naturalHeight);
      const bayCenter = compactArt ? .372 : .405;
      assert(Math.abs(bay.x - bayCenter) < .015 && bay.y > .21 && bay.y < .25, 'parked in the empty yellow bay on return');
      await tapYard(.75, .61);
      await page.locator('#freePanel').waitFor({state:'visible'});
      assert(await passport.isHidden());
      await assertBackAlignment(page, '#backToClub');
      await page.locator('#backToClub').click();
      const challenge = await yardParkingBounds(page);
      assert(challenge.x > .73 && challenge.x < .78 && Math.abs(challenge.y - (compactArt ? .616 : .6565)) < .015,
        'the car stops between the pillars of the challenge gate');
      assert(challenge.heading > -68 && challenge.heading < -40, 'the car faces up the challenge lane');
      const frameWidth = Math.min(width, 430);
      const frameLeft = (width - frameWidth) / 2;
      const gameBounds = await page.locator('#game').boundingBox();
      assert.equal(gameBounds.width, frameWidth);
      assert.equal(gameBounds.x, frameLeft);
      const screens = await page.locator('#game > .overlay, #gameCanvas').evaluateAll(elements =>
        elements.map(element => {
          const {left, width} = element.getBoundingClientRect();
          return {id: element.id, left, width};
        }));
      for (const screen of screens) {
        assert.equal(screen.left, frameLeft, screen.id + ' shares the centered playfield');
        assert.equal(screen.width, frameWidth, screen.id + ' fits the phone width');
      }
      assert(await page.locator('#setupScreen').isHidden());
      assert(await page.locator('#controls').isHidden());
      await page.locator('.yard-bays').tap();
      const stamp = page.locator('[data-passport-chapter="2"]');
      await stamp.tap();
      assert.equal(await page.locator('.level-option.is-selected').getAttribute('data-level'), '7');
      assert.equal(await page.locator('.setup-body').evaluate(body => body.scrollTop), 0);
      await page.locator('#backToClub').click();
      await page.waitForFunction(() => document.activeElement.dataset.journey === 'campaign');
      await tapYard(.79, .16);
      await page.locator('#skinTitle').waitFor({state:'visible'});
      await assertBackAlignment(page, '#closeSkins');
      await page.locator('#closeSkins').click();
      const garage = await yardParkingBounds(page);
      const doorway = compactArt ? .296 : .3085;
      assert(garage.x > .73 && garage.x < .78 && Math.abs(garage.y - doorway) < .012 &&
        garage.top < doorway - .02 && garage.bottom > doorway + .025 && garage.bottom < doorway + .065,
        'the car straddles the garage threshold with its front inside the doorway');
      assert(garage.heading < -60 && garage.heading > -85, 'the front of the parked car points into the garage');
      await page.locator('#clubRanks').click();
      await page.locator('#rankPersonalPanel').waitFor({state:'visible'});
      const closeRank = page.getByRole('dialog', { name: '个人挑战纪录' }).getByRole('button', { name: '关闭', exact: true });
      const closeRankBounds = await closeRank.boundingBox();
      assert(closeRankBounds.width >= 44 && closeRankBounds.height >= 44, 'leaderboard close keeps a 44px touch target');
      await closeRank.click();
      await home.locator('#quickPlay').tap();
      await page.locator('#pauseButton').click();
      await page.locator('#pauseExitButton').click();
      assert.equal(await page.locator('#sceneActionLabel').innerText(), '继续本局');
      await assertSetupProgressCentered(page);
      await page.locator('#backToClub').click();
      assert.equal(await page.locator('#quickPlayLabel').innerText(), '继续当前局');
      await page.locator('#quickPlay').click();
      await page.locator('#pauseButton').waitFor({state:'visible'});
      await page.reload();
      await page.locator('[data-journey="campaign"]').click();
      await page.locator('#setupScreen').waitFor({state:'visible'});
      assert.equal(await page.locator('.setup-body').evaluate(el => getComputedStyle(el).display), 'block', 'selection uses a single column at every width');
      assert.equal(await page.locator('[data-chapter]').count(),4);
      assert.match(await page.locator('#campaignProgress').innerText(),/^0 \/ 12 关 · 0 \/ 36 星$/);
      for(let chapter=0;chapter<4;chapter++) {
        const chapterButton = page.locator(`[data-chapter="${chapter}"]`);
        await chapterButton.press('Enter');
        assert(await chapterButton.evaluate(button => document.activeElement === button));
        assert.deepEqual(await page.locator('#levelList .level-option span').allTextContents(),titles[chapter]);
        assert.equal(await page.locator('#levelList .is-locked').count(),0);
        for(let id=chapter*3+1;id<=chapter*3+3;id++) {
          const levelButton = page.locator(`[data-level="${id}"]`);
          await levelButton.press('Enter');
          assert(await levelButton.evaluate(button => document.activeElement === button));
          assert.match(await page.locator('#startButtonLabel').innerText(),new RegExp(String(id).padStart(2,'0')));
          if (id >= 7) {
            const expected = id <= 9 ? 'seam-van.png' : 'mirror-truck.png';
            await page.waitForFunction(filename => {
              const image = document.querySelector('#courseVehicle');
              return image.src.endsWith('/critical/' + filename) && image.complete && image.naturalWidth > 0;
            }, expected);
          }
        }
        const selected=await page.locator('#levelDetail').innerText();
        await page.locator('#setupRules').click();await page.locator('#courseRulesOverlay.is-visible').waitFor();
        assert.equal(await page.locator('#courseRulesTitle').innerText(),'停车规则');assert(await page.locator('#challengeRulesOverlay').isHidden());
        assert.match(await page.locator('#courseRulesContext').innerText(),new RegExp(String(chapter*3+3).padStart(2,'0')+' '+titles[chapter][2]));
        assert((await page.locator('#courseRulesMission').innerText()).length>5);
        if(chapter===1 || chapter===3)assert.match(await page.locator('#courseRulesExit').innerText(),/绿色出口/);
        assert(await page.locator('#startOverlay').isVisible());
        await page.waitForFunction(()=>getComputedStyle(document.querySelector('#courseRulesOverlay')).opacity==='1');
        await page.screenshot({path:`dist/qa/curriculum/rules-chapter-${chapter+1}-${width}.png`});
        if(width===320 && chapter===3) {
          const insets=await page.addStyleTag({content:'#game { --game-top-inset: 88px; --game-safe-bottom: 34px; }'});
          const dialog=await page.locator('#courseRulesOverlay .rules-modal-card').boundingBox();
          const done=await page.locator('#courseRulesDone').boundingBox();
          assert(dialog.y>=88 && dialog.y+dialog.height<=height-34,'modal stays inside the safe area');
          assert(done.height>=44 && done.y+done.height<=height-34,'close action stays visible');
          const content=page.locator('#courseRulesContent');
          assert(await content.evaluate(el=>el.scrollHeight>el.clientHeight),'long rule text can scroll on a short screen');
          await content.hover();
          await page.mouse.wheel(0,260);
          await page.waitForFunction(()=>document.querySelector('#courseRulesContent').scrollTop>0);
          await insets.evaluate(el=>el.remove());
        }
        await page.locator('#courseRulesDone').click();await page.waitForFunction(()=>document.activeElement.id==='setupRules');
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
