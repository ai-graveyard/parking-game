/* Development server only. This file is not part of the offline game. */
(function () {
  "use strict";
  var host = window.location.hostname;
  if (["127.0.0.1", "localhost", "[::1]"].indexOf(host) < 0 || window.xhs) return;
  var active = new URLSearchParams(window.location.search).get("simulate") === "1";
  var previewParams = new URLSearchParams(window.location.search);
  if (active) document.querySelector("#game").dataset.authorRewardEnabled = previewParams.get("reward") === "0" ? "false" : "true";
  var resultScene = /^share-(record|stars|podium|crash)$/.test(previewParams.get("scene") || "") ? previewParams.get("scene") : "";
  var embedded = active && previewParams.get("embed") === "1";
  var root = document.createElement("div");
  root.id = "localPreview";
  root.className = "is-docked";
  root.hidden = previewParams.get("embed") === "1";
  document.body.appendChild(root);
  var shadow = root.attachShadow({ mode: "open" });
  shadow.innerHTML = '<style>' +
    ':host{--gutter:max(0px,calc((100vw - var(--game-max-width)) / 2));position:fixed;z-index:1000000;bottom:8px;right:calc(var(--gutter) + 8px);font:13px/1.5 -apple-system,"PingFang SC",sans-serif;color:#172126;max-width:calc(100% - 16px)}' +
    '*{box-sizing:border-box}button{font:inherit;cursor:pointer;border:1px solid #a9b7bb;border-radius:7px;padding:8px 10px;background:#fff;color:#172126}button:disabled{opacity:.45;cursor:default}button:focus{outline:2px solid #16706a;outline-offset:2px}' +
    '[hidden]{display:none!important}.badge{background:#183e3a;color:#fff;border:1px solid #a2c5ba;box-shadow:0 2px 10px #0003;font-size:12px}.panel{width:290px;max-width:100%;background:#f5faf8;border:1px solid #9eb9ad;border-radius:12px;padding:14px;margin-bottom:7px;box-shadow:0 5px 25px #0003;max-height:65vh;overflow-y:auto}' +
    ':host(.is-docked){right:var(--gutter);bottom:45%}.panel[hidden]+.badge{width:24px;padding:7px 3px;writing-mode:vertical-rl;border-radius:6px 0 0 6px}' +
    'h3{margin:0 0 8px;font-size:15px}p{margin:7px 0;font-size:12px}small{display:block;color:#536a63} .actions{display:flex;flex-wrap:wrap;margin:6px -3px}.actions button{margin:3px;flex:1 1 43%}.notice{color:#326958}a{color:#075d52}' +
    '.dialog{position:fixed;top:0;right:var(--gutter);bottom:0;left:var(--gutter);background:#071b1bbd;display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto}.dialog-card{width:340px;max-width:100%;max-height:90vh;overflow-y:auto;background:#fffdf5;border-radius:14px;padding:18px;box-shadow:0 5px 30px #0005}.dialog-card h3{font-size:20px}.dialog-card img{display:block;width:auto;height:auto;max-width:100%;max-height:32vh;margin:10px auto;object-fit:contain}.dialog-card textarea{width:100%;min-height:76px;resize:vertical;font:12px/1.5 inherit;padding:8px;border:1px solid #bacac3;border-radius:6px}.confirm{background:#1f7468;color:white}.dialog-card .actions{margin-top:12px}' +
    '.panel,.dialog-card{position:relative}.panel h3,.dialog-card>small,.dialog-card h3{padding-right:38px}.close{position:absolute;top:6px;right:6px;width:44px;height:44px;padding:0;font-size:25px;line-height:1;background:transparent;border-color:transparent}' +
    '</style>' +
    '<section class="panel" id="panel" hidden><h3>本地模拟 · 不会实际关注或发布</h3><p id="summary">正在准备…</p><div class="actions"><button id="unfollowed">预览未关注</button><button id="followed">预览已关注</button><button id="timeout">立即超时</button><button id="resetDay">重置今日额度</button><button id="crushReplay">重播秤砣</button><button id="crushImpact">秤砣落地定格</button><button id="crushSettled">压扁车辆定格</button></div><p class="notice" id="notice">12 关课程全部开放；开始一关后可点“立即超时”体验救场。</p><small>模拟存档独立保存。刷新保留模拟状态。</small><p><a id="normal">退出模拟模式</a></p></section>' +
    '<button class="badge" id="toggle">本地模拟</button>' +
    '<section class="dialog" id="dialog" role="dialog" aria-modal="true" aria-labelledby="dialogTitle" hidden><div class="dialog-card"><small>本地模拟 · 不会执行真实平台操作</small><h3 id="dialogTitle"></h3><p id="dialogCopy"></p><img id="noteImage" alt="本次分享图片预览" hidden><textarea id="noteText" aria-label="模拟笔记正文" hidden></textarea><div class="actions"><button class="confirm" id="confirm">模拟成功</button><button id="cancel">取消</button><button id="fail">模拟失败</button></div></div></section>';
  var $ = function (id) { return shadow.getElementById(id); };
  if (embedded) $("toggle").hidden = true;
  function setPanelOpen(open) {
    $("panel").hidden = !open;
    root.classList.toggle("is-docked", !open);
    $("toggle").setAttribute("aria-expanded", String(open));
  }
  function addClose(parent, id, label) {
    var button = document.createElement("button");
    button.id = id; button.className = "close"; button.type = "button";
    button.textContent = "×"; button.setAttribute("aria-label", label); button.title = label;
    parent.insertBefore(button, parent.firstChild);
    return button;
  }
  addClose($("panel"), "panelClose", "收起本地模拟").onclick = function () { setPanelOpen(false); $("toggle").focus(); };
  addClose($("dialog").querySelector(".dialog-card"), "dialogClose", "取消并关闭模拟弹框").onclick = function () { settle("cancel"); };
  var url = new URL(window.location.href);
  url.searchParams.delete("simulate");
  $("normal").href = url.href;
  if (!active) {
    $("toggle").textContent = "开启本地模拟";
    $("toggle").onclick = function () { url.searchParams.set("simulate", "1"); window.location.href = url.href; };
    return;
  }
  $("toggle").onclick = function () { setPanelOpen($("panel").hidden); };
  document.addEventListener("pointerdown", function (event) {
    if (event.composedPath().indexOf(root) < 0) setPanelOpen(false);
  });
  var prefix = "parking-game.local-simulation.v1.";
  if (embedded) prefix = "parking-game.screen-preview.v1." + (previewParams.get("device") || "default").replace(/[^a-z0-9-]/gi, "") + ".";
  var memory = {};
  var storage = {
    getItem: function (key) { if (resultScene) return memory[key] || null; try { return window.localStorage.getItem(prefix + key); } catch (_) { return memory[key] || null; } },
    setItem: function (key, value) { memory[key] = String(value); if (!resultScene) try { window.localStorage.setItem(prefix + key, String(value)); } catch (_) {} }
  };
  var following = storage.getItem("following") === "1";
  var controller = null;
  var pending = null;
  var tempImagePath = "temp://local-preview/share.png";
  var tempImage = "";
  storage.setItem("parking-game.intro.v1", "true");
  function setFollowing(value) { following = value; storage.setItem("following", value ? "1" : "0"); }
  function deliver(options, name, data) {
    var value = Object.assign({ errMsg: name + ":ok" }, data);
    if (options && typeof options.success === "function") { options.success(value); return; }
    return Promise.resolve(value);
  }
  function dialog(name, options) {
    if (pending) { if (options.fail) options.fail({errCode:10003,errMsg:name+":fail pending"}); return; }
    pending = { name: name, options: options, returnFocus: shadow.activeElement || document.activeElement };
    setPanelOpen(false);
    var comment = name === "interactionOpenApi";
    if (comment) {
      $("dialogTitle").textContent = "模拟评论草稿";
      $("dialogCopy").textContent = "真机会先关闭游戏，再打开评论区。这里可以预览附图、编辑草稿和模拟返回。";
      $("confirm").textContent = "模拟打开评论区";
    } else if (name === "rewardAuthor") {
      $("dialogTitle").textContent = "模拟赞赏作者";
      $("dialogCopy").textContent = "可以测试打开面板、取消和失败。模拟不会产生付款。";
      $("confirm").textContent = "模拟打开成功";
    } else if (name === "followAuthor") {
      $("dialogTitle").textContent = "模拟关注作者";
      $("dialogCopy").textContent = "确认后更新模拟关注状态。";
      $("confirm").textContent = "模拟关注成功";
    } else {
      $("dialogTitle").textContent = "模拟笔记发布";
      $("dialogCopy").textContent = options.title || "分享战绩";
      $("confirm").textContent = "模拟发布成功";
    }
    var media = comment ? options.payload.media_bean : options.mediaInfo && options.mediaInfo.image_resources;
    var image = media && media[0] && (comment ? media[0].cover_image_url : media[0].url);
    $("noteImage").hidden = !image;
    if (image) $("noteImage").src = image === tempImagePath ? tempImage : image;
    $("noteText").hidden = !comment && !media;
    $("noteText").setAttribute("aria-label", comment ? "模拟评论正文" : "模拟笔记正文");
    $("noteText").value = (comment ? options.payload.content : options.content) || "";
    if (embedded) root.hidden = false;
    $("dialog").hidden = false;
    $("confirm").focus();
  }
  function settle(outcome) {
    if (!pending) return;
    var request = pending; pending = null;
    $("dialog").hidden = true;
    if (embedded) root.hidden = true;
    $("noteImage").removeAttribute("src");
    if (outcome === "success") {
      if (request.name === "followAuthor") setFollowing(true);
      deliver(request.options, request.name, request.name === "followAuthor" ? {follow_status:1} :
        request.name === "interactionOpenApi" ? {routed:true, savedToAlbum:false} : {});
    } else if (request.options.fail) request.options.fail({errCode:outcome === "cancel" ? 20002 : 10002,errMsg:request.name+":fail simulated " + outcome});
    if (request.name === "interactionOpenApi") {
      $("notice").textContent = "翻车评论草稿预览已结束。";
    } else if (request.name === "rewardAuthor") {
      $("notice").textContent = "本次赞赏模拟已结束。";
    } else if (request.name === "followAuthor") {
      $("notice").textContent = outcome === "success" ? "模拟关注成功。" : "已模拟取消或失败，可重新领取。";
    } else {
      $("notice").textContent = outcome === "success" ? "模拟发布成功。" : "已模拟取消或失败，可重新分享。";
    }
    if (request.returnFocus && typeof request.returnFocus.focus === "function") request.returnFocus.focus();
  }
  $("confirm").onclick = function () { settle("success"); };
  $("cancel").onclick = function () { settle("cancel"); };
  $("fail").onclick = function () { settle("fail"); };
  shadow.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && (pending || !$("panel").hidden)) {
      event.preventDefault(); event.stopPropagation();
      if (pending) settle("cancel");
      else { setPanelOpen(false); $("toggle").focus(); }
      return;
    }
    if (pending && event.key === "Tab") {
      var buttons = [$("dialogClose"), $("noteText"), $("confirm"), $("cancel"), $("fail")].filter(function (el) { return !el.hidden; });
      var index = buttons.indexOf(shadow.activeElement);
      if (event.shiftKey && index <= 0) { event.preventDefault(); buttons[buttons.length - 1].focus(); }
      else if (!event.shiftKey && index === buttons.length - 1) { event.preventDefault(); buttons[0].focus(); }
    }
  });
  // Fictional players live only in this loopback preview; never submit to a service.
  var rankNames = ["倒车一把过", "车位收藏家", "奶茶不加冰", "今天也没压线", "阿橘的方向盘", "晚风慢慢开", "停车场显眼包", "小熊打转向", "你（模拟）", "杭州老司机", "周末练车中", "一只会倒车的猫", "芝士小土豆", "方向盘有自己的想法", "稳稳停进去", "路边的阿白", "倒库练习生", "柠檬气泡水", "早八不迟到", "车尾刚刚好", "松弛感司机", "停好就下班", "月亮也靠边", "小王不蹭墙", "慢半拍选手", "今天第七把", "橘子汽水", "努力拿驾照", "山路十八弯", "让让我先停", "饭团出发啦", "人菜但爱玩", "车位有点窄", "新手请多关照", "再来亿次", "终于停进去了"];
  var rankBoards = {};
  function previewRanks(board, period) {
    var key = board + ":" + period;
    if (!rankBoards[key]) {
      if (resultScene === "share-podium" && Number(board) === 4) {
        rankBoards[key] = [68, 51, 45, 40].map(function (score, i) {
          return { nickname: i === 3 ? "你（模拟）" : rankNames[i], score: score, avatar: null };
        });
      } else if (Number(board) === 4) {
        var sources = [1, 2, 3].map(function (source) { return previewRanks(source, "all"); });
        rankBoards[key] = rankNames.map(function (name) {
          var cents = sources.reduce(function (sum, rows) {
            var entry = rows.filter(function (row) { return row.nickname === name; })[0];
            return sum + Math.round(entry.score * 100);
          }, 0);
          return {nickname:name, score:cents / 100, avatar:null};
        }).sort(function (a, b) { return b.score - a.score; });
      } else {
      var offset = (Number(board) - 1) * 3 + Math.max(0, ["all", "month", "week", "day"].indexOf(period));
      rankBoards[key] = rankNames.map(function (_, i) {
        return { nickname: rankNames[(i + offset) % rankNames.length], score: Number((438.76 - offset * .31 - i * 1.27).toFixed(2)), avatar: null };
      });
      }
    }
    return rankBoards[key].map(function (entry, i) {
      return { rank: i + 1, nickname: entry.nickname, score: entry.score, avatar: null };
    });
  }
  var cloudScores = [];
  window.xhs = { launchOptions: { miniToolEnv: { buildVersion: 9533000 } }, miniTool: {
    getStorage: function (o) { return deliver(o,"getStorage",{data:storage.getItem(o.key)}); },
    setStorage: function (o) { storage.setItem(o.key,o.data); return deliver(o,"setStorage",{}); },
    getFollowStatus: function (o) { return deliver(o,"getFollowStatus",{follow_status:following ? 1 : 0}); },
    followAuthor: function (o) { dialog("followAuthor",o); },
    rewardAuthor: function (o) { dialog("rewardAuthor",o); },
    writeTempFile: function (o) { tempImage = o.data; return deliver(o,"writeTempFile",{filePath:tempImagePath}); },
    postNote: function (o) { dialog("postNote",o); },
    interactionOpenApi: function (o) { dialog("interactionOpenApi",o); },
    queryCloudStorage: function (o) { return deliver(o, "queryCloudStorage", {items:cloudScores, hasMore:false}); },
    addCloudStorage: function (o) { var item = {id:String(cloudScores.length), collection:o.collection, content:o.items[0].content}; cloudScores.push(item); return deliver(o, "addCloudStorage", {data:[{id:item.id, status:"SUCCESS"}]}); },
    getRankList: function (o) { return deliver(o, "getRankList", {data:previewRanks(o.board, o.period)}); },
    getMyRank: function (o) {
      var mine = previewRanks(o.board, o.period).filter(function (entry) { return entry.nickname === "你（模拟）"; })[0];
      return deliver(o, "getMyRank", {status:"EXACT", rank:mine.rank, score:mine.score});
    },
    submitScore: function (o) {
      ["all", "month", "week", "day"].forEach(function (period) {
        previewRanks(o.board, period);
        var rows = rankBoards[o.board + ":" + period];
        rows.forEach(function (entry) { if (entry.nickname === "你（模拟）") entry.score = Math.max(entry.score, o.score); });
        rows.sort(function (a, b) { return b.score - a.score; });
      });
      var best = previewRanks(o.board, "all").filter(function (entry) { return entry.nickname === "你（模拟）"; })[0].score;
      return deliver(o, "submitScore", {score:best});
    }
  }};
  var rankPreviewLabel = document.querySelector(".rank-preview-label");
  rankPreviewLabel.textContent = "效果预览 · 全部为模拟用户";
  rankPreviewLabel.hidden = false;
  window.ParkingLocalPreview = { storage: storage, setFollowing: setFollowing,
    screenShare: function (levelId, success) { return embedded && controller ? controller.screenShare(levelId, success) : null; },
    screenScene: function (levelId, scene) { return embedded && controller ? controller.screenScene(levelId, scene) : false; },
    attach: function (value) { controller = value; } };
  if (embedded) window.xhs.miniTool.getWindowInfo = function (options) {
    var top = Math.max(0, Math.min(100, Number(previewParams.get("safeTop")) || 0));
    var bottom = Math.max(0, Math.min(100, Number(previewParams.get("safeBottom")) || 0));
    return deliver(options, "getWindowInfo", {windowWidth:innerWidth, windowHeight:innerHeight,
      safeArea:{top:top, bottom:innerHeight-bottom}, menuButtons:{back:null, me:null, share:null}});
  };
  async function action(name, value) {
    if (!controller || pending) return;
    var ok = await controller[name](value);
    $("notice").textContent = ok ? "场景已切换；可收起面板，继续体验游戏。" : "请等当前流程完成后再切换。";
    if (ok && (name === "timeout" || name === "crushPreview")) setPanelOpen(false);
    updatePanel();
  }
  $("unfollowed").onclick = function () { action("setFollowing",false); };
  $("followed").onclick = function () { action("setFollowing",true); };
  $("resetDay").onclick = function () { action("resetDay"); };
  $("timeout").onclick = function () { action("timeout"); };
  $("crushReplay").onclick = function () { action("crushPreview", null); };
  $("crushImpact").onclick = function () { action("crushPreview", .96); };
  $("crushSettled").onclick = function () { action("crushPreview", 2.6); };
  var resultSceneShown = false;
  function updatePanel() {
    var state = controller && controller.state();
    var busy = !state || !state.ready || Boolean(pending);
    ["unfollowed","followed","resetDay","timeout","crushReplay","crushImpact","crushSettled"].forEach(function (id) { $(id).disabled = busy; });
    if (!state) return;
    if (state.ready && resultScene && !resultSceneShown) {
      resultSceneShown = controller.shareResult(resultScene);
    }
    if (state.ready && previewParams.get("scene") === "leaderboard") {
      if (controller.screenScene(1, "leaderboard")) previewParams.delete("scene");
    }
    var labels = { ready:"选关中",playing:"驾驶中",paused:"已暂停",rescue:"等待救场",resuming:"准备继续",assessment:"秤砣重砸中",tank:"坦克碾压中",success:"已通关",failed:"挑战失败" };
    $("summary").textContent = (following ? "已关注" : "未关注") + " · " + (state.used ? "今日续时已使用" : "今日续时可用") + " · " + (labels[state.state] || state.state);
    $("toggle").textContent = "模拟 · " + (following ? "已关注" : "未关注") + ( $("panel").hidden ? " ▴" : " ▾");
  }
  window.setInterval(updatePanel, 300);
  updatePanel();
})();
