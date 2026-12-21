/* ===== r21 overlay ===== */
/* r21 覆蓋層：海浪白噪音 / 飲食區塊 / 專注圖示（疊在 r20 之上，不改原程式） */
(function () {
  "use strict";
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ================= 1. 海浪白噪音 =================
     真實錄音（CC0）串流優先，失敗自動退回 Web Audio 合成海浪。
     出處見頁面飲食區塊下方來源列與試用報告。 */
  var OCEAN_SRC = "audio/ocean.mp3"; // 由建置時填入；空字串=只用合成
  var oceanOn = LS.get("r21-ocean-on", "1") === "1";
  var oceanVol = parseFloat(LS.get("r21-ocean-vol", "0.5"));
  if (!(oceanVol >= 0 && oceanVol <= 1)) oceanVol = 0.5;
  var audioEl = null, audioOK = false, actx = null, synth = null, playing = false, fadeTimer = null;

  function ensureAudioEl() {
    if (!OCEAN_SRC) return null;
    if (!audioEl) {
      audioEl = new Audio(OCEAN_SRC);
      audioEl.loop = true; audioEl.preload = "auto"; audioEl.crossOrigin = "anonymous";
      audioEl.addEventListener("canplay", function () { audioOK = true; });
      audioEl.addEventListener("error", function () { if (!audioEl.dataset.fb) { audioEl.dataset.fb = "1"; audioEl.src = "https://cdn.freesound.org/previews/456/456899_9518146-hq.mp3"; if (playing) audioEl.play().catch(function(){}); return; } audioOK = false; if (playing) startSynth(); });
    }
    return audioEl;
  }
  function ensureCtx() {
    if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; actx = new AC(); }
    if (actx.state === "suspended") actx.resume().catch(function () {});
    return actx;
  }
  /* 合成海浪：粉紅噪音 → 低通(潮汐 LFO 掃頻) → 增益(潮汐包絡 LFO)，兩層不同週期避免機械感 */
  function startSynth() {
    var ctx = ensureCtx(); if (!ctx || synth) return;
    var len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + 0.029591 * w; b1 = 0.985 * b1 + 0.032534 * w; b2 = 0.95 * b2 + 0.048056 * w;
      d[i] = (b0 + b1 + b2 + w * 0.05) * 3.2;
    }
    var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 520; lp.Q.value = 0.4;
    var g = ctx.createGain(); g.gain.value = 0;
    var lfoF = ctx.createOscillator(), lfoFG = ctx.createGain();
    lfoF.frequency.value = 0.07; lfoFG.gain.value = 300;           // 約14秒一波：濾波開合
    lfoF.connect(lfoFG); lfoFG.connect(lp.frequency);
    var lfoG = ctx.createOscillator(), lfoGG = ctx.createGain();
    lfoG.frequency.value = 0.055; lfoGG.gain.value = 0.16;          // 約18秒一波：音量起伏
    lfoG.connect(lfoGG); lfoGG.connect(g.gain);
    src.connect(lp); lp.connect(g); g.connect(ctx.destination);
    src.start(); lfoF.start(); lfoG.start();
    synth = { src: src, g: g, lfoF: lfoF, lfoG: lfoG, base: 0.34 };
    g.gain.setTargetAtTime(synth.base * oceanVol, ctx.currentTime, 1.2);
  }
  function stopSynth() {
    if (!synth || !actx) { synth = null; return; }
    var s = synth; synth = null;
    s.g.gain.setTargetAtTime(0, actx.currentTime, 0.4);
    setTimeout(function () { try { s.src.stop(); s.lfoF.stop(); s.lfoG.stop(); } catch (e) {} }, 1600);
  }
  function oceanStart() {
    if (playing || !oceanOn) return; playing = true;
    var el = ensureAudioEl();
    if (el && audioOK !== false) {
      el.volume = 0;
      var p = el.play();
      if (p && p.catch) p.catch(function () { audioOK = false; if (playing) startSynth(); });
      clearInterval(fadeTimer);
      fadeTimer = setInterval(function () {
        if (!playing) { clearInterval(fadeTimer); return; }
        el.volume = Math.min(oceanVol, el.volume + 0.03);
        if (el.volume >= oceanVol) clearInterval(fadeTimer);
      }, 120);
      /* 3 秒內沒真的播出來就退回合成 */
      setTimeout(function () { if (playing && el.paused) { audioOK = false; startSynth(); } }, 3000);
    } else startSynth();
  }
  function oceanStop() {
    if (!playing) return; playing = false;
    if (audioEl && !audioEl.paused) {
      clearInterval(fadeTimer);
      fadeTimer = setInterval(function () {
        audioEl.volume = Math.max(0, audioEl.volume - 0.05);
        if (audioEl.volume <= 0) { clearInterval(fadeTimer); audioEl.pause(); }
      }, 90);
    }
    stopSynth();
  }
  function applyVol() {
    if (audioEl && playing) audioEl.volume = oceanVol;
    if (synth && actx) synth.g.gain.setTargetAtTime(synth.base * oceanVol, actx.currentTime, 0.2);
  }
  /* 跟著計時狀態：有計時 running 就播，暫停/結束/待機就停 */
  setInterval(function () {
    var run = false;
    try {
      var reg = window.EYTimer && window.EYTimer._reg;
      if (reg) for (var k in reg) if (reg[k].status === "running") { run = true; break; }
    } catch (e) {}
    if (run && oceanOn) oceanStart(); else oceanStop();
  }, 600);

  function oceanControl() {
    var wrap = document.createElement("span"); wrap.className = "r21-ocean";
    var btn = document.createElement("button"); btn.type = "button";
    var slider = document.createElement("input");
    slider.type = "range"; slider.min = "0"; slider.max = "100"; slider.value = String(Math.round(oceanVol * 100));
    slider.setAttribute("aria-label", "海浪音量");
    function paint() {
      btn.textContent = oceanOn ? "海浪・開" : "海浪・關";
      btn.setAttribute("aria-pressed", oceanOn ? "true" : "false");
      slider.style.display = oceanOn ? "" : "none";
    }
    btn.addEventListener("click", function () {
      oceanOn = !oceanOn; LS.set("r21-ocean-on", oceanOn ? "1" : "0");
      document.querySelectorAll(".r21-ocean").forEach(function (w) { w.dispatchEvent(new Event("r21-paint")); });
      if (!oceanOn) oceanStop();
    });
    slider.addEventListener("input", function () {
      oceanVol = slider.value / 100; LS.set("r21-ocean-vol", String(oceanVol)); applyVol();
      document.querySelectorAll(".r21-ocean input[type=range]").forEach(function (s) { if (s !== slider) s.value = slider.value; });
    });
    wrap.addEventListener("r21-paint", paint);
    wrap.appendChild(btn); wrap.appendChild(slider); paint();
    return wrap;
  }
  function mountOcean() {
    var rtool = document.querySelector(".rtool");
    if (rtool && !rtool.querySelector(".r21-ocean")) rtool.insertBefore(oceanControl(), rtool.firstChild);
    var focus = document.querySelector("div.d3-focus");
    if (focus && !focus.querySelector(".r21-ocean")) focus.appendChild(oceanControl());
  }

  /* ================= 5. 專注中心圖示（統一線條 SVG） ================= */
  var S = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  function svg(inner) { return '<svg viewBox="0 0 64 64" ' + S + ' aria-hidden="true">' + inner + "</svg>"; }
  var ICONS = [
    [/掌敷|躺/, svg('<path d="M42 10a20 20 0 1 0 12 30A23 23 0 0 1 42 10Z"/><path d="M18 52h28"/>')],                       // 月＋地平線：閉眼休息
    [/冷敷/, svg('<path d="M32 8v48M12 20l40 24M52 20L12 44"/><path d="M32 8l-5 6M32 8l5 6M32 56l-5-6M32 56l5-6"/>')], // 雪花
    [/熱敷|太陽|紅光|陽光/, svg('<circle cx="32" cy="32" r="10"/><path d="M32 8v7M32 49v7M8 32h7M49 32h7M15 15l5 5M44 44l5 5M49 15l-5 5M20 44l-5 5"/>')], // 太陽
    [/望遠|遠眺|看遠/, svg('<path d="M6 48l16-20 10 12 8-9 18 17"/><circle cx="46" cy="16" r="5"/>')],               // 遠山＋日
    [/轉睛|眼球|繞圈/, svg('<path d="M32 32c-6-9-18-9-18 0s12 9 18 0c6-9 18-9 18 0s-12 9-18 0Z"/>')],                 // ∞ 眼球軌跡
    [/轉頭/, svg('<path d="M50 32a18 18 0 1 1-5-12"/><path d="M46 10v11H35"/>')],                                     // 圓形箭頭
    [/轉肩|肩膀/, svg('<path d="M12 44c4-14 12-20 20-20s16 6 20 20"/><path d="M12 44l-2 8M52 44l2 8"/><circle cx="32" cy="16" r="5"/>')], // 肩線＋頭
    [/開胸/, svg('<path d="M32 54V30"/><path d="M32 30C24 30 16 24 14 12c12 0 18 8 18 18ZM32 30c8 0 16-6 18-18-12 0-18 8-18 18Z"/>')], // 展開的葉
    [/伸展|拉長|側彎/, svg('<path d="M32 56V22"/><path d="M20 34l12-12 12 12"/><path d="M18 56h28"/>')],               // 向上伸展
    [/洗眼|洗眼睛/, svg('<path d="M32 8c8 12 14 20 14 29a14 14 0 1 1-28 0c0-9 6-17 14-29Z"/>')],                      // 水滴
    [/呼吸|禪定|冥想|靜坐/, svg('<path d="M46 14a22 22 0 1 0 6 16"/><circle cx="32" cy="32" r="3.5"/>')],              // 圓相＋中心
    [/洗衣服|洗衣/, svg('<path d="M22 12l-12 10 8 7v23h28V29l8-7-12-10a10 10 0 0 1-20 0Z"/>')],                        // 衣服
    [/掃地|拖地/, svg('<path d="M40 6L26 34"/><path d="M26 34l-10 20M26 34l-2 21M26 34l7 19M16 54h17"/>')],           // 掃帚
    [/洗廁所|廁所/, svg('<path d="M18 10h20v18H18z"/><path d="M14 28h30a4 4 0 0 1-4 6H24l-3 16H14l4-22"/>')],      // 馬桶（簡化）
    [/曬衣服|晾/, svg('<path d="M32 8a5 5 0 1 1 5 5c-3 0-5 2-5 5"/><path d="M32 18L8 42a3 3 0 0 0 2 5h44a3 3 0 0 0 2-5L32 18Z"/>')] // 衣架
  ];
  var ICON_DONE = svg('<path d="M46 14a22 22 0 1 0 6 16"/><path d="M23 33l7 7 12-14"/>');
  var ICON_DEFAULT = svg('<path d="M46 14a22 22 0 1 0 6 16"/>'); // 圓相
  function iconFor(name, done) {
    if (done) return ICON_DONE;
    for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(name)) return ICONS[i][1];
    return ICON_DEFAULT;
  }
  var lastIconKey = "";
  function paintFocusIcon() {
    var focus = document.querySelector("div.d3-focus");
    if (!focus || focus.hidden) return;
    var cue = focus.querySelector(".f-cue"), act = focus.querySelector(".f-act");
    if (!cue || !act) return;
    var done = focus.dataset.status === "done";
    var key = act.textContent + "|" + done;
    if (key === lastIconKey && cue.querySelector("svg")) return;
    lastIconKey = key;
    cue.innerHTML = iconFor(act.textContent, done);
  }
  setInterval(paintFocusIcon, 400);

  /* ================= 2/3/4. 飲食區塊 ================= */
  var DIET_GROUPS = [{"cat": "全穀雜糧", "items": [{"id": "d-grain", "note": "飯 1 碗／熟麵 2 碗／小地瓜 2 個／全麥吐司 2 片＝1 碗", "t": "主食吃到約 3 碗"}, {"id": "d-whole", "t": "其中未精製至少 1 碗（糙米、燕麥、地瓜、玉米、全麥）"}], "sub": "每天約 3 碗，未精製至少 1 碗"}, {"cat": "豆類蛋白", "items": [{"id": "d-pro1", "t": "早餐或點心 1 份（無糖豆漿 1 杯或蛋 1 個）"}, {"id": "d-pro2", "t": "午餐約 2 份（傳統豆腐 3 格＝1 份，約一掌心）"}, {"id": "d-pro3", "note": "1 份＝毛豆 50g／豆干約 1 又 1/4 片／嫩豆腐半盒；全穀＋豆類同餐，蛋白質互補；日本式：納豆、味噌等發酵豆類輪著吃", "t": "晚餐約 2 份（全素再加 1–2 份；活動量大也加）"}], "sub": "蛋奶素約豆 4 份＋蛋 1 份；全素豆約 6.5 份"}, {"cat": "蔬菜", "items": [{"id": "d-veg1", "t": "午餐蔬菜約 1.5 份（煮熟約 1 碗）"}, {"id": "d-veg2", "note": "1 份＝生重 100g；國健署素食指標：深色蔬菜、菇類、藻類每天各 1 份；小松菜鈣鐵都高，菇類補維生素D，旬之食材優先", "t": "晚餐蔬菜約 1.5 份，其中深色蔬菜至少 1 份"}], "sub": "每天 3 份（活動量大 4 份），深色至少 1 份"}, {"cat": "水果", "items": [{"id": "d-fruit", "note": "與正餐同食，維生素 C 幫助鐵吸收", "t": "水果 2 份（拳頭大 ×2）"}], "sub": "每天 2 份（活動量大 3 份）"}, {"cat": "乳品／鈣", "items": [{"id": "d-milk", "note": "全素改勾：傳統豆腐／豆干／鈣強化植物奶等高鈣來源至少 2 份", "t": "乳品 1.5 杯（共 360ml，早晚分著喝）"}], "sub": "蛋奶素乳品 1.5 杯；全素改高鈣豆製品"}, {"cat": "油脂與堅果種子", "items": [{"id": "d-nut", "t": "堅果種子 1 份（1 湯匙：杏仁 5 粒／花生 10 粒／核桃 2–3 顆）"}, {"id": "d-oil", "t": "烹調油適量，少油炸、醬料另外放"}], "sub": "堅果每天 1 份；烹調油全天約 4–5 茶匙內"}, {"cat": "素食特別注意", "items": [{"id": "v-b12", "note": "全素必勾——植物與藻類的 B12 不可靠；蛋奶素蛋奶吃太少也要補", "t": "B12 有著落：強化食品或補充劑"}, {"id": "v-iron", "note": "鐵：豆類、深綠蔬菜、黑芝麻；C：芭樂、奇異果、甜椒、番茄", "t": "有一餐「含鐵食物＋維生素 C」，餐後沒馬上喝茶咖啡"}, {"id": "v-ca", "t": "鈣來源至少 2–3 份（奶／傳統豆腐豆干／強化植物奶／深綠菜／黑芝麻）"}, {"id": "v-d", "t": "曬太陽 15–20 分鐘，或維生素 D 強化食品／補充劑"}, {"id": "v-omega", "note": "EPA/DHA 植物轉換有限，可考慮藻油每週 2–3 次；日本式可用亞麻仁油／紫蘇油，芝麻兼顧鈣與鋅", "t": "Omega-3：亞麻籽／奇亞籽／核桃有吃"}, {"id": "v-iodine", "note": "海藻補碘但勿過量（昆布尤其）；海鹽、岩鹽通常未加碘", "t": "廚房用加碘鹽（或海藻／含碘補充劑）"}], "sub": "依 AND 立場聲明與素食營養書籍"}];
  var DIET_SRC = "我的餐盤口訣：每天早晚一杯奶、每餐水果拳頭大、菜比水果多一點、飯跟蔬菜一樣多、豆魚蛋肉一掌心、堅果種子一茶匙。<br>份量來源：衛福部國健署 2018「每日飲食指南」<a href=\"https://www.hpa.gov.tw/544/728/n\" target=\"_blank\" rel=\"noopener\">每日飲食建議量</a>、<a href=\"https://www.hpa.gov.tw/543/8382/n\" target=\"_blank\" rel=\"noopener\">六大類代換表</a>、<a href=\"https://www.hpa.gov.tw/543/8365/n\" target=\"_blank\" rel=\"noopener\">素食飲食指標</a>（本頁以約 1,800 大卡、素食友善換算；指南全範圍：全穀雜糧 1.5–4 碗、豆魚蛋肉 3–8 份、乳品 1.5–2 杯、蔬菜 3–5 份、水果 2–4 份、油脂 3–7 茶匙＋堅果種子 1 份）。<br>素食提醒：美國 Academy of Nutrition and Dietetics 素食立場聲明（<a href=\"https://pubmed.ncbi.nlm.nih.gov/27886704/\" target=\"_blank\" rel=\"noopener\">2016</a>／<a href=\"https://pubmed.ncbi.nlm.nih.gov/39923894/\" target=\"_blank\" rel=\"noopener\">2025 更新</a>）、《蔬食營養聖經》（Becoming Vegan 中譯）；日本無官方素食指南，借日本型食生活（納豆味噌、小松菜、芝麻、海藻、菇類、旬之食材），參考農林水産省<a href=\"https://www.maff.go.jp/j/syokuiku/minna_navi/about/index.html\" target=\"_blank\" rel=\"noopener\">食事バランスガイド</a>。<br>一般成人參考，個人需求請諮詢營養師。<br>海浪聲：<a href=\"https://freesound.org/people/INNORECORDS/sounds/456899/\" target=\"_blank\" rel=\"noopener\">Zen Ocean Waves — INNORECORDS</a>，<a href=\"https://creativecommons.org/publicdomain/zero/1.0/\" target=\"_blank\" rel=\"noopener\">CC0</a> 授權（串流播放，失敗時自動改用合成海浪）。";
  var dayOffset = 0;
  function selDateStr() {
    var d = new Date(); d.setDate(d.getDate() + dayOffset);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function dietState() {
    try { return JSON.parse(LS.get("r21-diet", "{}")) || {}; } catch (e) { return {}; }
  }
  function buildDiet() {
    var card = document.querySelector(".card.diet");
    if (!card || card.dataset.r21) return;
    card.dataset.r21 = "1"; card.classList.add("r21-diet");
    var ds = selDateStr(), all = dietState(), checked = all[ds] || {};
    var total = 0, doneN = 0;
    var html = '<div class="gh-like"><h2>飲食</h2><small class="diet-count"></small></div>' +
      '<p class="diet-gloss">依國健署每日飲食指南（約 1,800 大卡、素食友善）。吃完一餐勾一餐，不用一次想全天。</p>';
    DIET_GROUPS.forEach(function (g) {
      html += '<div class="diet-cat">' + g.cat + (g.sub ? "<small>" + g.sub + "</small>" : "") + "</div>";
      g.items.forEach(function (it) {
        total++; if (checked[it.id]) doneN++;
        html += '<label class="item"><input type="checkbox" data-diet="' + it.id + '"' + (checked[it.id] ? " checked" : "") +
          "><span>" + it.t + "</span></label>" +
          (it.note ? '<p class="diet-note">' + it.note + "</p>" : "");
      });
    });
    html += '<p class="diet-src">' + DIET_SRC + "</p>";
    card.innerHTML = html;
    card.querySelector(".diet-count").textContent = doneN + " / " + total;
    card.querySelectorAll("input[data-diet]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        var all2 = dietState(), ds2 = selDateStr();
        all2[ds2] = all2[ds2] || {};
        if (cb.checked) all2[ds2][cb.dataset.diet] = 1; else delete all2[ds2][cb.dataset.diet];
        LS.set("r21-diet", JSON.stringify(all2));
        var n = card.querySelectorAll("input[data-diet]:checked").length;
        card.querySelector(".diet-count").textContent = n + " / " + total;
      });
    });
  }
  function refreshDiet() {
    var card = document.querySelector(".card.diet");
    if (card) delete card.dataset.r21;
    buildDiet();
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("#day-prev")) { dayOffset--; setTimeout(refreshDiet, 60); }
    else if (e.target.closest("#day-next")) { dayOffset++; setTimeout(refreshDiet, 60); }
    else if (e.target.closest("#day-today")) { dayOffset = 0; setTimeout(refreshDiet, 60); }
  });

  /* ================= 6. 家務清潔介面統一 =================
     標題只留名稱（時間只在計時鍵）、步驟註解改編號清單收合、
     雙計時並列同樣式（CSS 處理）。只改顯示，不動資料。 */
  var CLEAN = { r2wash: "洗衣服", r2sweep: "掃地", r2mop: "拖地", r2toilet: "洗廁所", r2hang: "曬衣服" };
  function unifyCleaning() {
    Object.keys(CLEAN).forEach(function (id) {
      var row = document.querySelector('.row[data-id="' + id + '"]');
      if (!row || row.dataset.r21clean) return;
      row.dataset.r21clean = "1"; row.classList.add("r21-clean");
      var nameEl = row.querySelector(":scope > .item > span");
      if (nameEl) nameEl.textContent = CLEAN[id];
      var note = row.querySelector(":scope > .rbody > .note");
      if (note && /^步驟：/.test(note.textContent)) {
        var steps = note.textContent.replace(/^步驟：/, "").split("→").map(function (s) { return s.trim(); }).filter(Boolean);
        var det = document.createElement("details"); det.className = "r21-steps";
        det.innerHTML = "<summary>步驟</summary><ol>" +
          steps.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>";
        note.replaceWith(det);
      }
    });
  }

  /* checklist 每次重繪後，重新套飲食區塊與海浪控制 */
  function applyAll() { mountOcean(); buildDiet(); unifyCleaning(); }
  var cl = document.getElementById("checklist");
  if (cl && window.MutationObserver) new MutationObserver(function () { setTimeout(applyAll, 0); }).observe(cl, { childList: true });
  applyAll();
  setTimeout(applyAll, 800);
})();

