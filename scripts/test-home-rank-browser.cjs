// Test the lobby with isolated SDK responses. No real scores are submitted.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const url = process.env.GAME_URL || "http://127.0.0.1:4173";
const out = path.resolve(__dirname, "../dist/qa");

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_EXECUTABLE});
  try {
    const page = await browser.newPage({viewport: {width:390, height:844}, hasTouch:true});
    await page.addInitScript(() => {
      localStorage.setItem('parking-game.skins.v1', JSON.stringify({championUnlocked:true, selected:'classic'}));
      const now = Date.now.bind(Date);
      window.rankTimeOffset = 0;
      Date.now = () => now() + window.rankTimeOffset;
      localStorage.setItem("parking-game.free.v2", JSON.stringify({
        "car:reverse:easy": {bestScore:58.50, bestTime:7.5, clears:1, plays:1, bestStars:3},
        "van:parallel:easy": {bestScore:53, bestTime:40, clears:4, plays:5, bestStars:2}
      }));
      window.mine = {status:"EXACT", rank:12, score:256.11};
      window.rows = [{rank:11,score:259.60},{rank:12,score:256.11}];
      window.reads = [];
      const cloud = [
        ["car","reverse","easy",57.23], ["car","parallel","easy",40],
        ["car","reverse","hard",75], ["car","parallel","hard",70], ["truck","reverse","hell",13.88]
      ].map(([vehicle,mode,difficulty,score]) => ({content:{vehicle,mode,difficulty,score}}));
      window.xhs = {launchOptions:{miniToolEnv:{buildVersion:9510000}}, miniTool:{
        getStorage(o) { o.success({data:localStorage.getItem(o.key)}); },
        setStorage(o) { localStorage.setItem(o.key,o.data); o.success({errMsg:"setStorage:ok"}); },
        getMyRank(o) {
          window.reads.push(["mine",o.board,o.period]);
          if (window.denyRank) o.fail({errCode:1005});
          else o.success(window.mine);
        },
        getRankList(o) {
          window.reads.push(["list",o.board,o.period]);
          if (window.hold) { window.finishOld = () => o.success({data:[{rank:11,score:399}]}); return; }
          if (window.failList) o.fail({errCode:2001});
          else o.success({data:window.rows});
        },
        queryCloudStorage(o) { if (window.failCloud) o.fail({errCode:2001}); else o.success({items:cloud,hasMore:false}); },
        addCloudStorage(o) { cloud.push(...o.items); o.success({data:[{id:"1",status:"SUCCESS"}]}); },
        submitScore(o) {
          if (o.board !== 4) { o.success({score:o.score}); return; }
          window.finishScore = () => {
            window.mine = {status:"EXACT",rank:window.afterRank || 3,score:o.score};
            window.rows = window.mine.rank === 1 ? [{rank:1,score:o.score},{rank:2,score:o.score-(window.nextLead ?? 2.38)}] : [{rank:window.mine.rank - 1,score:o.score+1.75}, {rank:window.mine.rank,score:o.score}];
            o.success({score:o.score});
          };
        }
      }};
    });
    await page.route("**/app.js?*",route => route.fulfill({contentType:"text/javascript",
      body:fs.readFileSync(path.resolve(__dirname,"../src/app.js"),"utf8")
        .replace("  progress = cleanProgress(progress);","  window.rankTest = {game,showResult,chooseChaseGoal,registerImpact,skipFailureAnimation};\n  progress = cleanProgress(progress);")
    }));
    await page.goto(url);
    async function expectCard(place, gap) {
      await page.waitForFunction(([p,g]) => document.querySelector("#homeRankPlace").textContent === p &&
        document.querySelector("#homeRankGap").textContent === g, [place,gap]);
    }
    async function returnWith(mine, rows = []) {
      await page.locator("#clubRanks").tap();
      await page.evaluate(([m,r]) => { window.rankTimeOffset += 31000; window.mine=m; window.rows=r; }, [mine,rows]);
      await page.locator("#closeLeaderboard").tap();
    }
    await expectCard("第 12 名", "距上一名 3.49 分");
    assert.equal(await page.locator("#homeBestScore").innerText(), "58.50 分");
    assert.deepEqual(await page.evaluate(() => window.reads), [["mine",4,"all"],["list",4,"all"]]);
    fs.mkdirSync(out,{recursive:true});
    const chase = page.locator("#chaseRank");
    await page.waitForFunction(() => document.querySelector("#chaseRank").textContent === "去追分" && !document.querySelector("#chaseRank").disabled);
    await page.setViewportSize({width:320,height:568});
    const rankLink = await page.locator("#homeRankBoard").boundingBox();
    const chaseLink = await chase.boundingBox();
    assert(chaseLink.x >= rankLink.x + rankLink.width && chaseLink.x + chaseLink.width <= 320 && chaseLink.height >= 44);
    await page.setViewportSize({width:390,height:844});
    await page.waitForFunction(() => !document.querySelector("#clubRanks").disabled && !document.querySelector("#homeScoreCaption").hidden);
    await page.locator(".yard-art").evaluate(image => image.decode());
    await page.screenshot({path:path.join(out,"yard-overall-rank.png")});
    await chase.tap();
    await page.waitForFunction(() => {
      const x = parseFloat(document.querySelector("#currentSkinPreview").style.left);
      return x > 45 && x < 60 && !document.querySelector("#clubHome").hidden;
    });
    await page.locator("#freePanel").waitFor();
    for (const selector of ['[data-vehicle="van"]','.mode-option[data-mode="parallel"]','[data-difficulty="easy"]']) {
      assert.equal(await page.locator(selector).getAttribute("aria-checked"),"true");
    }
    assert.equal(await page.locator("#setupTitle").innerText(), "目标 3.50 分");
    assert(await page.locator("#challengeSetupBody").isHidden());
    assert.equal(await page.evaluate(()=>window.rankTest.game.state),"ready");
    await page.locator("#recommendedCar").evaluate(image => image.decode());
    await page.screenshot({path:path.join(out,"rank-chase-setup.png")});
    for (const [width,height] of [[320,568],[1440,900]]) {
      await page.setViewportSize({width,height});
      const start = await page.locator("#startButton").boundingBox();
      assert(start.y >= 0 && start.y + start.height <= height);
      assert(await page.locator("#editRecommendation").isVisible());
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),false);
    }
    await page.setViewportSize({width:390,height:844});
    await page.locator("#editRecommendation").tap();
    assert.equal(await page.locator("#editRecommendation").getAttribute("aria-expanded"),"true");
    await page.locator('[data-difficulty="hard"]').tap();
    assert.match(await page.locator("#posterCopy").innerText(), /选好车型和科目/);
    await page.locator("#backToClub").tap();
    const partial = await page.evaluate(() => window.rankTest.chooseChaseGoal({},20200));
    assert.equal(partial.hint,"先提高这项纪录");
    assert.equal(partial.difficulty,"hell");
    // Replaying a scored configuration adds only its improvement. Historical local
    // bests can guide selection but never substitute for cloud points.
    const replay = await page.evaluate(() => {
      const bests = {};
      for (const vehicle of ["car","van","truck"]) {
        for (const mode of ["reverse","parallel"]) {
          for (const [difficulty,score] of [["easy",60],["hard",80],["hell",100]]) {
            bests[[vehicle,mode,difficulty].join(":")] = score;
          }
        }
      }
      bests["van:parallel:easy"] = 30;
      return window.rankTest.chooseChaseGoal(bests, 141349);
    });
    assert.equal(replay.vehicle,"van");
    assert.equal(replay.mode,"parallel");
    assert.equal(replay.difficulty,"easy");
    assert.equal(replay.title,"目标 33.50 分");
    await page.evaluate(() => window.failCloud=true);
    await returnWith({status:"EXACT",rank:12,score:256.11},[{rank:11,score:259.60}]);
    await page.waitForFunction(() => document.querySelector("#chaseRank").textContent === "重试推荐");
    await page.evaluate(() => window.failCloud=false);
    await chase.tap();
    await page.waitForFunction(() => document.querySelector("#chaseRank").textContent === "去追分" && !document.querySelector("#chaseRank").disabled);
    await page.locator("#homeRankBoard").tap();
    assert.equal(await page.locator('[data-rank-vehicle="overall"]').getAttribute("aria-pressed"),"true");
    await page.locator("#closeLeaderboard").tap();
    await returnWith({status:"EXACT",rank:101,score:80.12}, [{rank:100,score:80.12}]);
    await expectCard("第 101 名","与上一名同分");
    assert(await chase.isVisible());
    await returnWith({status:"EXACT",rank:102,score:80});
    await expectCard("第 102 名","暂无上一名分差");
    assert(await chase.isHidden());
    await returnWith({status:"OVER_LIMIT",rank:null,score:null});
    await expectCard("500 名以外","暂无上一名分差");
    await returnWith({status:"NOT_PARTICIPATING",rank:null,score:null});
    await expectCard("未上榜","通关停车挑战，留下首分");
    await returnWith({status:"NO_SCORE"});
    await expectCard("未上榜","通关停车挑战，留下首分");
    await page.evaluate(() => window.failList=true);
    await returnWith({status:"EXACT",rank:12,score:256.11});
    await expectCard("第 12 名","暂无上一名分差");
    await page.evaluate(() => { window.failList=false; window.hold=true; });
    await returnWith({status:"EXACT",rank:12,score:256.11});
    await page.waitForFunction(() => !!window.finishOld);
    await page.evaluate(() => window.hold=false);
    await returnWith({status:"EXACT",rank:1,score:301},[{rank:1,score:301},{rank:2,score:299.15}]);
    await expectCard("第 1 名","领先第二名 1.85 分");
    await page.evaluate(() => { window.finishOld(); window.hold=false; });
    await expectCard("第 1 名","领先第二名 1.85 分");
    assert.equal(await chase.innerText(),"扩大领先");
    await page.screenshot({path:path.join(out,"leader-yard.png")});
    await chase.tap();
    await page.locator("#freePanel").waitFor();
    assert.equal(await page.locator("#startStamp").innerText(),"扩大领先");
    assert.match(await page.locator("#posterCopy").innerText(),/刷新自己的综合分/);
    await page.locator("#backToClub").tap();
    await expectCard("第 1 名","领先第二名 1.85 分");
    await page.locator('[data-journey="free"]').tap();
    await page.locator("#startButton").tap();
    await page.evaluate(() => {
      const {game,showResult} = window.rankTest;
      game.state = "success"; game.elapsed = 12; showResult(true);
    });
    await page.waitForFunction(() => !!window.finishScore);
    await page.locator("#changeDifficultyButton").tap();
    await page.locator("#backToClub").tap();
    await expectCard("第 1 名","领先第二名 1.85 分");
    await page.evaluate(() => window.finishScore());
    await expectCard("第 3 名","距上一名 1.75 分");
    for (const [width,height] of [[320,568],[1440,900]]) {
      await page.setViewportSize({width,height});
      const rank = await page.locator("#homeRankBoard").boundingBox();
      assert(rank.height>=44 && rank.y+rank.height<=height && rank.width<=430);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    }
    // Each leg uses the original overall-score benchmark, even when leaderboard rows move.
    await page.setViewportSize({width:390,height:844});
    await page.reload();
    await expectCard("第 12 名","距上一名 3.49 分");
    await chase.tap();
    await page.locator("#freePanel").waitFor();
    async function finishChase(score, rank) {
      await page.locator("#startButton").tap();
      await page.evaluate(({score,rank}) => {
        const {game,showResult} = window.rankTest;
        window.afterRank = rank;
        window.finishScore = null;
        window.rows = [{rank:11,score:299.99}];
        game.state = "success"; game.hits = Math.floor((60 - score) / 5);
        game.elapsed = (60 - game.hits * 5 - score) * game.timeLimit / 20;
        showResult(true);
      }, {score,rank});
      await page.waitForFunction(() => !!window.finishScore);
      assert(await page.locator("#continueChase").isHidden());
      await page.evaluate(holdRank => {
        const old = window.mine;
        window.finishScore();
        if (holdRank) { window.updatedMine = window.mine; window.mine = old; }
      }, score === 2.50);
      if (score === 2.50) {
        await page.waitForFunction(() => document.querySelector("#chaseStanding").textContent.includes("名次更新中"));
        assert.equal(await page.locator("#chaseRemaining").innerText(),"距目标还差 0.99 分");
        await page.evaluate(() => { window.mine=window.updatedMine; });
        await page.locator("#refreshChaseStanding").tap();
      }
      await page.waitForFunction(rank => document.querySelector("#chaseStanding").textContent.includes("第 " + rank + " 名"),rank);
      assert.equal(await page.locator("#resultTitle").innerText(),"本局通关");
    }
    await finishChase(2.50,12);
    assert.match(await page.locator("#chaseBenchmark").textContent(),/第 11 名 · 259.60 分/);
    assert.equal(await page.locator("#chaseRemaining").innerText(),"距目标还差 0.99 分");
    await page.screenshot({path:path.join(out,"chase-result-close.png"), animations:"disabled"});
    await page.locator("#continueChase").tap();
    await page.locator("#freePanel").waitFor();
    assert.equal(await page.locator("#setupTitle").innerText(),"目标 3.50 分");
    assert.equal(await page.evaluate(()=>window.rankTest.game.state),"ready");
    await finishChase(3.49,12);
    assert.equal(await page.locator("#chaseVerdict").innerText(),"已追平目标成绩");
    assert.match(await page.locator("#chaseRemaining").innerText(),/0.01 分/);
    await page.locator("#continueChase").tap();
    await page.locator("#freePanel").waitFor();
    await page.evaluate(() => window.failList = true);
    await finishChase(3.50,9);
    assert.equal(await page.locator("#chaseStanding").innerText(),"综合榜 · 第 12 名 → 第 9 名");
    assert.match(await page.locator("#chaseVerdict").innerText(),/已超过/);
    assert(await page.locator("#chaseAgain").isHidden());
    assert(await page.locator("#continueChase").isHidden());
    const nextButton = page.locator("#chaseNext");
    await page.waitForFunction(() => document.querySelector("#nextRankGap").textContent === "暂未查到新的上一名");
    assert(await nextButton.isHidden());
    await page.evaluate(() => { window.failList = false; window.rankTimeOffset += 31000; });
    await page.locator("#refreshChaseStanding").tap();
    await nextButton.waitFor();
    assert.equal(await page.locator("#nextRankGap").innerText(),"距第 8 名还差 1.75 分");
    await page.screenshot({path:path.join(out,"chase-result-next.png"),animations:"disabled"});
    await nextButton.tap();
    await page.locator("#freePanel").waitFor();
    assert.equal(await page.evaluate(()=>window.rankTest.game.state),"ready");
    assert.equal(await page.locator("#clubHome").isHidden(),true);
    assert.equal(await page.locator("#setupTitle").innerText(),"目标 5.26 分");
    await finishChase(5.26,1);
    assert.match(await page.locator("#chaseBenchmark").textContent(),/第 8 名 · 261.36 分/);
    assert(await page.locator("#chaseAgain").isHidden());
    await page.waitForFunction(() => document.querySelector("#nextRankGap").textContent === "领先第二名 2.38 分");
    assert.equal(await nextButton.innerText(),"扩大领先");
    await nextButton.tap();
    await page.locator("#freePanel").waitFor();
    assert.equal(await page.locator("#setupTitle").innerText(),"目标 5.27 分");
    await page.locator("#recommendedCar").evaluate(image => image.decode());
    await page.screenshot({path:path.join(out,"leader-setup.png"),animations:"disabled"});
    await page.evaluate(() => window.nextLead = 2.98);
    await finishChase(6.26,1);
    assert.match(await page.locator("#chaseVerdict").innerText(),/综合分 \+1.00 分/);
    await nextButton.waitFor();
    assert.equal(await page.locator("#chaseStanding").innerText(),"综合榜第 1 名 · 领先扩大 0.60 分");
    assert(await page.locator("#resultCopy").isHidden());
    await page.screenshot({path:path.join(out,"leader-result.png"),animations:"disabled"});
    assert(await page.locator("#nextLevel").isHidden());
    assert(await page.locator("#chaseBenchmark").isHidden());
    await page.locator("#runDetails summary").tap();
    assert(await page.locator("#chaseBenchmark").isVisible());
    assert(await page.locator("#resultAdvice").isVisible());
    assert(await page.locator("#resultCopy").isVisible());
    await page.locator("#changeDifficultyButton").tap();
    await page.locator("#backToClub").tap();
    await page.locator('[data-journey="free"]').tap();
    await page.evaluate(() => window.nextLead = 2.38);
    await finishChase(6.50,1);
    await nextButton.waitFor();
    assert.match(await page.locator("#nextRankGap").innerText(),/领先第二名 2.38 分/);
    assert.equal(await page.locator("#chaseStanding").innerText(),"综合榜第 1 名 · 领先缩小 0.60 分");
    await nextButton.tap();
    await finishChase(6.75,1);
    await nextButton.waitFor();
    assert.equal(await page.locator("#chaseStanding").innerText(),"综合榜第 1 名 · 领先优势持平");
    await nextButton.tap();
    // No runner-up at departure: only the present lead is known at settlement.
    await page.evaluate(() => window.rows = [window.mine]);
    await finishChase(7,1);
    await nextButton.waitFor();
    assert.equal(await page.locator("#chaseStanding").innerText(),"守住第 1 名");
    assert.equal(await page.locator("#nextRankGap").innerText(),"领先第二名 2.38 分");
    await page.locator("#changeDifficultyButton").tap();
    await page.locator("#backToClub").tap();
    await returnWith({status:"EXACT",rank:1,score:320},[{rank:1,score:320},{rank:2,score:320}]);
    await expectCard("第 1 名","与第二名同分");
    await page.evaluate(() => window.failList=true);
    await returnWith({status:"EXACT",rank:1,score:320});
    await expectCard("第 1 名","暂无第二名分差");
    await page.waitForFunction(() => document.querySelector("#chaseRank").textContent === "扩大领先" && !document.querySelector("#chaseRank").disabled);
    await page.evaluate(() => window.failList=false);
    await returnWith({status:"EXACT",rank:1,score:1440},[{rank:1,score:1440},{rank:2,score:1400}]);
    await expectCard("第 1 名","领先第二名 40.00 分");
    assert(await chase.isHidden());
    await page.locator('[data-journey="free"]').tap();
    await page.locator('.difficulty-option[data-difficulty="hell"]').tap();
    await page.locator("#startButton").tap();
    await page.evaluate(() => {
      const {game,registerImpact,skipFailureAnimation} = window.rankTest;
      registerImpact(20 * game.layout.scale);
      skipFailureAnimation();
    });
    await page.waitForFunction(() => document.querySelector("#chaseStanding").textContent === "综合榜第 1 名");
    assert.equal(await page.locator("#resultTitle").innerText(),"碰撞失败");
    assert.equal(await page.locator("#challengeScore").innerText(),"未通关");
    await page.screenshot({path:path.join(out,"ranked-contact-failure.png"),animations:"disabled"});
    await page.evaluate(() => { window.denyRank = true; window.rankTimeOffset += 31000; });
    await page.locator("#changeDifficultyButton").tap();
    await page.locator("#backToClub").tap();
    await page.locator("#homeRankBoard").waitFor({state:"hidden"});
    assert(await page.locator("#clubRanks").isVisible(), "denied public rankings preserve personal scores");
    await page.locator('[data-journey="free"]').tap();
    assert.equal(await page.locator("#openLeaderboardLabel").innerText(), "个人纪录");
    console.log("PASS chase settlement: frozen benchmark, deficit, delayed ranking, tie, next opponent after overtake, direct setup and first place");
    console.log("PASS lobby rank and chase: cloud improvement targets, partial gains, exact gap, ties, drive before setup, preselected challenge, retry and mobile layout");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