/* ===== r23 overlay ===== */
/* r23 覆蓋層：±30秒 / 蓮花 / 喇叭鈕 / 青海波 / 早晨與飲食收合（疊在 r22 之上） */
(function () {
  "use strict";

  /* ---------- 2. 中心蓮花（統一線條 SVG） ---------- */
  var LOTUS = '<svg class="r23-lotus" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path class="petal-c" d="M32 12c5 7 5 15 0 22-5-7-5-15 0-22Z"/>' +
    '<path class="petal" d="M32 34c-8 1-15-4-18-13 9-1 16 4 18 13Z"/>' +
    '<path class="petal" d="M32 34c8 1 15-4 18-13-9-1-16 4-18 13Z"/>' +
    '<path class="petal" d="M32 38c-10 3-20 0-26-8 9-4 20-1 26 8Z"/>' +
    '<path class="petal" d="M32 38c10 3 20 0 26-8-9-4-20-1-26 8Z"/>' +
    '<path d="M14 44c6 5 12 7 18 7s12-2 18-7"/>' +
    '<path d="M20 54c4 2 8 3 12 3s8-1 12-3" opacity=".65"/></svg>';
  function paintLotus() {
    var focus = document.querySelector("div.d3-focus");
    if (!focus || focus.hidden) return;
    var cue = focus.querySelector(".f-cue");
    if (cue && !cue.querySelector(".r23-lotus")) cue.innerHTML = LOTUS;
  }

  /* ---------- 1. ±30 秒 ---------- */
  function activeState() {
    var reg = window.EYTimer && window.EYTimer._reg;
    if (!reg) return null;
    var running = null, paused = null;
    Object.keys(reg).forEach(function (k) {
      var s = reg[k];
      if (s.status === "running" && !running) running = s;
      if (s.status === "paused" && !paused) paused = s;
    });
    return running || paused;
  }
  function elapsedMs(s) { return s.base + (s.status === "running" ? Date.now() - s.at : 0); }
  function adjust(sec) {
    var s = activeState();
    if (!s) return;
    var el = elapsedMs(s);
    if (s.seq) {
      /* seq：加減「當前段」長度（先複製，避免改到原始設定） */
      if (!s._r23seq) { s.seq = s.seq.map(function (x) { return [x[0], x[1]]; }); s._r23seq = 1; }
      var acc = 0, i = 0;
      while (i < s.seq.length - 1 && acc + s.seq[i][0] * 1000 <= el) { acc += s.seq[i][0] * 1000; i++; }
      var segElapsed = (el - acc) / 1000;
      if (sec > 0) s.seq[i][0] += sec;
      else s.seq[i][0] = Math.max(segElapsed + 1, s.seq[i][0] + sec); /* 至少留 1 秒，不直接跳段 */
    } else {
      var remain = s.cur - el / 1000;
      if (sec > 0) s.cur += sec;
      else s.cur -= Math.min(-sec, Math.max(0, remain - 1)); /* 至少留 1 秒 */
      if (s.cur < 1) s.cur = 1;
    }
    document.dispatchEvent(new Event("eytimer:tick"));
    /* 立即更新專注頁剩餘時間文字（不等下一個 tick） */
    setTimeout(function () {
      var focus = document.querySelector("div.d3-focus");
      if (!focus || focus.hidden) return;
      var snap = window.EYTimer.snapshot().filter(function (x) { return x.key === s.key; })[0];
      var t = focus.querySelector(".f-time");
      if (snap && t) {
        var prefix = s.status === "paused" ? "已暫停・" : "";
        t.textContent = prefix + (s.seq ? t.textContent.replace(/全程還剩.*$/, "全程還剩 " + window.EYTimer.fmt(snap.remain))
                                        : "還剩 " + window.EYTimer.fmt(snap.remain));
      }
    }, 30);
  }
  function mountAdj() {
    var focus = document.querySelector("div.d3-focus");
    if (!focus || focus.querySelector(".r23-adj")) return;
    var btns = focus.querySelector(".f-btns");
    if (!btns) return;
    var row = document.createElement("div");
    row.className = "r23-adj";
    row.innerHTML = '<button type="button" class="r23-minus" aria-label="減少30秒">−30 秒</button>' +
                    '<button type="button" class="r23-plus" aria-label="增加30秒">+30 秒</button>';
    row.querySelector(".r23-minus").addEventListener("click", function () { adjust(-30); });
    row.querySelector(".r23-plus").addEventListener("click", function () { adjust(30); });
    btns.parentNode.insertBefore(row, btns);
  }

  /* ---------- 3. 海浪喇叭鈕 ---------- */
  var SPK_ON = '<svg class="r24-wave r24-on" viewBox="0 0 24 24" aria-hidden="true"><path class="w1" d="M-10 7q3-3.2 6 0t6 0 6 0 6 0 6 0 6 0 6 0"/><path class="w2" d="M-10 12q3-3.2 6 0t6 0 6 0 6 0 6 0 6 0 6 0"/><path class="w3" d="M-10 17q3-3.2 6 0t6 0 6 0 6 0 6 0 6 0 6 0"/></svg>';
  var SPK_OFF = '<svg class="r24-wave r24-off" viewBox="0 0 24 24" aria-hidden="true"><path class="w1" d="M-10 7q3-3.2 6 0t6 0 6 0 6 0 6 0 6 0 6 0"/><path class="w2" d="M-10 12q3-3.2 6 0t6 0 6 0 6 0 6 0 6 0 6 0"/><path class="w3" d="M-10 17q3-3.2 6 0t6 0 6 0 6 0 6 0 6 0 6 0"/></svg>';
  function paintSpeakers() {
    document.querySelectorAll(".r21-ocean").forEach(function (wrap) {
      var btn = wrap.querySelector("button");
      if (!btn) return;
      btn.classList.add("r23-spk");
      var on = btn.getAttribute("aria-pressed") === "true";
      var want = on ? SPK_ON : SPK_OFF;
      if (btn.dataset.r25wave !== (on ? "on" : "off")) { btn.dataset.r25wave = on ? "on" : "off"; btn.innerHTML = want; }
      btn.setAttribute("aria-label", on ? "海浪聲：開（點按關閉，長按調音量）" : "海浪聲：關（點按開啟）");
      btn.title = "海浪聲";
      if (!btn.dataset.r23lp) {
        btn.dataset.r23lp = "1";
        var timer = null, longPressed = false;
        btn.addEventListener("pointerdown", function () {
          longPressed = false;
          timer = setTimeout(function () { longPressed = true; wrap.classList.toggle("r23-vol-open"); }, 500);
        });
        ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
          btn.addEventListener(ev, function () { clearTimeout(timer); });
        });
        btn.addEventListener("click", function (e) {
          if (longPressed) { e.preventDefault(); e.stopPropagation(); longPressed = false; }
        }, true);
      }
    });
  }

  /* ---------- 5/6. 早晨與飲食收合（預設收起） ---------- */
  var foldState = { morning: false, diet: false }; /* 本次開啟的展開狀態，預設收合 */
  function makeFoldable(card, key, headSel, progText) {
    if (!card || card.dataset.r23fold) return;
    var head = card.querySelector(headSel);
    if (!head) return;
    card.dataset.r23fold = key;
    head.classList.add("r23-fold-head");
    head.setAttribute("role", "button");
    head.setAttribute("tabindex", "0");
    var prog = document.createElement("small");
    prog.className = "r23-fold-prog";
    if (progText) prog.textContent = progText(card);
    var chev = document.createElement("span");
    chev.className = "r23-chev"; chev.setAttribute("aria-hidden", "true"); chev.textContent = "⌄";
    head.appendChild(prog); head.appendChild(chev);
    var body = document.createElement("div");
    body.className = "r23-fold-body";
    Array.prototype.slice.call(card.childNodes).forEach(function (n) {
      if (n !== head) body.appendChild(n);
    });
    card.appendChild(body);
    function sync() {
      card.classList.toggle("r23-fold-open", !!foldState[key]);
      head.setAttribute("aria-expanded", foldState[key] ? "true" : "false");
      if (progText) prog.textContent = progText(card);
    }
    head.addEventListener("click", function (e) {
      if (e.target.closest("a,button,input")) return;
      foldState[key] = !foldState[key]; sync();
    });
    head.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); foldState[key] = !foldState[key]; sync(); }
    });
    card.addEventListener("change", function () { if (progText) prog.textContent = progText(card); });
    sync();
  }
  function morningProg(card) {
    var boxes = card.querySelectorAll('input[type="checkbox"][data-id]');
    var done = card.querySelectorAll('input[type="checkbox"][data-id]:checked').length;
    return boxes.length ? done + " / " + boxes.length : "";
  }
  function applyFolds() {
    var diet = document.querySelector(".card.diet.r21-diet");
    if (diet) makeFoldable(diet, "diet", ":scope > .gh-like", null); /* x/17 計數已在標題列 */
  }

  function applyAll() { mountAdj(); paintLotus(); paintSpeakers(); applyFolds(); }
  var cl = document.getElementById("checklist");
  if (cl && window.MutationObserver) new MutationObserver(function () { setTimeout(applyAll, 0); }).observe(cl, { childList: true });
  setInterval(applyAll, 500);
  applyAll();
  setTimeout(applyAll, 900);
})();

/* ===== r25 overlay ===== */
/* r25 覆蓋層：早安原生收合 / 中心櫻花 / 波浪流動 / 飲食每餐註記（疊在 r24 之上） */
(function () {
  "use strict";
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- 1. 早安：用原生 .gh 收合（跟午安/晚安完全相同），只改預設收起 ---------- */
  function morningNativeClose() {
    var card = document.querySelector('.card.group[data-g="morning"]');
    if (!card || !card.querySelector(".gh")) return;
    /* 原生機制：enhance() 依 sessionStorage eyeyoga.r5.open.<日期> 決定開合，
       沒紀錄時開「現在時段」。先種下 morning:false，之後重繪也維持收起；
       使用者點 .gh 展開時原生程式會自己存 true，不會被我們蓋掉。 */
    var label = document.getElementById("day-label");
    var key = "eyeyoga.r5.open." + (label ? label.textContent.replace(/\s+/g, "") : "x");
    var st = null;
    try { st = JSON.parse(sessionStorage.getItem(key) || "null"); } catch (e) {}
    if (!st || !("morning" in st)) {
      st = st || {}; st.morning = false;
      try { sessionStorage.setItem(key, JSON.stringify(st)); } catch (e) {}
      card.dataset.open = "0";
      card.querySelector(".gh").setAttribute("aria-expanded", "false");
    }
  }

  /* ---------- 2. 中心櫻花（取代蓮花，正置中五瓣） ---------- */
  var petal = "M32 32C25.5 25 24.5 15.5 29 8.5L32 13l3-4.5C39.5 15.5 38.5 25 32 32Z";
  var petals = [0, 72, 144, 216, 288].map(function (a) {
    return '<path class="petal" transform="rotate(' + a + ' 32 32)" d="' + petal + '"/>';
  }).join("");
  var stamens = [18, 90, 162, 234, 306].map(function (a) {
    var r = a * Math.PI / 180, x = (32 + 6.5 * Math.cos(r)).toFixed(1), y = (32 + 6.5 * Math.sin(r)).toFixed(1);
    return '<line x1="32" y1="32" x2="' + x + '" y2="' + y + '"/><circle class="stamen" cx="' + x + '" cy="' + y + '" r="1.7"/>';
  }).join("");
  /* class 保留 r23-lotus，讓 r23 的 paintLotus 判定已畫、不再蓋回蓮花 */
  var SAKURA = '<svg class="r23-lotus r25-sakura" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    petals + stamens + '<circle class="heart" cx="32" cy="32" r="2.6"/></svg>';
  function paintSakura() {
    var focus = document.querySelector("div.d3-focus");
    if (!focus || focus.hidden) return;
    var cue = focus.querySelector(".f-cue");
    if (cue && !cue.querySelector(".r25-sakura")) cue.innerHTML = SAKURA;
  }

  /* ---------- 4. 飲食每餐註記 ---------- */
  var MEALS = [
    { id: "breakfast", name: "早餐", sub: "全穀 1 碗・豆類 1 份・乳品半份量・水果 1 份", items: [
      { id: "b-grain", t: "全穀雜糧約 1 碗（未精製優先：燕麥、全麥吐司 2 片、地瓜）" },
      { id: "b-pro", t: "豆類蛋白 1 份（無糖豆漿 1 杯，或蛋 1 個）", note: "B12 補充劑／強化食品放早餐一起吃，最不容易忘（全素必備）" },
      { id: "b-milk", t: "乳品約 0.75 杯（180ml；全素改鈣強化植物奶）" },
      { id: "b-fruit", t: "水果 1 份（拳頭大）" }
    ]},
    { id: "lunch", name: "午餐", sub: "全穀 1 碗・豆類 2 份・蔬菜 1.5 份", items: [
      { id: "l-grain", t: "全穀雜糧約 1 碗（糙米、雜糧飯；飯跟蔬菜一樣多）" },
      { id: "l-pro", t: "豆類蛋白約 2 份（傳統豆腐 3 格＝1 份，約一掌心）", note: "全穀＋豆類同餐蛋白質互補；納豆、味噌等發酵豆類輪著吃" },
      { id: "l-veg", t: "蔬菜約 1.5 份（煮熟約 1 碗，深色至少 1 份）", note: "含鐵食物（豆類、深綠菜）配維生素 C（甜椒、番茄、芭樂）幫鐵吸收；餐後別馬上喝茶咖啡" },
      { id: "l-oil", t: "烹調油適量，少油炸、醬料另外放" }
    ]},
    { id: "dinner", name: "晚餐", sub: "全穀 1 碗・豆類 2 份・蔬菜 1.5 份・乳品半份量・水果 1 份", items: [
      { id: "d-grain", t: "全穀雜糧約 1 碗" },
      { id: "d-pro", t: "豆類蛋白約 2 份（全素再加 1–2 份；活動量大也加）" },
      { id: "d-veg", t: "蔬菜約 1.5 份（深色蔬菜、菇類、藻類各來一點）", note: "小松菜鈣鐵都高；菇類補維生素 D；旬之食材優先" },
      { id: "d-milk", t: "乳品約 0.75 杯（全素改傳統豆腐／豆干等高鈣來源）" },
      { id: "d-fruit", t: "水果 1 份（拳頭大）" }
    ]},
    { id: "snack", name: "點心・每日提醒", sub: "堅果 1 份＋素食特別注意", items: [
      { id: "s-nut", t: "堅果種子 1 份（1 湯匙：杏仁 5 粒／花生 10 粒／核桃 2–3 顆）" },
      { id: "s-omega", t: "Omega-3：亞麻籽／奇亞籽／核桃有吃（或亞麻仁油、紫蘇油）", note: "EPA/DHA 植物轉換有限，可考慮藻油每週 2–3 次" },
      { id: "s-ca", t: "鈣來源全天至少 2–3 份（奶／傳統豆腐豆干／強化植物奶／深綠菜／黑芝麻）" },
      { id: "s-d", t: "曬太陽 15–20 分鐘，或維生素 D 強化食品／補充劑" },
      { id: "s-iodine", t: "廚房用加碘鹽（或海藻／含碘補充劑）", note: "海藻補碘但勿過量（昆布尤其）；海鹽、岩鹽通常未加碘" }
    ]}
  ];
  var dayOffset = 0;
  function selDateStr() {
    var d = new Date(); d.setDate(d.getDate() + dayOffset);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function mealState() {
    try { return JSON.parse(LS.get("r25-meals", "{}")) || {}; } catch (e) { return {}; }
  }
  function saveMeal(ds, fn) {
    var all = mealState();
    all[ds] = all[ds] || { checks: {}, notes: {} };
    fn(all[ds]);
    LS.set("r25-meals", JSON.stringify(all));
  }
  function buildMeals() {
    var card = document.querySelector(".card.diet.r21-diet");
    if (!card) return;
    var ds = selDateStr();
    if (card.dataset.r25meal === ds) return;
    /* 等 r21 先把飲食區塊建好、r23 折疊包好再改造 */
    var host = card.querySelector(".r23-fold-body") || card;
    var gloss = host.querySelector(".diet-gloss");
    var src = host.querySelector(".diet-src");
    if (!gloss || !src) return;
    card.dataset.r25meal = ds;
    var day = mealState()[ds] || { checks: {}, notes: {} };
    var total = 0, doneN = 0;
    var wrap = document.createElement("div");
    wrap.className = "r25-meals";
    MEALS.forEach(function (m) {
      var sec = document.createElement("section");
      sec.className = "r25-meal"; sec.dataset.meal = m.id;
      var html = '<div class="diet-cat">' + m.name + "<small>" + m.sub + "</small></div>";
      m.items.forEach(function (it) {
        total++; if (day.checks[it.id]) doneN++;
        html += '<label class="item"><input type="checkbox" data-meal-check="' + it.id + '"' +
          (day.checks[it.id] ? " checked" : "") + "><span>" + it.t + "</span></label>" +
          (it.note ? '<p class="diet-note">' + it.note + "</p>" : "");
      });
      html += '<label class="r25-note-label">' + m.name + '備註' +
        '<textarea class="r25-note" data-meal-note="' + m.id + '" rows="2" placeholder="吃了什麼、感覺如何…"></textarea></label>';
      sec.innerHTML = html;
      sec.querySelector("textarea").value = day.notes[m.id] || "";
      wrap.appendChild(sec);
    });
    /* 移除舊的分類勾選，換成每餐分組（標題/說明/來源保留） */
    Array.prototype.slice.call(host.children).forEach(function (n) {
      if (n !== gloss && n !== src) n.remove();
    });
    host.insertBefore(wrap, src);
    gloss.textContent = "依國健署每日飲食指南（約 1,800 大卡、素食友善）拆到每餐：吃完一餐勾一餐，順手寫備註。";
    var cnt = card.querySelector(".diet-count");
    function paintCount() {
      var n = card.querySelectorAll("input[data-meal-check]:checked").length;
      if (cnt) cnt.textContent = n + " / " + total;
    }
    paintCount();
    wrap.querySelectorAll("input[data-meal-check]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        saveMeal(ds, function (d) {
          if (cb.checked) d.checks[cb.dataset.mealCheck] = 1; else delete d.checks[cb.dataset.mealCheck];
        });
        paintCount();
      });
    });
    wrap.querySelectorAll("textarea[data-meal-note]").forEach(function (ta) {
      ta.addEventListener("input", function () {
        saveMeal(ds, function (d) { d.notes[ta.dataset.mealNote] = ta.value; });
      });
    });
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("#day-prev")) { dayOffset--; }
    else if (e.target.closest("#day-next")) { dayOffset++; }
    else if (e.target.closest("#day-today")) { dayOffset = 0; }
    else return;
    /* r21 會在 60ms 後重建飲食區塊，之後 interval 會重新套每餐版 */
    setTimeout(buildMeals, 250);
  });

  function applyAll() { morningNativeClose(); paintSakura(); buildMeals(); }
  var cl = document.getElementById("checklist");
  if (cl && window.MutationObserver) new MutationObserver(function () { setTimeout(applyAll, 0); }).observe(cl, { childList: true });
  setInterval(applyAll, 500);
  applyAll();
  setTimeout(applyAll, 900);
})();

/* ===== r26 overlay ===== */
/* r26 覆蓋層：飲食每餐照片上傳（疊在 r25 之上）
   照片壓縮後存本機：IndexedDB 優先，localStorage dataURL 備援。
   依「日期＋餐別」存，不進正式同步。 */
(function () {
  "use strict";

  /* ---------- 日期（與 r25 同步 dayOffset） ---------- */
  var dayOffset = 0;
  function selDateStr() {
    var d = new Date(); d.setDate(d.getDate() + dayOffset);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    if (e.target.closest("#day-prev")) dayOffset--;
    else if (e.target.closest("#day-next")) dayOffset++;
    else if (e.target.closest("#day-today")) dayOffset = 0;
    else return;
    setTimeout(applyAll, 350);
  });

  /* ---------- 儲存：IndexedDB 優先，localStorage 備援 ---------- */
  var DB = "eyeyoga-r26", STORE = "photos";
  function idb() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error("no idb"));
      var rq = indexedDB.open(DB, 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore(STORE); };
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { rej(rq.error); };
    });
  }
  function lsAll() {
    try { return JSON.parse(localStorage.getItem("r26-photos") || "{}") || {}; } catch (e) { return {}; }
  }
  function lsSave(all) {
    try { localStorage.setItem("r26-photos", JSON.stringify(all)); return true; } catch (e) { return false; }
  }
  function storeGet(key) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var rq = db.transaction(STORE).objectStore(STORE).get(key);
        rq.onsuccess = function () { res(rq.result || null); };
        rq.onerror = function () { rej(rq.error); };
      });
    }).catch(function () { return lsAll()[key] || null; });
  }
  function storeSet(key, val) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction(STORE, "readwrite");
        if (val) tx.objectStore(STORE).put(val, key); else tx.objectStore(STORE).delete(key);
        tx.oncomplete = function () { res(true); };
        tx.onerror = function () { rej(tx.error); };
      });
    }).catch(function () {
      var all = lsAll();
      if (val) all[key] = val; else delete all[key];
      return lsSave(all);
    });
  }

  /* ---------- 壓縮：最長邊 1024、JPEG 0.82 ---------- */
  function compress(file) {
    return new Promise(function (res) {
      var rd = new FileReader();
      rd.onerror = function () { res(null); };
      rd.onload = function () {
        var dataUrl = rd.result;
        try {
          var img = new Image(), done = false;
          var finish = function (v) { if (!done) { done = true; res(v); } };
          setTimeout(function () { finish(dataUrl); }, 1500);
          img.onerror = function () { finish(dataUrl); };
          img.onload = function () {
            try {
              var scale = Math.min(1, 1024 / Math.max(img.width, img.height));
              var cv = document.createElement("canvas");
              cv.width = Math.max(1, Math.round(img.width * scale));
              cv.height = Math.max(1, Math.round(img.height * scale));
              cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
              finish(cv.toDataURL("image/jpeg", 0.82));
            } catch (e) { finish(dataUrl); }
          };
          img.src = dataUrl;
        } catch (e) { finish(dataUrl); }
      };
      rd.readAsDataURL(file);
    });
  }

  /* ---------- UI ---------- */
  var CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.4"/></svg>';

  function lightbox(src) {
    var ov = document.createElement("div");
    ov.className = "r26-lightbox";
    ov.innerHTML = '<img alt="餐點照片"><button type="button" aria-label="關閉">✕</button>';
    ov.querySelector("img").src = src;
    ov.addEventListener("click", function () { ov.remove(); });
    document.body.appendChild(ov);
  }

  function paintPhoto(box, dataUrl) {
    var thumb = box.querySelector(".r26-thumb");
    var del = box.querySelector(".r26-del");
    var lab = box.querySelector(".r26-add span");
    if (dataUrl) {
      thumb.src = dataUrl; thumb.hidden = false; del.hidden = false;
      if (lab) lab.textContent = "換照片";
      box.dataset.hasPhoto = "1";
    } else {
      thumb.removeAttribute("src"); thumb.hidden = true; del.hidden = true;
      if (lab) lab.textContent = "加照片";
      delete box.dataset.hasPhoto;
    }
  }

  function buildPhotoUI(sec, ds) {
    var meal = sec.dataset.meal;
    var key = ds + ":" + meal;
    if (sec.dataset.r26photo === key) return;
    sec.dataset.r26photo = key;
    var old = sec.querySelector(".r26-photo");
    if (old) old.remove();
    var box = document.createElement("div");
    box.className = "r26-photo";
    box.innerHTML =
      '<img class="r26-thumb" alt="" hidden>' +
      '<label class="r26-add">' + CAM + '<span>加照片</span>' +
      '<input type="file" accept="image/*" data-meal-photo="' + meal + '" hidden></label>' +
      '<button type="button" class="r26-del" hidden>刪除</button>';
    sec.appendChild(box);
    var input = box.querySelector("input[type=file]");
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      input.value = "";
      if (!f) return;
      compress(f).then(function (dataUrl) {
        if (!dataUrl) return;
        paintPhoto(box, dataUrl);
        storeSet(key, dataUrl);
      });
    });
    box.querySelector(".r26-thumb").addEventListener("click", function () {
      var src = this.getAttribute("src");
      if (src) lightbox(src);
    });
    box.querySelector(".r26-del").addEventListener("click", function () {
      paintPhoto(box, null);
      storeSet(key, null);
    });
    storeGet(key).then(function (dataUrl) {
      if (sec.dataset.r26photo === key && dataUrl) paintPhoto(box, dataUrl);
    });
  }

  function applyAll() {
    var ds = selDateStr();
    document.querySelectorAll(".r25-meal").forEach(function (sec) { buildPhotoUI(sec, ds); });
  }
  var cl = document.getElementById("checklist");
  if (cl && window.MutationObserver) new MutationObserver(function () { setTimeout(applyAll, 0); }).observe(cl, { childList: true });
  setInterval(applyAll, 600);
  applyAll();
  setTimeout(applyAll, 1000);
})();

/* ===== r29 overlay ===== */
/* r28 覆蓋層：波浪呼吸指引 / 每日美照 / 地瓜提示 / 每餐沒吃+時間（疊在 r27 之上） */
(function () {
  "use strict";
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ================= 2. 每日美照 =================
     照片來源切換：現在 "wikimedia"（Wikimedia Commons，CC 授權、免 key、線上持續更新）。
     未來接自己的 Instagram：改成 "instagram"，需 Meta 開發者 app + Instagram Graph API
     （帳號需轉專業/創作者帳號並授權，token 需後端保管刷新，純前端 GitHub Pages 不能放密鑰）。 */
  var PHOTO_SOURCE = "unsplash-pexels";
  var UNSPLASH_API_KEY = ""; /* 之後申請到填入，改即時抓最新/熱門 */
  var PEXELS_API_KEY = "";   /* 同上；未來再加 "instagram" 來源 */
  var PHOTO_POOL = {"taiwan": [{"title": "大湖公園湖景・台北", "author": "Pexels", "src": "https://images.pexels.com/photos/20804887/pexels-photo-20804887.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/20804887/", "source": "Pexels"}, {"title": "日月潭牌樓", "author": "Pexels", "src": "https://images.pexels.com/photos/34661081/pexels-photo-34661081.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/34661081/", "source": "Pexels"}, {"title": "湖畔寺廟・台灣", "author": "Khan Ishaan", "src": "https://images.pexels.com/photos/32536617/pexels-photo-32536617.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/32536617/", "source": "Pexels"}, {"title": "十分瀑布", "author": "Pexels", "src": "https://images.pexels.com/photos/5922837/pexels-photo-5922837.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/5922837/", "source": "Pexels"}, {"title": "新北山巒", "author": "Alix Lee", "src": "https://images.pexels.com/photos/31998920/pexels-photo-31998920.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/31998920/", "source": "Pexels"}, {"title": "坪林茶山", "author": "Pexels", "src": "https://images.pexels.com/photos/27089612/pexels-photo-27089612.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/27089612/", "source": "Pexels"}, {"title": "黃金瀑布・瑞芳", "author": "Pexels", "src": "https://images.pexels.com/photos/16685685/pexels-photo-16685685.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/16685685/", "source": "Pexels"}, {"title": "象山夜景台北101", "author": "Pexels", "src": "https://images.pexels.com/photos/28617722/pexels-photo-28617722.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/28617722/", "source": "Pexels"}, {"title": "山海公路・台灣東岸", "author": "Pexels", "src": "https://images.pexels.com/photos/7895493/pexels-photo-7895493.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/7895493/", "source": "Pexels"}, {"title": "鼻頭角步道", "author": "Pexels", "src": "https://images.pexels.com/photos/9151535/pexels-photo-9151535.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/9151535/", "source": "Pexels"}, {"title": "台北夕陽", "author": "Jimmy Liao", "src": "https://images.pexels.com/photos/16642634/pexels-photo-16642634.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/16642634/", "source": "Pexels"}, {"title": "台北101遠眺", "author": "Jimmy Liao", "src": "https://images.pexels.com/photos/11538552/pexels-photo-11538552.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/11538552/", "source": "Pexels"}, {"title": "九份山城望海", "author": "Phuong Nguyen", "src": "https://images.pexels.com/photos/5866616/pexels-photo-5866616.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/5866616/", "source": "Pexels"}, {"title": "基隆港", "author": "Pexels", "src": "https://images.pexels.com/photos/22679045/pexels-photo-22679045.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/22679045/", "source": "Pexels"}], "world": [{"title": "富士山與忠靈塔", "author": "Pexels", "src": "https://images.pexels.com/photos/3408354/pexels-photo-3408354.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/3408354/", "source": "Pexels"}, {"title": "櫻花富士山", "author": "Rafael Hideki Tamanaha", "src": "https://images.pexels.com/photos/31418360/pexels-photo-31418360.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/31418360/", "source": "Pexels"}, {"title": "冰島斯科加瀑布", "author": "Pexels", "src": "https://images.pexels.com/photos/40327199/pexels-photo-40327199.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/40327199/", "source": "Pexels"}, {"title": "冰島塞里雅蘭瀑布", "author": "Pexels", "src": "https://images.pexels.com/photos/19267246/pexels-photo-19267246.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/19267246/", "source": "Pexels"}, {"title": "冰島峽谷雪景", "author": "Thibaut Tattevin", "src": "https://images.pexels.com/photos/18273135/pexels-photo-18273135.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/18273135/", "source": "Pexels"}, {"title": "冰島瀑布河流", "author": "Jamaal Hutchinson", "src": "https://images.pexels.com/photos/18696919/pexels-photo-18696919.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/18696919/", "source": "Pexels"}, {"title": "挪威峽谷瀑布", "author": "Clément Proust", "src": "https://images.pexels.com/photos/19210733/pexels-photo-19210733.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/19210733/", "source": "Pexels"}, {"title": "挪威瀑布", "author": "Laura Meinhardt", "src": "https://images.pexels.com/photos/37741216/pexels-photo-37741216.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/37741216/", "source": "Pexels"}, {"title": "冰島山湖雲海", "author": "Jon Eliya", "src": "https://images.pexels.com/photos/27575587/pexels-photo-27575587.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/27575587/", "source": "Pexels"}, {"title": "冰島綠野瀑布", "author": "Florian Grewe", "src": "https://images.pexels.com/photos/5811200/pexels-photo-5811200.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/5811200/", "source": "Pexels"}, {"title": "冰島峽灣冬景", "author": "Artūras Kokorevas", "src": "https://images.pexels.com/photos/36562118/pexels-photo-36562118.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/36562118/", "source": "Pexels"}, {"title": "富士山星空湖影", "author": "Pexels", "src": "https://images.pexels.com/photos/8451494/pexels-photo-8451494.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/8451494/", "source": "Pexels"}, {"title": "高山湖泊", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "星空雪山", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "陽光山谷", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "霧中山丘", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "森林光影", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "湖畔日落", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "山間河流", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "靜湖倒影", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}]};
  var photo = null; /* {src,title,author,license,licenseUrl,page,kind} */
  var photoImg = null, photoTried = false;

  function dayNumber(d) {
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }
  function photoKind(d) { return dayNumber(d) % 2 === 0 ? "taiwan" : "world"; } /* 一天台灣、一天世界 */
  function isoDate(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function stripHtml(s) {
    var div = document.createElement("div"); div.innerHTML = s || "";
    return (div.textContent || "").trim();
  }
  function metaOf(page) {
    var ii = page && page.imageinfo && page.imageinfo[0];
    if (!ii) return null;
    var em = ii.extmetadata || {};
    function v(k) { return em[k] ? stripHtml(em[k].value) : ""; }
    return {
      src: ii.thumburl || ii.url,
      title: v("ObjectName") || page.title.replace(/^File:/, "").replace(/\.[^.]+$/, ""),
      author: v("Artist") || "Wikimedia Commons",
      license: v("LicenseShortName") || "CC",
      licenseUrl: em.LicenseUrl ? em.LicenseUrl.value : "",
      page: ii.descriptionurl || ""
    };
  }
  function api(params) {
    var qs = Object.keys(params).map(function (k) {
      return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]);
    }).join("&");
    return fetch("https://commons.wikimedia.org/w/api.php?format=json&origin=*&" + qs)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function fetchTaiwan(d) {
    return api({
      action: "query", generator: "search", gsrnamespace: 6, gsrlimit: 50,
      gsrsearch: 'Taiwan landscape incategory:"Quality images" filetype:bitmap',
      prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: 800
    }).then(function (j) {
      var pages = Object.keys(j.query.pages).map(function (k) { return j.query.pages[k]; })
        .filter(function (p) {
          var ii = p.imageinfo && p.imageinfo[0];
          return ii && ii.thumbwidth >= ii.thumbheight;
        })
        .sort(function (a, b) { return a.index - b.index; });
      if (!pages.length) throw new Error("no taiwan photo");
      var p = pages[dayNumber(d) % pages.length];
      var m = metaOf(p); m.kind = "taiwan"; return m;
    });
  }
  function fetchWorld(d) {
    return api({ action: "query", prop: "images", titles: "Template:Potd/" + isoDate(d) })
      .then(function (j) {
        var pages = j.query.pages, first = pages[Object.keys(pages)[0]];
        var img = first.images && first.images[0];
        if (!img) throw new Error("no potd");
        return api({
          action: "query", titles: img.title, prop: "imageinfo",
          iiprop: "url|extmetadata", iiurlwidth: 800
        });
      }).then(function (j) {
        var pages = j.query.pages, first = pages[Object.keys(pages)[0]];
        var m = metaOf(first); if (!m) throw new Error("no meta");
        m.kind = "world"; return m;
      });
  }
  function loadPhoto() {
    if (photoTried) return; photoTried = true;
    var d = new Date(), kind = photoKind(d);
    var list = PHOTO_POOL[kind], m = Object.assign({}, list[Math.floor(dayNumber(d)/2) % list.length], {kind: kind});
    var img = new Image(); img.className = "r28-photo"; img.alt = m.title; img.referrerPolicy = "no-referrer";
    img.onload = function () { photo = m; photoImg = img; paintPhoto(); };
    img.onerror = function () { /* 退回 Wikimedia/櫻花：試 Wikimedia，失敗保留櫻花 */
      if (!window.fetch) return;
      (kind === "taiwan" ? fetchTaiwan(d) : fetchWorld(d)).then(function (wm) {
        var i2 = new Image(); i2.className = "r28-photo"; i2.alt = wm.title;
        i2.onload = function () { photo = wm; photo.source = "Wikimedia Commons"; photoImg = i2; paintPhoto(); };
        i2.src = wm.src;
      }).catch(function () {});
    };
    img.src = m.src;
  }
  function paintPhoto() {
    var focus = document.querySelector("div.d3-focus");
    if (!focus || focus.hidden || !photoImg) return;
    var cue = focus.querySelector(".f-cue");
    if (cue && !cue.querySelector(".r28-photo")) {
      /* 留一個隱藏的 r25-sakura 標記，避免櫻花覆蓋層把照片蓋回去 */
      cue.innerHTML = '<svg class="r25-sakura" hidden aria-hidden="true"></svg>';
      cue.appendChild(photoImg);
    }
    var attr = focus.querySelector(".r28-attr");
    if (!attr) {
      attr = document.createElement("div"); attr.className = "r28-attr";
      var ring = focus.querySelector(".f-ringwrap");
      if (ring && ring.parentNode) ring.parentNode.insertBefore(attr, ring.nextSibling);
    }
    var label = (photo.kind === "taiwan" ? "今日台灣・" : "今日世界・") + photo.title;
    var html = label + "｜" + photo.author +
      (photo.license ? "｜" + (photo.licenseUrl ? '<a href="' + photo.licenseUrl + '" target="_blank" rel="noopener">' + photo.license + "</a>" : photo.license) : "") +
      (photo.page ? '｜<a href="' + photo.page + '" target="_blank" rel="noopener">' + (photo.source || "Wikimedia Commons") + '</a>' : "");
    if (attr.innerHTML !== html) attr.innerHTML = html;
  }

  /* ================= 1. 波浪呼吸指引 =================
     吸氣 4 秒波浪升起擴大、吐氣 6 秒落下（CSS 10 秒循環），
     小字同步「吸氣…/吐氣…」；海浪聲開著時跟同一個節奏走。 */
  var breathStart = null;
  function mountBreath() {
    var focus = document.querySelector("div.d3-focus");
    if (!focus || focus.hidden) { breathStart = null; return; }
    var box = focus.querySelector(".r28-breath");
    if (!box) {
      box = document.createElement("div"); box.className = "r28-breath";
      box.innerHTML =
        '<svg viewBox="0 0 120 34" aria-hidden="true"><g class="r28-waves">' +
        '<path d="M2 8q10-7 20 0t20 0 20 0 20 0 20 0 16 0"/>' +
        '<path class="w2" d="M2 18q10-7 20 0t20 0 20 0 20 0 20 0 16 0"/>' +
        '<path class="w3" d="M2 28q10-7 20 0t20 0 20 0 20 0 20 0 16 0"/>' +
        '</g></svg><div class="r28-breath-text" aria-live="off">吸氣…</div>';
      var time = focus.querySelector(".f-time");
      if (time && time.parentNode) time.parentNode.insertBefore(box, time.nextSibling);
      else focus.appendChild(box);
      breathStart = Date.now();
    }
    if (!breathStart) breathStart = Date.now();
    var phase = ((Date.now() - breathStart) % 10000) / 1000;
    var txt = box.querySelector(".r28-breath-text");
    var want = phase < 4 ? "吸氣…" : "吐氣…";
    if (txt && txt.textContent !== want) txt.textContent = want;
    box.dataset.phase = phase < 4 ? "in" : "out";
  }

  /* ================= 3. 地瓜份量提示 ================= */
  var SWEET = "地瓜 55 公克＝1 份、220 公克＝1 碗飯；一天主食約 3 碗，未精製至少 1/3，地瓜可取代 1 餐主食";
  function paintSweet() {
    document.querySelectorAll(".r25-meal .item input[data-meal-check$='-grain']").forEach(function (cb) {
      var label = cb.closest(".item");
      if (!label || label.nextElementSibling && label.nextElementSibling.classList.contains("r28-sweet")) return;
      var p = document.createElement("p");
      p.className = "diet-note r28-sweet"; p.textContent = SWEET;
      label.parentNode.insertBefore(p, label.nextSibling);
    });
  }

  /* ================= 4. 每餐沒吃＋吃飯時間 ================= */
  var dayOffset = 0;
  document.addEventListener("click", function (e) {
    if (e.target.closest("#day-prev")) dayOffset--;
    else if (e.target.closest("#day-next")) dayOffset++;
    else if (e.target.closest("#day-today")) dayOffset = 0;
  });
  function selDateStr() {
    var d = new Date(); d.setDate(d.getDate() + dayOffset);
    return isoDate(d);
  }
  function nowTime() {
    var d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function mealMetaState() {
    try { return JSON.parse(LS.get("r28-meals", "{}")) || {}; } catch (e) { return {}; }
  }
  function saveMealMeta(ds, meal, patch) {
    var all = mealMetaState();
    all[ds] = all[ds] || {};
    all[ds][meal] = Object.assign({}, all[ds][meal], patch);
    LS.set("r28-meals", JSON.stringify(all));
  }
  function paintMealMeta() {
    var ds = selDateStr();
    var day = mealMetaState()[ds] || {};
    document.querySelectorAll(".r25-meal").forEach(function (sec) {
      var meal = sec.dataset.meal;
      var st = day[meal] || {};
      var meta = sec.querySelector(".r28-meal-meta");
      if (!meta || meta.dataset.ds !== ds) {
        if (meta) meta.remove();
        meta = document.createElement("div");
        meta.className = "r28-meal-meta"; meta.dataset.ds = ds;
        meta.innerHTML =
          '<label><input type="checkbox" class="r28-skip">沒吃</label>' +
          '<label>時間<input type="time" class="r28-mealtime"></label>' +
          '<span class="r28-meal-status"></span>';
        var cat = sec.querySelector(".diet-cat");
        if (cat) cat.parentNode.insertBefore(meta, cat.nextSibling);
        else sec.insertBefore(meta, sec.firstChild);
        var skip = meta.querySelector(".r28-skip"), time = meta.querySelector(".r28-mealtime");
        skip.checked = !!st.skip;
        time.value = st.time || nowTime();
        skip.addEventListener("change", function () {
          saveMealMeta(ds, meal, { skip: skip.checked });
          paintMealMeta();
        });
        time.addEventListener("change", function () {
          saveMealMeta(ds, meal, { time: time.value });
          paintMealMeta();
        });
      }
      sec.classList.toggle("r28-skipped", !!st.skip);
      var status = meta.querySelector(".r28-meal-status");
      var catEl = sec.querySelector(".diet-cat");
      var name = catEl ? catEl.childNodes[0].textContent.trim() : meal;
      status.textContent = st.skip ? name + "・沒吃" : (st.time ? name + "・" + st.time : "");
      sec.querySelectorAll("input[data-meal-check]").forEach(function (cb) { cb.disabled = !!st.skip; });
    });
  }

  /* 照片被其他覆蓋層（圖示/櫻花）蓋掉時立刻放回去，避免閃爍 */
  var cueObserved = false;
  function observeCue() {
    if (cueObserved || !window.MutationObserver) return;
    var focus = document.querySelector("div.d3-focus");
    var cue = focus && focus.querySelector(".f-cue");
    if (!cue) return;
    cueObserved = true;
    new MutationObserver(function () {
      if (photoImg && !cue.querySelector(".r28-photo")) paintPhoto();
    }).observe(cue, { childList: true });
  }

  function applyAll() { loadPhoto(); observeCue(); paintPhoto(); mountBreath(); paintSweet(); paintMealMeta(); }
  var cl = document.getElementById("checklist");
  if (cl && window.MutationObserver) new MutationObserver(function () { setTimeout(applyAll, 0); }).observe(cl, { childList: true });
  setInterval(applyAll, 400);
  applyAll();
  setTimeout(applyAll, 900);

  /* 供驗證/除錯 */
  window.__r29 = window.__r28 = { photoKind: photoKind, dayNumber: dayNumber, SWEET: SWEET, PHOTO_SOURCE: PHOTO_SOURCE };
})();

/* ===== r30 overlay ===== */
/* r30：主頁每日美照（與專注頁同一張，一天台灣一天世界） */
(function () {
  "use strict";
  var PHOTO_POOL = {"taiwan": [{"title": "大湖公園湖景・台北", "author": "Pexels", "src": "https://images.pexels.com/photos/20804887/pexels-photo-20804887.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/20804887/", "source": "Pexels"}, {"title": "日月潭牌樓", "author": "Pexels", "src": "https://images.pexels.com/photos/34661081/pexels-photo-34661081.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/34661081/", "source": "Pexels"}, {"title": "湖畔寺廟・台灣", "author": "Khan Ishaan", "src": "https://images.pexels.com/photos/32536617/pexels-photo-32536617.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/32536617/", "source": "Pexels"}, {"title": "十分瀑布", "author": "Pexels", "src": "https://images.pexels.com/photos/5922837/pexels-photo-5922837.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/5922837/", "source": "Pexels"}, {"title": "新北山巒", "author": "Alix Lee", "src": "https://images.pexels.com/photos/31998920/pexels-photo-31998920.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/31998920/", "source": "Pexels"}, {"title": "坪林茶山", "author": "Pexels", "src": "https://images.pexels.com/photos/27089612/pexels-photo-27089612.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/27089612/", "source": "Pexels"}, {"title": "黃金瀑布・瑞芳", "author": "Pexels", "src": "https://images.pexels.com/photos/16685685/pexels-photo-16685685.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/16685685/", "source": "Pexels"}, {"title": "象山夜景台北101", "author": "Pexels", "src": "https://images.pexels.com/photos/28617722/pexels-photo-28617722.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/28617722/", "source": "Pexels"}, {"title": "山海公路・台灣東岸", "author": "Pexels", "src": "https://images.pexels.com/photos/7895493/pexels-photo-7895493.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/7895493/", "source": "Pexels"}, {"title": "鼻頭角步道", "author": "Pexels", "src": "https://images.pexels.com/photos/9151535/pexels-photo-9151535.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/9151535/", "source": "Pexels"}, {"title": "台北夕陽", "author": "Jimmy Liao", "src": "https://images.pexels.com/photos/16642634/pexels-photo-16642634.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/16642634/", "source": "Pexels"}, {"title": "台北101遠眺", "author": "Jimmy Liao", "src": "https://images.pexels.com/photos/11538552/pexels-photo-11538552.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/11538552/", "source": "Pexels"}, {"title": "九份山城望海", "author": "Phuong Nguyen", "src": "https://images.pexels.com/photos/5866616/pexels-photo-5866616.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/5866616/", "source": "Pexels"}, {"title": "基隆港", "author": "Pexels", "src": "https://images.pexels.com/photos/22679045/pexels-photo-22679045.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/22679045/", "source": "Pexels"}], "world": [{"title": "富士山與忠靈塔", "author": "Pexels", "src": "https://images.pexels.com/photos/3408354/pexels-photo-3408354.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/3408354/", "source": "Pexels"}, {"title": "櫻花富士山", "author": "Rafael Hideki Tamanaha", "src": "https://images.pexels.com/photos/31418360/pexels-photo-31418360.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/31418360/", "source": "Pexels"}, {"title": "冰島斯科加瀑布", "author": "Pexels", "src": "https://images.pexels.com/photos/40327199/pexels-photo-40327199.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/40327199/", "source": "Pexels"}, {"title": "冰島塞里雅蘭瀑布", "author": "Pexels", "src": "https://images.pexels.com/photos/19267246/pexels-photo-19267246.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/19267246/", "source": "Pexels"}, {"title": "冰島峽谷雪景", "author": "Thibaut Tattevin", "src": "https://images.pexels.com/photos/18273135/pexels-photo-18273135.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/18273135/", "source": "Pexels"}, {"title": "冰島瀑布河流", "author": "Jamaal Hutchinson", "src": "https://images.pexels.com/photos/18696919/pexels-photo-18696919.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/18696919/", "source": "Pexels"}, {"title": "挪威峽谷瀑布", "author": "Clément Proust", "src": "https://images.pexels.com/photos/19210733/pexels-photo-19210733.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/19210733/", "source": "Pexels"}, {"title": "挪威瀑布", "author": "Laura Meinhardt", "src": "https://images.pexels.com/photos/37741216/pexels-photo-37741216.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/37741216/", "source": "Pexels"}, {"title": "冰島山湖雲海", "author": "Jon Eliya", "src": "https://images.pexels.com/photos/27575587/pexels-photo-27575587.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/27575587/", "source": "Pexels"}, {"title": "冰島綠野瀑布", "author": "Florian Grewe", "src": "https://images.pexels.com/photos/5811200/pexels-photo-5811200.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/5811200/", "source": "Pexels"}, {"title": "冰島峽灣冬景", "author": "Artūras Kokorevas", "src": "https://images.pexels.com/photos/36562118/pexels-photo-36562118.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/36562118/", "source": "Pexels"}, {"title": "富士山星空湖影", "author": "Pexels", "src": "https://images.pexels.com/photos/8451494/pexels-photo-8451494.jpeg?auto=compress&cs=tinysrgb&w=800", "page": "https://www.pexels.com/photo/8451494/", "source": "Pexels"}, {"title": "高山湖泊", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "星空雪山", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "陽光山谷", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "霧中山丘", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "森林光影", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "湖畔日落", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "山間河流", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}, {"title": "靜湖倒影", "author": "Unsplash", "src": "https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=800&q=80", "page": "https://unsplash.com", "source": "Unsplash"}]};
  function dayNumber(d){return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);}
  function photoKind(d){return dayNumber(d)%2===0?"taiwan":"world";}
  function todaysPhoto(d){
    var kind=photoKind(d), list=PHOTO_POOL[kind];
    return Object.assign({}, list[Math.floor(dayNumber(d)/2)%list.length], {kind:kind});
  }
  function mount(){
    var view=document.getElementById("view-today");
    if(!view || view.querySelector(".r30-banner")) return;
    var p=todaysPhoto(new Date());
    var fig=document.createElement("figure"); fig.className="r30-banner";
    var img=document.createElement("img"); img.className="r30-photo"; img.alt=p.title;
    img.referrerPolicy="no-referrer"; img.loading="eager";
    img.src=p.src.replace("w=800","w=1200");
    img.onerror=function(){ fig.classList.add("r30-hide"); };
    var cap=document.createElement("figcaption"); cap.className="r30-cap";
    cap.innerHTML=(p.kind==="taiwan"?"今日台灣・":"今日世界・")+p.title+"｜"+p.author+
      (p.page?'｜<a href="'+p.page+'" target="_blank" rel="noopener">'+(p.source||"")+"</a>":"");
    fig.appendChild(img); fig.appendChild(cap);
    view.insertBefore(fig, view.firstChild);
  }
  mount(); setTimeout(mount,600);
  window.__r30={photoKind:photoKind,dayNumber:dayNumber,todaysPhoto:todaysPhoto};
})();
/* 波浪靠近才動：touch/pointer 靠近加 r30-near，離開移除 */
(function(){
  function near(e){var w=e.target.closest&&e.target.closest(".r21-ocean"); if(w) w.classList.add("r30-near");}
  function far(e){var w=e.target.closest&&e.target.closest(".r21-ocean"); if(w) setTimeout(function(){w.classList.remove("r30-near");},600);}
  document.addEventListener("touchstart",near,{passive:true});
  document.addEventListener("pointerdown",near);
  document.addEventListener("touchend",far,{passive:true});
  document.addEventListener("pointerup",far);
  document.addEventListener("pointerleave",far,true);
})();

/* ===== r31 overlay ===== */
/* r31：波浪靠近才動（pointer 接近 90px 內）＋子區塊強制展開 */
(function(){
  function mark(){
    document.querySelectorAll(".group .sub").forEach(function(s){ s.dataset.open="1"; });
  }
  mark(); setTimeout(mark,800);
  var mo=new MutationObserver(function(){ mark(); });
  var cl=document.getElementById("checklist"); if(cl) mo.observe(cl,{childList:true,subtree:false});
  document.addEventListener("pointermove",function(e){
    document.querySelectorAll(".r21-ocean").forEach(function(w){
      var r=w.getBoundingClientRect(), dx=Math.max(r.left-e.clientX,0,e.clientX-r.right),
          dy=Math.max(r.top-e.clientY,0,e.clientY-r.bottom);
      w.classList.toggle("r31-near", Math.hypot(dx,dy)<90);
    });
  },{passive:true});
  document.addEventListener("pointerdown",function(e){
    var w=e.target.closest&&e.target.closest(".r21-ocean"); if(w) w.classList.add("r31-near");
  });
  document.addEventListener("pointerup",function(){
    setTimeout(function(){document.querySelectorAll(".r21-ocean.r31-near").forEach(function(w){w.classList.remove("r31-near");});},600);
  });
  window.__r31={mark:mark};
})();
