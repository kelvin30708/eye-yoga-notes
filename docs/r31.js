/* r31.js — 第 3 輪定案功能層（r32）：
   1. 共用海浪白噪音（ZenOcean）：Web Audio 本地合成，預設開啟、作為背景音，首頁面板與專注模式共用狀態與 zen.wave.volume。
   2. 飲食可收合卡片：3 餐圓點＋已紀錄 x / 3 餐、預設收合「我的餐盤」SVG、地瓜提示、每餐「吃了｜沒吃」＋24h 時間＋備註＋照片、點心獨立計數、底部可收合資料來源。
   3. 家務清潔：右側安靜 ▶ 小籤＋可展開勾選「步驟 x/y」子項目（父項目由使用者自行勾選）。
   保留既有使用者資料格式（r25-meals / r28-meals / r26-photos），主頁恢復選項 A 原線條圖。 */
(function () {
  "use strict";

  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* 取得目前選取日期（YYYY-MM-DD），與上方日期列同步 */
  var dayOffset = 0;
  function isoDate(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function selDateStr() {
    var d = new Date();
    d.setDate(d.getDate() + dayOffset);
    return isoDate(d);
  }
  function nowTime24() {
    var d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function currentMealId() {
    var d = new Date(), mins = d.getHours() * 60 + d.getMinutes();
    if (mins < 630) return "breakfast";   /* ~10:30 */
    if (mins < 870) return "lunch";       /* ~14:30 */
    return "dinner";
  }

  /* ================================================================
     1. 共用海浪白噪音（Web Audio 本地合成，零 404，預設開啟）
     ================================================================ */
  var WAVE_LINE = '<svg class="wv-line" viewBox="0 0 120 10" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><g class="wv-flow"><path d="M-20,5 C-18.24,3.18 -16.76,1.70 -15,1.7 C-13.24,1.70 -11.76,3.18 -10,5 C-8.24,6.82 -6.76,8.30 -5,8.3 C-3.24,8.30 -1.76,6.82 0,5 C1.76,3.18 3.24,1.70 5,1.7 C6.76,1.70 8.24,3.18 10,5 C11.76,6.82 13.24,8.30 15,8.3 C16.76,8.30 18.24,6.82 20,5 C21.76,3.18 23.24,1.70 25,1.7 C26.76,1.70 28.24,3.18 30,5 C31.76,6.82 33.24,8.30 35,8.3 C36.76,8.30 38.24,6.82 40,5 C41.76,3.18 43.24,1.70 45,1.7 C46.76,1.70 48.24,3.18 50,5 C51.76,6.82 53.24,8.30 55,8.3 C56.76,8.30 58.24,6.82 60,5 C61.76,3.18 63.24,1.70 65,1.7 C66.76,1.70 68.24,3.18 70,5 C71.76,6.82 73.24,8.30 75,8.3 C76.76,8.30 78.24,6.82 80,5 C81.76,3.18 83.24,1.70 85,1.7 C86.76,1.70 88.24,3.18 90,5 C91.76,6.82 93.24,8.30 95,8.3 C96.76,8.30 98.24,6.82 100,5 C101.76,3.18 103.24,1.70 105,1.7 C106.76,1.70 108.24,3.18 110,5 C111.76,6.82 113.24,8.30 115,8.3 C116.76,8.30 118.24,6.82 120,5 C121.76,3.18 123.24,1.70 125,1.7 C126.76,1.70 128.24,3.18 130,5 C131.76,6.82 133.24,8.30 135,8.3 C136.76,8.30 138.24,6.82 140,5"/></g></svg>'
  var WAVE_ICO = '<svg class="wv-ico" viewBox="0 0 24 24" aria-hidden="true"><g transform="scale(1.2)"><g class="wv-flow"><path d="M-20,8.5 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3"/><path d="M-20,15.5 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3"/></g></g></svg>';

  var Ocean = (function () {
    /* r34：海浪改用本機產生的 WAV 循環，透過 <audio loop playsinline> 播放
       （iPhone 側邊靜音鍵打開時 Web Audio 會被靜音，<audio> 走媒體音量仍可播放）。
       預設開啟；使用者明確開關後記在 zen.wave.enabled（"1"／"0"）。 */
    var savedOn = LS.get("zen.wave.enabled", "");
    var on = savedOn === "" ? true : savedOn === "1";
    var rawVol = LS.get("zen.wave.volume", "");
    if (rawVol === "") {
      var oldVol = parseFloat(LS.get("r21-ocean-vol", ""));
      rawVol = (!isNaN(oldVol) && oldVol >= 0 && oldVol <= 1) ? String(Math.round(oldVol * 100)) : "38";
    }
    var volume = Math.max(0, Math.min(100, parseInt(rawVol, 10)));
    if (isNaN(volume)) volume = 38; /* r38：清爽的預設音量 38% */
    var subs = [], bootSilent = false;
    var audio = null, blobUrl = null, unlocked = false, unlockArmed = false, pendingPlay = null;
    var LOOP_SEC = 15, SR = 22050;

    function notify() { subs.forEach(function (fn) { try { fn(on, volume); } catch (e) {} }); }
    function setSession() { try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {} }

    /* 產生無縫循環的立體聲海浪：粉紅噪音 → 溫暖低中頻（約 1.4kHz 以下）＋ 輕微起伏的浪花，
       疊上緩慢的浪湧包絡；尾端與開頭交叉淡化，循環點不跳動。 */
    function makeLoop() {
      var n = Math.round(LOOP_SEC * SR), fade = Math.round(2.0 * SR), total = n + fade;
      var L = new Float32Array(total), R = new Float32Array(total);
      function pinkState() { return { b0: 0, b1: 0, b2: 0, b3: 0, b4: 0, b5: 0, b6: 0 }; }
      function pink(s, w) {
        s.b0 = 0.99886 * s.b0 + w * 0.0555179; s.b1 = 0.99332 * s.b1 + w * 0.0750759;
        s.b2 = 0.96900 * s.b2 + w * 0.1538520; s.b3 = 0.86650 * s.b3 + w * 0.3104856;
        s.b4 = 0.55000 * s.b4 + w * 0.5329522; s.b5 = -0.7616 * s.b5 - w * 0.0168980;
        var o = s.b0 + s.b1 + s.b2 + s.b3 + s.b4 + s.b5 + s.b6 + w * 0.5362; s.b6 = w * 0.115926;
        return o * 0.11;
      }
      var sL = pinkState(), sR = pinkState();
      /* one-pole 低通 + 高通（去掉隆隆的超低頻） */
      var aLp = 1 - Math.exp(-2 * Math.PI * 1400 / SR), aHp = 1 - Math.exp(-2 * Math.PI * 60 / SR);
      var lpL = 0, lpR = 0, hpL = 0, hpR = 0, foamL = 0, foamR = 0;
      var aFoamLp = 1 - Math.exp(-2 * Math.PI * 3200 / SR), aFoamHp = 1 - Math.exp(-2 * Math.PI * 700 / SR), fhL = 0, fhR = 0;
      for (var i = 0; i < total; i++) {
        var t = i / SR;
        var xL = pink(sL, Math.random() * 2 - 1), xR = pink(sR, Math.random() * 2 - 1);
        lpL += aLp * (xL - lpL); lpR += aLp * (xR - lpR);
        hpL += aHp * (lpL - hpL); hpR += aHp * (lpR - hpR);
        var bodyL = lpL - hpL, bodyR = lpR - hpR;
        foamL += aFoamLp * (xL - foamL); fhL += aFoamHp * (foamL - fhL);
        foamR += aFoamLp * (xR - foamR); fhR += aFoamHp * (foamR - fhR);
        /* 浪湧：週期為 LOOP_SEC 的整數分之一，循環處相位連續 */
        var ph1 = 2 * Math.PI * t / (LOOP_SEC / 2), ph2 = 2 * Math.PI * t / (LOOP_SEC / 3) + 1.3;
        var sw = 0.5 + 0.5 * Math.sin(ph1), sw2 = 0.5 + 0.5 * Math.sin(ph2 + 0.9);
        var env = 0.35 + 0.65 * Math.pow(sw, 1.6);
        var envR = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(ph1 - 0.35), 1.6);
        var foamEnv = Math.pow(sw2, 3) * 0.35;
        L[i] = bodyL * env + (foamL - fhL) * foamEnv;
        R[i] = bodyR * envR + (foamR - fhR) * foamEnv;
      }
      /* 交叉淡化：輸出前 n 個樣本，尾段 fade 與開頭 fade 混合 */
      var oL = new Float32Array(n), oR = new Float32Array(n);
      for (var k = 0; k < n; k++) { oL[k] = L[k]; oR[k] = R[k]; }
      for (var f = 0; f < fade; f++) {
        var w2 = f / fade;
        oL[f] = L[n + f] * (1 - w2) + L[f] * w2;
        oR[f] = R[n + f] * (1 - w2) + R[f] * w2;
      }
      /* 響度：整體 RMS 調到約 -15.5 dBFS，峰值限制在 -1 dBFS */
      var sum = 0;
      for (var q = 0; q < n; q++) sum += oL[q] * oL[q] + oR[q] * oR[q];
      var rms = Math.sqrt(sum / (2 * n)) || 1;
      var g = Math.pow(10, -15.5 / 20) / rms;
      var peak = 0;
      for (var p = 0; p < n; p++) peak = Math.max(peak, Math.abs(oL[p] * g), Math.abs(oR[p] * g));
      if (peak > 0.89) g *= 0.89 / peak;
      /* 16-bit PCM WAV */
      var bytes = 44 + n * 4, ab = new ArrayBuffer(bytes), dv = new DataView(ab);
      function str(off, s) { for (var z = 0; z < s.length; z++) dv.setUint8(off + z, s.charCodeAt(z)); }
      str(0, "RIFF"); dv.setUint32(4, bytes - 8, true); str(8, "WAVE"); str(12, "fmt ");
      dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
      dv.setUint32(24, SR, true); dv.setUint32(28, SR * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true);
      str(36, "data"); dv.setUint32(40, n * 4, true);
      var off = 44;
      for (var m = 0; m < n; m++) {
        dv.setInt16(off, Math.max(-1, Math.min(1, oL[m] * g)) * 32767, true);
        dv.setInt16(off + 2, Math.max(-1, Math.min(1, oR[m] * g)) * 32767, true);
        off += 4;
      }
      return new Blob([ab], { type: "audio/wav" });
    }

    function ensureAudio() {
      if (audio) return audio;
      try { blobUrl = URL.createObjectURL(makeLoop()); } catch (e) { return null; }
      audio = new Audio();
      audio.loop = true; audio.preload = "auto";
      audio.setAttribute("playsinline", ""); audio.setAttribute("webkit-playsinline", "");
      audio.src = blobUrl;
      audio.volume = volume / 100;
      audio.id = "zen-ocean-audio";
      return audio;
    }

    function playing() { return !!(audio && !audio.paused && !audio.ended); }

    function tryPlay() {
      var el = ensureAudio(); if (!el || !on) return;
      setSession();
      var starting = el.paused;
      if (starting) { try { el.volume = 0; } catch (e) {} } else { el.volume = volume / 100; }
      var pr;
      try { pr = el.play(); } catch (e) { armUnlock(); return; }
      if (pr && pr.then) {
        pendingPlay = pr;
        pr.then(function () { pendingPlay = null; unlocked = true; disarmUnlock(); if (starting) fadeIn(el); },
                function () { pendingPlay = null; if (on) armUnlock(); });
      } else { unlocked = true; disarmUnlock(); if (starting) fadeIn(el); }
    }
    /* r38：開始播放時約 1 秒柔和淡入 */
    var fadeTimer = null, FADE_MS = 1000;
    function stopFade() { if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; } }
    function fadeIn(el) {
      stopFade();
      var t0 = Date.now(), target = volume / 100;
      fadeTimer = setInterval(function () {
        var p = Math.min(1, (Date.now() - t0) / FADE_MS);
        var eased = 1 - Math.pow(1 - p, 2);
        try { el.volume = Math.max(0, Math.min(1, (volume / 100) * eased)); } catch (e) {}
        if (p >= 1 || el.paused) { stopFade(); if (!el.paused) { try { el.volume = volume / 100; } catch (e) {} } }
      }, 40);
    }

    function pauseAudio() {
      stopFade();
      if (audio) { try { audio.pause(); } catch (e) {} }
    }

    /* 解鎖：持續監聽 click／touchend（iOS 允許在這些事件中開始播放），直到真的在播放才移除 */
    var UNLOCK_EVENTS = ["pointerdown", "click", "touchend", "keydown"];
    function armUnlock() {
      if (unlockArmed) return;
      unlockArmed = true;
      UNLOCK_EVENTS.forEach(function (ev) { document.addEventListener(ev, onGesture, true); });
    }
    function disarmUnlock() {
      if (!unlockArmed) return;
      unlockArmed = false;
      UNLOCK_EVENTS.forEach(function (ev) { document.removeEventListener(ev, onGesture, true); });
    }
    function turnsOff(e) {
      var t = e.target;
      if (!t || !t.closest || !on) return false;
      return !!(t.closest('.fx-wave [data-fact="wave"]') || t.closest(".wave-pop .swtog"));
    }
    function onGesture(e) {
      if (!unlockArmed) return;
      if (!on) { disarmUnlock(); return; }
      if (e.type !== "keydown" && turnsOff(e)) { disarmUnlock(); return; } /* 這一下是關海浪：交給開關處理，不先播 */
      if (playing()) { unlocked = true; disarmUnlock(); return; }
      tryPlay(); /* 在手勢事件中同步呼叫 play() */
    }

    return {
      isOn: function () { return on; },
      pendingUnlock: function () { return unlockArmed; },
      isPlaying: function () { return playing(); },
      audioEl: function () { return ensureAudio(); },
      blobUrl: function () { ensureAudio(); return blobUrl; },
      getVolume: function () { return volume; },
      bootDefault: function () { bootSilent = true; this.setOn(true); bootSilent = false; },
      setOn: function (next) {
        on = !!next;
        if (!bootSilent) LS.set("zen.wave.enabled", on ? "1" : "0");
        if (on) tryPlay(); else { pauseAudio(); disarmUnlock(); }
        notify();
      },
      toggle: function () { this.setOn(!on); },
      setVolume: function (v) {
        volume = Math.max(0, Math.min(100, isNaN(v) ? 38 : v));
        LS.set("zen.wave.volume", String(volume));
        stopFade();
        if (audio) audio.volume = volume / 100;
        notify();
      },
      subscribe: function (fn) { subs.push(fn); }
    };
  })();
  window.ZenOcean = Ocean;
  if (Ocean.isOn()) { Ocean.bootDefault(); }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && Ocean.isOn() && !Ocean.isPlaying() && !Ocean.pendingUnlock()) Ocean.setOn(true);
  });
  window.dispatchEvent(new CustomEvent("zen:ocean-ready"));

  /* 首頁工具列海浪按鈕與面板 */
  var waveBtn = null, wavePop = null;
  function syncHomeWave() {
    if (!waveBtn || !wavePop) return;
    var on = Ocean.isOn(), vol = Ocean.getVolume();
    waveBtn.setAttribute("aria-pressed", on ? "true" : "false");
    wavePop.dataset.waveOn = on ? "1" : "0";
    waveBtn.setAttribute("aria-label", "海浪聲：" + (on ? "開" : "關") + "，點一下打開設定");
    var st = waveBtn.querySelector(".st"); if (st) st.textContent = on ? "開" : "關";
    var sw = wavePop.querySelector(".swtog");
    if (sw) {
      sw.setAttribute("aria-checked", on ? "true" : "false");
      var lbl = sw.querySelector(".lbl"); if (lbl) lbl.textContent = on ? "開" : "關";
    }
    var rng = wavePop.querySelector("input[type=range]");
    if (rng && document.activeElement !== rng) rng.value = String(vol);
  }
  Ocean.subscribe(syncHomeWave);

  function mountHomeWave() {
    var tool = document.querySelector(".rtool");
    if (!tool || tool.querySelector(".r32-wave-btn")) return;
    waveBtn = document.createElement("button");
    waveBtn.type = "button";
    waveBtn.className = "wave-btn r32-wave-btn";
    waveBtn.setAttribute("aria-haspopup", "dialog");
    waveBtn.setAttribute("aria-expanded", "false");
    waveBtn.innerHTML = WAVE_ICO + '<span>海浪</span><span class="st">關</span>';

    wavePop = document.createElement("div");
    wavePop.className = "wave-pop";
    wavePop.setAttribute("role", "dialog");
    wavePop.setAttribute("aria-label", "海浪白噪音設定");
    wavePop.hidden = true;
    wavePop.innerHTML =
      '<h4><span>海浪白噪音</span>' +
        '<button type="button" class="swtog" role="switch" aria-checked="false" aria-label="海浪白噪音開關">' +
          '<span class="trk" aria-hidden="true"></span><span class="lbl">關</span>' +
        '</button>' +
      '</h4>' + WAVE_LINE +
      '<div class="vol"><span>小聲</span><input type="range" min="0" max="100" value="' + Ocean.getVolume() + '" aria-label="海浪聲音量"><span>大聲</span></div>' +
      '<p>預設背景音：首次點擊頁面即自動播放，可隨時調整音量或關閉。首頁與專注模式共用音量。</p>';

    waveBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = wavePop.hidden;
      wavePop.hidden = !open;
      waveBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    wavePop.querySelector(".swtog").addEventListener("click", function () {
      Ocean.toggle();
    });
    wavePop.querySelector("input[type=range]").addEventListener("input", function (e) {
      Ocean.setVolume(parseInt(e.target.value, 10));
    });
    document.addEventListener("click", function (e) {
      if (wavePop && !wavePop.hidden && !wavePop.contains(e.target) && !waveBtn.contains(e.target)) {
        wavePop.hidden = true;
        waveBtn.setAttribute("aria-expanded", "false");
      }
    });
    tool.insertBefore(waveBtn, tool.firstChild);
    tool.appendChild(wavePop);
    syncHomeWave();
  }

  /* r37b：觸控點一下海浪按鈕，波浪底線流動約 1.2 秒後回到靜止 */
  document.addEventListener("pointerdown", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".wave-btn") : null;
    if (!b) return;
    b.classList.add("wv-glide");
    clearTimeout(b._wvGlideT);
    b._wvGlideT = setTimeout(function () { b.classList.remove("wv-glide"); }, 1200);
  }, true);

  /* ================================================================
     2. 飲食可收合卡片（r3 定案）
     ================================================================ */
  var BOWL_ICO = '<svg class="diet-ico" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15h22c0 6-4.8 11-11 11S5 21 5 15Z"/><path d="M11 26l-1 2h12l-1-2"/><path d="M12 10c0-2 1.2-3 1.2-5M16 10c0-2 1.2-3 1.2-5M20 10c0-2 1.2-3 1.2-5"/></svg>';
  var PLATE_SVG_INNER =
    '<circle cx="56" cy="62" r="50" fill="var(--card)" stroke="var(--line-strong)" stroke-width="2"></circle>' +
    '<circle cx="56" cy="62" r="42" fill="none" stroke="var(--line)" stroke-width="1"></circle>' +
    '<path d="M56 62 L56 20 A42 42 0 0 1 56 104 Z" fill="#9DB58A"></path>' +
    '<path d="M56 62 L56 20 A42 42 0 0 0 14 62 Z" fill="#E4CFA3"></path>' +
    '<path d="M56 62 L14 62 A42 42 0 0 0 56 104 Z" fill="#E3B7A4"></path>' +
    '<circle cx="56" cy="62" r="42" fill="none" stroke="var(--card)" stroke-width="2"></circle>' +
    '<line x1="56" y1="20" x2="56" y2="104" stroke="var(--card)" stroke-width="2"></line>' +
    '<line x1="14" y1="62" x2="56" y2="62" stroke="var(--card)" stroke-width="2"></line>' +
    '<circle cx="104" cy="30" r="12" fill="#F3EEE2" stroke="var(--line-strong)" stroke-width="1.5"></circle>' +
    '<circle cx="106" cy="92" r="8" fill="#C9A77C" stroke="var(--line-strong)" stroke-width="1.2"></circle>' +
    '<circle cx="99" cy="62" r="10" fill="#EBC98A" stroke="var(--line-strong)" stroke-width="1.2"></circle>';

  var MEALS = [
    { id: "breakfast", name: "早餐", main: true, sub: "全穀 1 碗・豆類 1 份・水果 1 份・乳品 1 份", items: [
      { id: "b-grain", t: "全穀雜糧約 1 碗（未精製優先：燕麥、全麥吐司 2 片、地瓜）" },
      { id: "b-pro", t: "豆類蛋白 1 份（無糖豆漿 1 杯，或蛋 1 個）", note: "B12 補充劑／強化食品放早餐一起吃，最不容易忘（全素必備）" }
    ]},
    { id: "lunch", name: "午餐", main: true, sub: "全穀 1 碗・豆類 2 份・蔬菜 2 份", items: [
      { id: "l-grain", t: "全穀雜糧約 1 碗（糙米、雜糧飯；飯跟蔬菜一樣多）" },
      { id: "l-pro", t: "豆類蛋白約 2 份（傳統豆腐 3 格＝1 份，約一掌心）", note: "全穀＋豆類同餐蛋白質互補；納豆、味噌等發酵豆類輪著吃" },
      { id: "l-veg", t: "蔬菜約 2 份（深色至少 1 份）", note: "含鐵食物（豆類、深綠菜）配維生素 C（甜椒、番茄、芭樂）幫鐵吸收；餐後別馬上喝茶咖啡" },
      { id: "l-oil", t: "烹調油適量，少油炸、醬料另外放" }
    ]},
    { id: "dinner", name: "晚餐", main: true, sub: "全穀 1 碗・豆類 2 份・蔬菜 2 份・水果 1 份・乳品 1 份", items: [
      { id: "d-grain", t: "全穀雜糧約 1 碗" },
      { id: "d-pro", t: "豆類蛋白約 2 份（全素再加 1–2 份；活動量大也加）" },
      { id: "d-veg", t: "蔬菜約 2 份（深色蔬菜、菇類、藻類各來一點）", note: "小松菜鈣鐵都高；菇類補維生素 D；旬之食材優先" },
    ]},
    { id: "snack", name: "點心・每日提醒", main: false, sub: "堅果 1 份＋素食特別注意", items: [
      { id: "s-nut", t: "堅果種子 1 份（1 湯匙：杏仁 5 粒／花生 10 粒／核桃 2–3 顆）" },
      { id: "s-omega", t: "Omega-3：亞麻籽／奇亞籽／核桃有吃（或亞麻仁油、紫蘇油）", note: "EPA/DHA 植物轉換有限，可考慮藻油每週 2–3 次" },
      { id: "s-ca", t: "高鈣豆製品（傳統豆腐／豆干／黑芝麻／深綠菜）", note: "乳品早晚各 1 份之外，可再補充的植物鈣來源" },
      { id: "s-d", t: "曬太陽 15–20 分鐘，或維生素 D 強化食品／補充劑" },
      { id: "s-iodine", t: "海藻類（補碘）＋廚房用加碘鹽（或含碘補充劑）", note: "海藻補碘但勿過量（昆布尤其）；海鹽、岩鹽通常未加碘" },
      { id: "s-micro", t: "素食微量營養素留意：B12、維生素 D、鐵、鈣、碘、膽鹼", note: "膽鹼可從豆腐、毛豆、藜麥、花椰菜、堅果取得" },
      /* r37：每日保健品 */
      { id: "s-wakamoto", t: "Wakamoto" },
      { id: "s-collagen", t: "膠原蛋白" },
      { id: "s-lutein", t: "葉黃素" }
    ]}
  ];

  var SWEET_TEXT = "地瓜 55 公克＝1 份、220 公克＝1 碗飯；一天主食約 3 碗，未精製至少 1/3，地瓜可取代 1 餐主食。";
  var DIET_SRC_HTML =
    '份量來源：衛福部國健署 2018「每日飲食指南」' +
    '<a href="https://www.hpa.gov.tw/544/728/n" target="_blank" rel="noopener">每日飲食建議量</a>、' +
    '<a href="https://www.hpa.gov.tw/543/8382/n" target="_blank" rel="noopener">六大類代換表</a>、' +
    '<a href="https://www.hpa.gov.tw/543/8365/n" target="_blank" rel="noopener">素食飲食指標</a>' +
    '（本頁以約 1,800 大卡、素食友善換算；指南全範圍：全穀雜糧 1.5–4 碗、豆魚蛋肉 3–8 份、乳品 1.5–2 杯、蔬菜 3–5 份、水果 2–4 份、油脂 3–7 茶匙＋堅果種子 1 份）。<br>' +
    '素食提醒：美國 Academy of Nutrition and Dietetics 素食立場聲明（' +
    '<a href="https://pubmed.ncbi.nlm.nih.gov/27886704/" target="_blank" rel="noopener">2016</a>／' +
    '<a href="https://pubmed.ncbi.nlm.nih.gov/39923894/" target="_blank" rel="noopener">2025 更新</a>）、' +
    '《蔬食營養聖經》（Becoming Vegan 中譯）；日本無官方素食指南，借日本型食生活（納豆味噌、小松菜、芝麻、海藻、菇類、旬之食材），參考農林水産省' +
    '<a href="https://www.maff.go.jp/j/syokuiku/minna_navi/about/index.html" target="_blank" rel="noopener">食事バランスガイド</a>。<br>' +
    '三國官方指南：<br>' +
    '台灣：衛福部國健署' +
    '<a href="https://www.hpa.gov.tw/Pages/Detail.aspx?nodeid=544&pid=728" target="_blank" rel="noopener">《每日飲食建議量》</a>、' +
    '<a href="https://www.hpa.gov.tw/Pages/EBook.aspx?nodeid=1214" target="_blank" rel="noopener">《素食飲食指標手冊》</a><br>' +
    '美國：' +
    '<a href="https://www.realfood.gov/documents/DGA.pdf" target="_blank" rel="noopener">Dietary Guidelines for Americans 2025–2030</a><br>' +
    '日本：農林水產省' +
    '<a href="https://www.maff.go.jp/j/syokuiku/kenzensyokuseikatsu/about_b_guide.html" target="_blank" rel="noopener">《食事バランスガイド》</a>、' +
    '厚生勞動省' +
    '<a href="https://kennet.mhlw.go.jp/information/information/food/e-03-015.html" target="_blank" rel="noopener">蔬菜 350g 目標</a><br>' +
    '蔬菜訂為每天 4 份（400 公克）：兼顧日本 350g 底線、台灣 2,000 大卡與美國指南建議。<br>' +
    '一般成人參考，個人需求請諮詢營養師。';

  function loadMealChecks() { try { return JSON.parse(LS.get("r25-meals", "{}")) || {}; } catch (e) { return {}; } }
  function saveMealChecks(ds, fn) {
    var all = loadMealChecks();
    all[ds] = all[ds] || { checks: {}, notes: {} };
    fn(all[ds]);
    LS.set("r25-meals", JSON.stringify(all));
  }
  function loadMealMeta() { try { return JSON.parse(LS.get("r28-meals", "{}")) || {}; } catch (e) { return {}; } }
  function saveMealMeta(ds, mealId, patch) {
    var all = loadMealMeta();
    all[ds] = all[ds] || {};
    all[ds][mealId] = Object.assign({}, all[ds][mealId], patch);
    LS.set("r28-meals", JSON.stringify(all));
  }

  /* 飲食照片：IndexedDB 優先，localStorage 備援（與 r26 相容） */
  var photoDbP = null;
  function photoDb() {
    if (photoDbP) return photoDbP;
    photoDbP = new Promise(function (resolve) {
      if (!window.indexedDB) { resolve(null); return; }
      try {
        var req = indexedDB.open("eyeyoga-r26-photos", 1);
        req.onupgradeneeded = function () { req.result.createObjectStore("photos"); };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
    return photoDbP;
  }
  function photoGet(key) {
    return photoDb().then(function (db) {
      if (!db) {
        try { return (JSON.parse(LS.get("r26-photos", "{}")) || {})[key] || null; } catch (e) { return null; }
      }
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction("photos", "readonly"), req = tx.objectStore("photos").get(key);
          req.onsuccess = function () { resolve(req.result || null); };
          req.onerror = function () { resolve(null); };
        } catch (e) { resolve(null); }
      });
    });
  }
  function photoSet(key, val) {
    return photoDb().then(function (db) {
      if (!db) {
        try {
          var all = JSON.parse(LS.get("r26-photos", "{}")) || {};
          if (val) all[key] = val; else delete all[key];
          LS.set("r26-photos", JSON.stringify(all));
        } catch (e) {}
        return;
      }
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction("photos", "readwrite"), st = tx.objectStore("photos");
          if (val) st.put(val, key); else st.delete(key);
          tx.oncomplete = function () { resolve(); };
          tx.onerror = function () { resolve(); };
        } catch (e) { resolve(); }
      });
    });
  }
  function compressPhoto(file) {
    return new Promise(function (resolve) {
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var max = 1024, w = img.width, h = img.height;
          if (w > max || h > max) {
            if (w >= h) { h = Math.round(h * max / w); w = max; }
            else { w = Math.round(w * max / h); h = max; }
          }
          var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
          cv.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve(cv.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = function () { resolve(null); };
        img.src = fr.result;
      };
      fr.onerror = function () { resolve(null); };
      fr.readAsDataURL(file);
    });
  }
  function openLightbox(src) {
    var lb = document.createElement("div");
    lb.className = "r26-lb";
    lb.innerHTML = '<img alt="餐點照片">';
    lb.querySelector("img").src = src;
    lb.addEventListener("click", function () { lb.remove(); });
    document.body.appendChild(lb);
  }

  function mealStatusOf(m, dayData, meta) {
    if (!m.main) return "snack";
    var mm = meta[m.id] || {};
    if (mm.skip || mm.status === "skip") return "skip";
    var checked = 0;
    m.items.forEach(function (it) { if (dayData.checks && dayData.checks[it.id]) checked++; });
    var hasNote = !!(dayData.notes && dayData.notes[m.id] && dayData.notes[m.id].trim());
    if (mm.status === "ate" || checked > 0 || hasNote || mm.time) {
      return checked >= m.items.length ? "ok" : "part";
    }
    return "empty";
  }


  /* ================================================================
     r34 原型：每餐份數紀錄＋下一餐自動補缺口
     單位：全穀雜糧＝碗；豆類蛋白＝份；蔬菜＝份（各類在三餐、補缺口、今日進度都用同一單位）
     儲存：zen.diet.servings.v1 = { "YYYY-MM-DD": { breakfast: {grain, pro, veg}, ... } }
     ================================================================ */
  var SV_KEY = "zen.diet.servings.v1";
  var SV_GROUPS = [
    { id: "grain", name: "全穀雜糧", unit: "碗", color: "#C9A86A", hints: { breakfast: "燕麥、全麥吐司 2 片", lunch: "糙米／雜糧飯", dinner: "糙米／雜糧飯", sweet: "地瓜 55 公克＝1 份、220 公克＝1 碗" } },
    { id: "pro", name: "豆類蛋白", unit: "份", color: "#D69A86", hints: { breakfast: "無糖豆漿 1 杯，或蛋 1 個", lunch: "傳統豆腐 3 格＝1 份，約一掌心", dinner: "豆腐、豆干、毛豆；全素可多加" } },
    { id: "veg", name: "蔬菜", unit: "份", color: "#8FAA7C", hints: { breakfast: "早餐未排蔬菜，有吃可記", lunch: "生重 100 公克（煮熟約大半碗或一碟）＝1 份，深色優先", dinner: "生重 100 公克（煮熟約大半碗或一碟）＝1 份，深綠菜、菇類" } },
    { id: "fruit", name: "水果", unit: "份", color: "#EBC98A", hints: { breakfast: "約 1 個拳頭大", lunch: "午餐未排水果，有吃可記", dinner: "約 1 個拳頭大" } },
    { id: "dairy", name: "乳品", unit: "份", color: "#9CB8C9", hints: { breakfast: "1 份＝240 毫升鮮奶／優酪乳／無糖高鈣豆漿（或起司 2 片）", lunch: "午餐未排乳品，早晚各 1 份", dinner: "1 份＝240 毫升鮮奶／優酪乳／無糖高鈣豆漿（或起司 2 片）" } }
  ];
  var SV_BASE = {
    breakfast: { grain: 1, pro: 1, veg: 0, fruit: 1, dairy: 1 },
    lunch: { grain: 1, pro: 2, veg: 2, fruit: 0, dairy: 0 },
    dinner: { grain: 1, pro: 2, veg: 2, fruit: 1, dairy: 1 }
  };
  var SV_CORE_ITEMS = { "b-grain": 1, "b-pro": 1, "l-grain": 1, "l-pro": 1, "l-veg": 1, "d-grain": 1, "d-pro": 1, "d-veg": 1, "b-fruit": 1, "d-fruit": 1 };
  var SV_ORDER = ["breakfast", "lunch", "dinner"];

  function svLoad() { try { return JSON.parse(LS.get(SV_KEY, "{}")) || {}; } catch (e) { return {}; } }
  function svNum(v) { v = parseFloat(v); return isNaN(v) || v < 0 ? 0 : Math.round(v * 2) / 2; }
  function svFmt(v) { v = Math.round(v * 2) / 2; return String(v); }
  function svSaveMeal(ds, mealId, vals) {
    var all = svLoad();
    all[ds] = all[ds] || {};
    all[ds][mealId] = { grain: svNum(vals.grain), pro: svNum(vals.pro), veg: svNum(vals.veg), fruit: svNum(vals.fruit), dairy: svNum(vals.dairy) };
    LS.set(SV_KEY, JSON.stringify(all));
  }
  function svMealById(id) { for (var i = 0; i < MEALS.length; i++) if (MEALS[i].id === id) return MEALS[i]; return null; }

  /* 回傳 { state: "empty"|"skip"|"ate", known: bool, vals: {grain,pro,veg} }
     舊資料相容：以前只按「吃了」或勾了項目、沒有份數紀錄的餐，視為照原本建議吃（不算缺口）。 */
  /* r36：讀取份數時補齊所有類別；r35 以前存的紀錄沒有 fruit，當作 0 */
  function svZero() { var o = {}; SV_GROUPS.forEach(function (g) { o[g.id] = 0; }); return o; }
  function svVals(src) { var o = {}; SV_GROUPS.forEach(function (g) { o[g.id] = svNum(src && src[g.id]); }); return o; }

  function svMealInfo(ds, mealId) {
    var m = svMealById(mealId);
    var dayData = loadMealChecks()[ds] || { checks: {}, notes: {} };
    var meta = loadMealMeta()[ds] || {};
    var st = mealStatusOf(m, dayData, meta);
    var saved = (svLoad()[ds] || {})[mealId];
    var base = SV_BASE[mealId];
    if (st === "skip") return { state: "skip", known: true, vals: svZero() };
    if (saved) return { state: (st === "ok" || st === "part") ? "ate" : "empty", known: true, vals: svVals(saved) };
    if (st === "ok" || st === "part") return { state: "ate", known: true, legacy: true, vals: svVals(base) };
    return { state: "empty", known: false, vals: svZero() };
  }

  function svPlan(ds, mealId) {
    var idx = SV_ORDER.indexOf(mealId);
    var base = SV_BASE[mealId];
    var out = { base: base, carry: {}, adj: {}, contributors: 0, earlierRecorded: 0 };
    SV_GROUPS.forEach(function (g) {
      var carry = 0, contrib = 0;
      for (var i = 0; i < idx; i++) {
        var info = svMealInfo(ds, SV_ORDER[i]);
        if (!info.known) continue;
        var d = SV_BASE[SV_ORDER[i]][g.id] - info.vals[g.id];
        carry += d;
        if (Math.abs(d) > 0.001) contrib++;
      }
      out.carry[g.id] = Math.round(carry * 2) / 2;
      out.adj[g.id] = Math.max(0, Math.round((base[g.id] + carry) * 2) / 2);
    });
    var rec = 0, contribMeals = 0;
    for (var j = 0; j < idx; j++) {
      var inf = svMealInfo(ds, SV_ORDER[j]);
      if (!inf.known) continue;
      rec++;
      var any = SV_GROUPS.some(function (g) { return Math.abs(SV_BASE[SV_ORDER[j]][g.id] - inf.vals[g.id]) > 0.001; });
      if (any) contribMeals++;
    }
    out.earlierRecorded = rec;
    out.contributors = contribMeals;
    return out;
  }

  function svSuggestText(g, plan) {
    var adj = plan.adj[g.id], c = Math.round((adj - plan.base[g.id]) * 2) / 2;
    var t = "建議 " + svFmt(adj) + " " + g.unit;
    if (c > 0) t += "（含補 +" + svFmt(c) + "）";
    else if (c < 0) t += "（前面多 " + svFmt(-c) + "）";
    return t;
  }

  function svRefreshMs(card, ds) {
    SV_ORDER.forEach(function (mealId) {
      var sec = card.querySelector('.meal[data-meal="' + mealId + '"]');
      if (!sec || !sec.querySelector(".sv-meal")) return;
      var info = svMealInfo(ds, mealId);
      var msEl = sec.querySelector(".meal-h .ms");
      if (msEl && info.state === "ate") {
        msEl.textContent = SV_GROUPS.map(function (g) { return g.name.slice(0, 2) + " " + svFmt(info.vals[g.id]); }).join("・");
      }
    });
  }

  function svRefresh(card, ds) {
    if (!card) return;
    /* 今日份數進度 */
    var sum = card.querySelector(".sv-day");
    if (sum) {
      SV_GROUPS.forEach(function (g) {
        var target = 0, actual = 0;
        SV_ORDER.forEach(function (id) {
          target += SV_BASE[id][g.id];
          var info = svMealInfo(ds, id);
          if (info.known) actual += info.vals[g.id];
        });
        var col = sum.querySelector('[data-sv-day="' + g.id + '"]'); if (!col) return;
        col.querySelector(".sv-day-v").textContent = svFmt(actual) + " / " + svFmt(target) + " " + g.unit;
        var pct = target > 0 ? Math.min(100, actual / target * 100) : (actual > 0 ? 100 : 0);
        col.querySelector(".sv-bar i").style.width = pct + "%";
        var stEl = col.querySelector(".sv-day-s");
        var anyRec = SV_ORDER.some(function (id) { return svMealInfo(ds, id).known; });
        if (actual >= target - 0.001) { stEl.textContent = "達標 ✓"; stEl.dataset.ok = "1"; }
        else { stEl.textContent = anyRec ? "尚缺 " + svFmt(target - actual) + " " + g.unit : "尚未紀錄"; stEl.dataset.ok = "0"; }
      });
    }
    SV_ORDER.forEach(function (mealId) {
      var sec = card.querySelector('.meal[data-meal="' + mealId + '"]');
      var box = sec && sec.querySelector(".sv-meal"); if (!box) return;
      var plan = svPlan(ds, mealId);
      var info = svMealInfo(ds, mealId);
      SV_GROUPS.forEach(function (g) {
        var row = box.querySelector('.sv-row[data-g="' + g.id + '"]');
        row.querySelector(".sv-sug").textContent = svSuggestText(g, plan);
        row.querySelector(".sv-sug").dataset.carry = plan.adj[g.id] > plan.base[g.id] ? "up" : (plan.adj[g.id] < plan.base[g.id] ? "down" : "");
        var v = info.known ? info.vals[g.id] : 0;
        row.querySelector(".sv-val").textContent = svFmt(v);
        row.querySelector(".sv-val").dataset.zero = v === 0 ? "1" : "0";
        row.querySelector(".sv-minus").disabled = v <= 0;
        row.classList.toggle("sv-met", info.known && v >= plan.adj[g.id] - 0.001 && plan.adj[g.id] > 0);
      });
      /* 收合時在餐名旁顯示簡短份數 */
      var msEl = sec.querySelector(".meal-h .ms");
      if (msEl && info.state === "ate") {
        msEl.textContent = SV_GROUPS.map(function (g) { return g.name.slice(0, 2) + " " + svFmt(info.vals[g.id]); }).join("・");
      }
      /* 補缺口橫幅 */
      var ban = sec.querySelector(".sv-carry");
      if (ban) {
        var ups = [], downs = [];
        SV_GROUPS.forEach(function (g) {
          var c = plan.carry[g.id];
          if (c > 0) ups.push(g.name + " +" + svFmt(c) + " " + g.unit);
          else if (c < 0 && plan.base[g.id] + c >= 0) downs.push(g.name + " " + svFmt(c) + " " + g.unit);
          else if (c < 0) downs.push(g.name + " " + svFmt(c) + " " + g.unit);
        });
        if (ups.length) {
          var label = (mealId === "dinner" && plan.contributors >= 2) ? "補前面缺口：" : "補上一餐缺口：";
          ban.hidden = false; ban.dataset.kind = "up";
          ban.textContent = label + ups.join("・");
        } else if (downs.length && plan.earlierRecorded) {
          ban.hidden = false; ban.dataset.kind = "down";
          ban.textContent = "前面幾餐多吃了一些，這一餐建議少一點：" + downs.join("・");
        } else {
          ban.hidden = true; ban.textContent = "";
        }
      }
    });
  }

  function svMarkAte(card, ds, mealId) {
    var sec = card.querySelector('.meal[data-meal="' + mealId + '"]');
    var cur = (loadMealMeta()[ds] || {})[mealId] || {};
    var t = cur.time || nowTime24();
    saveMealMeta(ds, mealId, { status: "ate", skip: false, time: t });
    if (!sec) return;
    sec.dataset.skip = "0";
    var ab = sec.querySelector(".sg .ate"), sb = sec.querySelector(".sg .sk");
    if (ab) ab.setAttribute("aria-pressed", "true");
    if (sb) sb.setAttribute("aria-pressed", "false");
    var tn = sec.querySelector(".tmf-native"), tf = sec.querySelector(".tmf");
    if (tn && !tn.value) { tn.value = t; if (tf) { tf.textContent = t; tf.classList.remove("unset"); } }
  }

  function svCurrentVals(ds, mealId) {
    var info = svMealInfo(ds, mealId);
    return info.known ? svVals(info.vals) : svZero();
  }

  function svAfterChange(card) {
    var ds = selDateStr();
    svRefresh(card, ds);
    card.dispatchEvent(new CustomEvent("zen:diet-refresh"));
  }

  function enhanceServings(card, ds) {
    if (!card || card.dataset.svDs === ds && card.querySelector(".sv-day")) return;
    card.dataset.svDs = ds;

    /* 今日份數進度：放在「我的餐盤」下面 */
    var plate = card.querySelector("details.plate");
    if (plate && !card.querySelector(".sv-day")) {
      var day = document.createElement("div");
      day.className = "sv-day";
      day.setAttribute("aria-label", "今日份數進度");
      day.innerHTML = '<p class="sv-day-t">今日份數進度</p><div class="sv-day-cols">' +
        SV_GROUPS.map(function (g) {
          return '<div class="sv-day-col" data-sv-day="' + g.id + '"><span class="sv-day-n"><i style="background:' + g.color + '"></i>' + g.name + '</span>' +
            '<b class="sv-day-v"></b><span class="sv-bar" aria-hidden="true"><i style="background:' + g.color + '"></i></span><span class="sv-day-s"></span></div>';
        }).join("") + '</div>';
      plate.parentNode.insertBefore(day, plate.nextSibling);
    }

    SV_ORDER.forEach(function (mealId) {
      var sec = card.querySelector('.meal[data-meal="' + mealId + '"]'); if (!sec) return;
      var m = svMealById(mealId);
      var body = sec.querySelector(".meal-body"); if (!body) return;

      /* 把全穀／豆類／蔬菜的勾選項換成份數加減器；保留備註說明與其他項目 */
      var notes = [];
      m.items.forEach(function (it) {
        if (!SV_CORE_ITEMS[it.id]) return;
        var cb = body.querySelector('input[data-meal-check="' + it.id + '"]');
        if (!cb) return;
        var lab = cb.closest("label.item");
        var nx = lab && lab.nextElementSibling;
        if (it.note) notes.push(it.note);
        if (nx && nx.classList.contains("diet-note") && it.note) nx.remove();
        if (lab) lab.remove();
      });

      var ctrl = sec.querySelector(".meal-ctrl");
      if (ctrl && !sec.querySelector(".sv-carry")) {
        var ban = document.createElement("p");
        ban.className = "sv-carry"; ban.hidden = true;
        ctrl.parentNode.insertBefore(ban, ctrl); /* 橫幅放在該餐最上方（餐名下方） */
      }

      var box = document.createElement("div");
      box.className = "sv-meal";
      box.innerHTML =
        '<div class="sv-head"><span>這一餐吃了多少？</span><button type="button" class="sv-fill">照建議填滿</button></div>' +
        SV_GROUPS.map(function (g) {
          return '<div class="sv-row" data-g="' + g.id + '">' +
            '<div class="sv-lab"><span class="sv-name"><i style="background:' + g.color + '"></i>' + g.name + '<small>（' + g.unit + '）</small></span>' +
            '<span class="sv-hint">' + g.hints[mealId] + (g.hints.sweet ? '<br>・' + g.hints.sweet : '') + '</span><span class="sv-sug"></span></div>' +
            '<div class="sv-step" role="group" aria-label="' + m.name + g.name + '（' + g.unit + '）">' +
              '<button type="button" class="sv-minus" aria-label="' + m.name + g.name + '減少半' + g.unit + '">−</button>' +
              '<output class="sv-val" aria-live="polite">0</output>' +
              '<button type="button" class="sv-plus" aria-label="' + m.name + g.name + '增加半' + g.unit + '">＋</button>' +
            '</div></div>';
        }).join("") +
        (notes.length ? '<div class="sv-notes">' + notes.map(function (n) { return '<p class="diet-note">' + n + '</p>'; }).join("") + '</div>' : "");
      body.insertBefore(box, body.firstChild);
      var sub = body.querySelector(".meal-sub");
      if (sub) body.insertBefore(sub, box); /* 原本的每餐建議一行留在最上面 */

      box.addEventListener("click", function (e) {
        var btn = e.target.closest("button"); if (!btn) return;
        var dstr = selDateStr();
        if (btn.classList.contains("sv-fill")) {
          var plan = svPlan(dstr, mealId);
          svSaveMeal(dstr, mealId, plan.adj);
          svMarkAte(card, dstr, mealId);
          svAfterChange(card);
          return;
        }
        var row = btn.closest(".sv-row"); if (!row) return;
        var gid = row.dataset.g;
        var vals = svCurrentVals(dstr, mealId);
        if (btn.classList.contains("sv-plus")) vals[gid] = svNum(vals[gid] + 0.5);
        else if (btn.classList.contains("sv-minus")) vals[gid] = Math.max(0, svNum(vals[gid] - 0.5));
        else return;
        svSaveMeal(dstr, mealId, vals);
        var info = svMealInfo(dstr, mealId);
        if (info.state !== "ate" && (btn.classList.contains("sv-plus") || info.state === "skip")) svMarkAte(card, dstr, mealId); /* ＋ 自動標記吃了 */
        svAfterChange(card);
      });

      /* 沒吃 → 份數歸零；吃了（從沒吃恢復）→ 若原本因沒吃歸零，維持 0 讓使用者自己填 */
      var sk = sec.querySelector(".sg .sk");
      if (sk) sk.addEventListener("click", function () {
        var dstr = selDateStr();
        svSaveMeal(dstr, mealId, svZero());
        setTimeout(function () { svRefresh(card, selDateStr()); }, 0);
      });
    });

    svRefresh(card, ds);
  }

  function dietOpenPref() {
    try {
      var l = document.getElementById("day-label");
      var key = "eyeyoga.r5.open." + (l ? l.textContent.replace(/\s+/g, "") : "x");
      var st = JSON.parse(sessionStorage.getItem(key) || "{}");
      if ("diet" in st) return !!st.diet;
      if (sessionStorage.getItem("zen.diet.open") === "0") return false;
    } catch (e) {}
    return true;
  }
  function buildDiet() {
    var card = document.querySelector(".card.diet");
    if (!card) return;
    var ds = selDateStr();
    if (card.dataset.r32diet === ds) return;
    card.dataset.r32diet = ds;
    card.classList.add("r21-diet");

    /* r33：與早安／午安／晚安共用 routine-r6 的開合機制（.gh 點擊、sessionStorage eyeyoga.r5.open.<日期>、全部展開／全部收合） */
    var isOpen = dietOpenPref();
    card.dataset.open = isOpen ? "1" : "0";

    var dayData = loadMealChecks()[ds] || { checks: {}, notes: {} };
    var meta = loadMealMeta()[ds] || {};
    var curMeal = currentMealId();

    var html =
      '<h2><button type="button" class="gh" id="gh-diet" aria-controls="gb-diet" aria-expanded="' + (isOpen ? "true" : "false") + '">' +
        '<span class="gh-mi" aria-hidden="true"></span>' +
        '<span class="gh-tx"><span class="gh-t">飲食</span></span>' +
        '<span class="gh-pg"><span class="meals-dots" aria-hidden="true"><i data-dot="breakfast"></i><i data-dot="lunch"></i><i data-dot="dinner"></i></span>' +
        '<span class="r32-diet-count">已紀錄 0 / 3 餐</span><span class="diet-count" hidden></span></span>' +
        '<span class="chev" aria-hidden="true"></span>' +
      '</button></h2>' +
      '<div class="gbody" id="gb-diet"><div class="gbody-in diet-body">' +
        '<p class="diet-gloss">依國健署每日飲食指南（約 1,800 大卡、蛋奶素友善）拆到每餐，並參考美、日指南將蔬菜拉高到每天 4 份（400 公克）。記下每餐吃了幾份，少吃的下一餐會提醒補上。</p>' +
        '<details class="plate">' +
          '<summary>' +
            '<svg class="mini" viewBox="0 0 120 120" aria-hidden="true">' + PLATE_SVG_INNER + '</svg>' +
            '<span><b>我的餐盤<small>・看看每一格的比例</small></b></span>' +
            '<span class="cv" aria-hidden="true">⌄</span>' +
          '</summary>' +
          '<div class="pin">' +
            '<div class="prow">' +
              '<svg class="big" viewBox="0 0 120 120" aria-hidden="true">' + PLATE_SVG_INNER + '</svg>' +
              '<ul>' +
                '<li><i style="background:#9DB58A"></i>蔬菜</li>' +
                '<li><i style="background:#EBC98A"></i>水果</li>' +
                '<li><i style="background:#E4CFA3"></i>全穀雜糧</li>' +
                '<li><i style="background:#E3B7A4"></i>豆類蛋白</li>' +
                '<li><i style="background:#F3EEE2"></i>乳品</li>' +
                '<li><i style="background:#C9A77C"></i>堅果種子</li>' +
              '</ul>' +
            '</div>' +
            '<p class="kou">每天早晚一杯奶、每餐水果拳頭大、菜比水果多一點、飯跟蔬菜一樣多、豆魚蛋肉一掌心、堅果種子一茶匙。</p>' +
          '</div>' +
        '</details>' +
        '<details class="sweet"><summary>地瓜份量提示</summary><p>' + SWEET_TEXT + '</p></details>' +
        '<div class="meals-wrap"></div>' +
        '<details class="src"><summary>資料來源</summary><p class="diet-src">' + DIET_SRC_HTML + '</p></details>' +
      '</div></div>';

    card.innerHTML = html;

    /* 整卡收合交給 routine-r6.js 的 .gh 事件代理（與早安／午安／晚安完全相同） */

    /* 阻止飲食卡內的 change 冒泡到 routine-r6.js */
    card.addEventListener("change", function (e) { e.stopPropagation(); });

    var wrap = card.querySelector(".meals-wrap");
    MEALS.forEach(function (m) {
      var mm = meta[m.id] || {};
      var st = mealStatusOf(m, dayData, meta);
      var isSkip = st === "skip";
      var mealOpen = m.main ? (m.id === curMeal && !isSkip) : false;

      var sec = document.createElement("section");
      sec.className = "meal";
      sec.dataset.meal = m.id;
      sec.dataset.open = mealOpen ? "1" : "0";
      sec.dataset.skip = isSkip ? "1" : "0";

      var inner =
        '<button type="button" class="meal-h" aria-expanded="' + (mealOpen ? "true" : "false") + '">' +
          '<span class="mn">' + m.name + '</span>' +
          '<span class="ms"></span>' +
          '<span class="mt"></span>' +
          '<span class="cv" aria-hidden="true">⌄</span>' +
        '</button>';

      if (m.main) {
        var ateOn = (st === "ok" || st === "part");
        var timeVal = mm.time || "";
        inner +=
          '<div class="meal-ctrl">' +
            '<div class="seg">' +
              '<div class="sg" role="group" aria-label="' + m.name + '有沒有吃">' +
                '<button type="button" class="ate" aria-pressed="' + (ateOn ? "true" : "false") + '">吃了</button>' +
                '<button type="button" class="sk" aria-pressed="' + (isSkip ? "true" : "false") + '">沒吃</button>' +
              '</div>' +
              '<span class="tmf-wrap">' +
                '<span class="tmf' + (timeVal ? "" : " unset") + '">' + (timeVal || "時間") + '</span>' +
                '<input type="time" class="tmf-native" value="' + timeVal + '" aria-label="' + m.name + '用餐時間（24小時制）">' +
              '</span>' +
            '</div>' +
          '</div>' +
          '<p class="skip-line">這一餐標記為沒吃；點上方「吃了」可恢復。</p>';
      }

      inner += '<div class="meal-body"><p class="meal-sub">' + m.sub + '</p>';
      m.items.forEach(function (it) {
        var chk = !!(dayData.checks && dayData.checks[it.id]);
        inner +=
          '<label class="item"><input type="checkbox" data-meal-check="' + it.id + '"' + (chk ? " checked" : "") + '><span>' + it.t + '</span></label>' +
          (it.note ? '<p class="diet-note">' + it.note + '</p>' : "");
      });
      if (m.main) {
        inner +=
          '<label class="r25-note-label">' + m.name + '備註' +
            '<textarea class="r25-note" data-meal-note="' + m.id + '" rows="2" placeholder="吃了什麼、感覺如何…"></textarea>' +
          '</label>' +
          '<div class="meal-photo" data-photo-box="' + m.id + '">' +
            '<label class="meal-photo-btn">📷 拍一張或選照片<input type="file" accept="image/*" hidden></label>' +
            '<div class="meal-photo-thumb" hidden></div>' +
          '</div>';
      }
      inner += '</div>';
      sec.innerHTML = inner;

      var ta = sec.querySelector("textarea[data-meal-note]");
      if (ta) ta.value = (dayData.notes && dayData.notes[m.id]) || "";

      /* 展開／收合單餐 */
      var mh = sec.querySelector(".meal-h");
      mh.addEventListener("click", function () {
        var next = sec.dataset.open !== "1";
        sec.dataset.open = next ? "1" : "0";
        mh.setAttribute("aria-expanded", next ? "true" : "false");
      });

      /* 吃了／沒吃＋24h 時間 */
      if (m.main) {
        var ateBtn = sec.querySelector(".sg .ate");
        var skBtn = sec.querySelector(".sg .sk");
        var tmf = sec.querySelector(".tmf");
        var tNative = sec.querySelector(".tmf-native");

        ateBtn.addEventListener("click", function () {
          var t = tNative.value || nowTime24();
          tNative.value = t;
          tmf.textContent = t; tmf.classList.remove("unset");
          sec.dataset.skip = "0";
          sec.dataset.open = "1";
          mh.setAttribute("aria-expanded", "true");
          ateBtn.setAttribute("aria-pressed", "true");
          skBtn.setAttribute("aria-pressed", "false");
          saveMealMeta(ds, m.id, { status: "ate", skip: false, time: t });
          refreshDietSummary();
        });
        skBtn.addEventListener("click", function () {
          sec.dataset.skip = "1";
          ateBtn.setAttribute("aria-pressed", "false");
          skBtn.setAttribute("aria-pressed", "true");
          saveMealMeta(ds, m.id, { status: "skip", skip: true });
          refreshDietSummary();
        });
        tNative.addEventListener("change", function () {
          var t = tNative.value;
          tmf.textContent = t || "時間";
          tmf.classList.toggle("unset", !t);
          saveMealMeta(ds, m.id, { time: t, status: "ate", skip: false });
          ateBtn.setAttribute("aria-pressed", "true");
          skBtn.setAttribute("aria-pressed", "false");
          sec.dataset.skip = "0";
          refreshDietSummary();
        });

        /* 照片上傳與載入 */
        var pBox = sec.querySelector("[data-photo-box]");
        var pInput = pBox.querySelector('input[type="file"]');
        var pThumb = pBox.querySelector(".meal-photo-thumb");
        var pKey = ds + ":" + m.id;
        function renderThumb(url) {
          pThumb.textContent = "";
          if (!url) { pThumb.hidden = true; return; }
          pThumb.hidden = false;
          var im = document.createElement("img"); im.src = url; im.alt = m.name + "照片";
          im.addEventListener("click", function () { openLightbox(url); });
          var del = document.createElement("button"); del.type = "button"; del.className = "meal-photo-del"; del.textContent = "移除";
          del.addEventListener("click", function () { photoSet(pKey, null).then(function () { renderThumb(null); }); });
          pThumb.appendChild(im); pThumb.appendChild(del);
        }
        photoGet(pKey).then(renderThumb);
        pInput.addEventListener("change", function () {
          var f = pInput.files && pInput.files[0]; if (!f) return;
          compressPhoto(f).then(function (url) {
            if (!url) return;
            photoSet(pKey, url).then(function () { renderThumb(url); });
          });
          pInput.value = "";
        });
      }

      /* 項目勾選與備註 */
      sec.querySelectorAll("input[data-meal-check]").forEach(function (cb) {
        cb.addEventListener("change", function () {
          saveMealChecks(ds, function (d) {
            if (cb.checked) d.checks[cb.dataset.mealCheck] = 1;
            else delete d.checks[cb.dataset.mealCheck];
          });
          if (m.main && cb.checked) {
            var curMeta = (loadMealMeta()[ds] || {})[m.id] || {};
            if (!curMeta.status) {
              var t = curMeta.time || nowTime24();
              saveMealMeta(ds, m.id, { status: "ate", skip: false, time: t });
              var ab = sec.querySelector(".sg .ate"), sb = sec.querySelector(".sg .sk");
              if (ab) ab.setAttribute("aria-pressed", "true");
              if (sb) sb.setAttribute("aria-pressed", "false");
              var tn = sec.querySelector(".tmf-native"), tf = sec.querySelector(".tmf");
              if (tn && !tn.value) { tn.value = t; if (tf) { tf.textContent = t; tf.classList.remove("unset"); } }
            }
          }
          refreshDietSummary();
        });
      });
      if (ta) {
        ta.addEventListener("input", function () {
          saveMealChecks(ds, function (d) { d.notes[m.id] = ta.value; });
          refreshDietSummary();
        });
      }

      wrap.appendChild(sec);
    });

    function refreshDietSummary() {
      var dNow = loadMealChecks()[ds] || { checks: {}, notes: {} };
      var mNow = loadMealMeta()[ds] || {};
      var recorded = 0;
      MEALS.forEach(function (m) {
        var sec = wrap.querySelector('.meal[data-meal="' + m.id + '"]'); if (!sec) return;
        var msEl = sec.querySelector(".meal-h .ms");
        var mtEl = sec.querySelector(".meal-h .mt");
        var checked = 0;
        m.items.forEach(function (it) { if (dNow.checks && dNow.checks[it.id]) checked++; });
        if (m.main) {
          var st = mealStatusOf(m, dNow, mNow);
          var dot = card.querySelector('.meals-dots i[data-dot="' + m.id + '"]');
          if (dot) dot.className = st === "empty" ? "" : st;
          if (st !== "empty") recorded++;
          var mm = mNow[m.id] || {};
          if (st === "skip") {
            msEl.textContent = "沒吃";
            mtEl.textContent = "";
          } else if (st === "ok" || st === "part") {
            msEl.textContent = "已吃 " + checked + "/" + m.items.length;
            mtEl.textContent = mm.time || "";
          } else {
            msEl.textContent = "未填";
            mtEl.textContent = "";
          }
        } else {
          msEl.textContent = checked + "/" + m.items.length;
          mtEl.textContent = "";
        }
      });
      var cntEl = card.querySelector(".r32-diet-count");
      if (cntEl) cntEl.textContent = "已紀錄 " + recorded + " / 3 餐";
      if (card.querySelector(".sv-day")) svRefresh(card, ds); /* r34：份數、補缺口、今日進度跟著更新 */
    }
    refreshDietSummary();
    enhanceServings(card, ds);
    if (!card.dataset.svHook) {
      card.dataset.svHook = "1";
      card.addEventListener("zen:diet-refresh", function () { refreshDietSummary(); svRefresh(card, selDateStr()); });
    }
  }

  /* ================================================================
     3. 家務清潔：右側安靜 ▶ 小籤＋可展開勾選步驟
     ================================================================ */
  var CLEAN_IDS = { r2wash: 1, r2sweep: 1, r2mop: 1, r2toilet: 1, r2hang: 1 };
  var HK_LS = "zen.hk.steps.v1";

  function loadHkSteps() { try { return JSON.parse(LS.get(HK_LS, "{}")) || {}; } catch (e) { return {}; } }
  function saveHkStep(ds, key, on) {
    var all = loadHkSteps();
    all[ds] = all[ds] || {};
    if (on) all[ds][key] = 1; else delete all[ds][key];
    LS.set(HK_LS, JSON.stringify(all));
  }

  function enhanceHousework() {
    var ds = selDateStr();
    var allSteps = loadHkSteps()[ds] || {};
    document.querySelectorAll('#checklist .row').forEach(function (row) {
      var cb = row.querySelector(':scope > .item input[data-id]');
      if (!cb || !CLEAN_IDS[cb.dataset.id]) return;
      var id = cb.dataset.id;
      row.classList.add("r21-clean");
      if (row.dataset.r32hk === ds) return;
      row.dataset.r32hk = ds;

      /* 移除舊的步驟元素（日期切換重繪時） */
      var oldBtn = row.querySelector(".steps-btn"); if (oldBtn) oldBtn.remove();
      var oldKids = row.querySelector(".hk-kids"); if (oldKids) oldKids.remove();

      /* 從 routine-r6 產生的 .steps-sh 或原 .note 擷取步驟文字（不改原字句） */
      var stepTexts = [];
      row.querySelectorAll(".steps-sh .sh-tx").forEach(function (el) {
        var t = el.textContent.trim(); if (t) stepTexts.push(t);
      });
      if (!stepTexts.length) {
        var note = row.querySelector(".rbody .note");
        if (note) {
          note.textContent.replace(/^步驟：/, "").split(/s*→s*/).forEach(function (t) {
            t = t.trim(); if (t) stepTexts.push(t);
          });
        }
      }
      if (!stepTexts.length) return;

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "steps-btn";
      btn.setAttribute("aria-expanded", "true"); /* r37：SOP 預設全部展開 */
      btn.innerHTML = '步驟 <span class="hk-sum"></span> <span class="cv" aria-hidden="true">⌄</span>';

      var kids = document.createElement("div");
      kids.className = "kids hk-kids";
      kids.hidden = false;

      stepTexts.forEach(function (txt, idx) {
        var key = id + ":" + idx;
        var lab = document.createElement("label");
        lab.className = "item";
        var inp = document.createElement("input");
        inp.type = "checkbox";
        inp.dataset.hkStep = key;
        if (allSteps[key]) inp.checked = true;
        var sp = document.createElement("span");
        sp.textContent = txt;
        lab.appendChild(inp);
        lab.appendChild(sp);
        kids.appendChild(lab);
      });

      function updateStepsCount() {
        var boxes = kids.querySelectorAll('input[data-hk-step]');
        var done = 0;
        boxes.forEach(function (b) { if (b.checked) done++; });
        var sum = btn.querySelector(".hk-sum");
        if (sum) sum.textContent = done + "/" + boxes.length;
        btn.classList.toggle("all-done", boxes.length > 0 && done === boxes.length);
      }
      updateStepsCount();

      btn.addEventListener("click", function () {
        var open = kids.hidden;
        kids.hidden = !open;
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      kids.addEventListener("change", function (e) {
        e.stopPropagation();
        var inp = e.target;
        if (inp && inp.dataset && inp.dataset.hkStep) {
          saveHkStep(ds, inp.dataset.hkStep, inp.checked);
          updateStepsCount();
        }
      });

      row.appendChild(btn);
      row.appendChild(kids);
    });
  }

  /* ================================================================
     4. 生命週期與日期切換同步
     ================================================================ */
  var scheduled = false;
  function applyAll() {
    scheduled = false;
    mountHomeWave();
    buildDiet();
    enhanceHousework();
  }
  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(applyAll, 30);
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("#day-prev")) { dayOffset--; scheduleApply(); }
    else if (e.target.closest("#day-next")) { dayOffset++; scheduleApply(); }
    else if (e.target.closest("#day-today")) { dayOffset = 0; scheduleApply(); }
  });

  var cl = document.getElementById("checklist");
  if (cl && window.MutationObserver) {
    new MutationObserver(scheduleApply).observe(cl, { childList: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scheduleApply);
  else scheduleApply();
  setTimeout(applyAll, 250);

  /* ================================================================
     r34：紀錄分頁「每日飲食紀錄」
     ================================================================ */
  var HD_DOW = ["日", "一", "二", "三", "四", "五", "六"];
  var hdOpen = {};
  function hdToday() { return isoDate(new Date()); }
  function hdShift(ds, n) { var p = ds.split("-").map(Number); var d = new Date(p[0], p[1] - 1, p[2] + n); return isoDate(d); }
  function hdLabel(ds) {
    var p = ds.split("-").map(Number), d = new Date(p[0], p[1] - 1, p[2]);
    var t = p[1] + "/" + p[2] + "（" + HD_DOW[d.getDay()] + "）";
    if (ds === hdToday()) t = "今天 " + t;
    else if (ds === hdShift(hdToday(), -1)) t = "昨天 " + t;
    return t;
  }
  function hdEsc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hdMealState(ds, mealId) {
    var m = svMealById(mealId);
    var st = mealStatusOf(m, loadMealChecks()[ds] || { checks: {}, notes: {} }, loadMealMeta()[ds] || {});
    return st === "skip" ? "skip" : (st === "ok" || st === "part") ? "ate" : "empty";
  }
  function hdDayHasData(ds) {
    var checks = loadMealChecks()[ds] || {}, meta = loadMealMeta()[ds] || {}, sv = svLoad()[ds] || {};
    if (SV_ORDER.some(function (id) { return hdMealState(ds, id) !== "empty"; })) return true;
    if (Object.keys(sv).length) return true;
    if (checks.notes && Object.keys(checks.notes).some(function (k) { return k !== "snack" && String(checks.notes[k] || "").trim(); })) return true;
    if (checks.checks && Object.keys(checks.checks).some(function (k) { return /^s-/.test(k) && checks.checks[k]; })) return true;
    return false;
  }
  function hdTotals(ds) {
    return SV_GROUPS.map(function (g) {
      var target = 0, actual = 0;
      SV_ORDER.forEach(function (id) { target += SV_BASE[id][g.id]; var info = svMealInfo(ds, id); if (info.known) actual += info.vals[g.id]; });
      return { g: g, target: target, actual: Math.round(actual * 2) / 2 };
    });
  }
  function hdDots(ds) {
    return '<span class="hd-dots" aria-hidden="true">' + [["breakfast", "早"], ["lunch", "午"], ["dinner", "晚"]].map(function (x) {
      return '<span class="hd-dot-w"><i class="hd-dot hd-st-' + hdMealState(ds, x[0]) + '"></i><small>' + x[1] + "</small></span>";
    }).join("") + "</span>";
  }
  function hdTotalsHtml(ds) {
    var tot = hdTotals(ds);
    var allMet = tot.every(function (t) { return t.actual >= t.target - 0.001; });
    return '<span class="hd-totals">' + tot.map(function (t) {
      var met = t.actual >= t.target - 0.001;
      return '<span class="hd-tot' + (met ? " met" : "") + '"><i style="background:' + t.g.color + '"></i>' + t.g.name.slice(0, 2) + " " + svFmt(t.actual) + " / " + svFmt(t.target) + " " + t.g.unit + (met ? " ✓" : "") + "</span>";
    }).join("") + (allMet ? '<span class="hd-badge">達標</span>' : "") + "</span>";
  }
  function hdMealHtml(ds, mealId) {
    var m = svMealById(mealId);
    var state = hdMealState(ds, mealId);
    var meta = (loadMealMeta()[ds] || {})[mealId] || {};
    var notes = (loadMealChecks()[ds] || {}).notes || {};
    var note = String(notes[mealId] || "").trim();
    var info = svMealInfo(ds, mealId);
    var stTxt = state === "skip" ? "沒吃" : state === "ate" ? ("吃了" + (meta.time ? " " + meta.time : "")) : "未填";
    var sv = state === "empty" && !info.known ? "份數未記" : SV_GROUPS.map(function (g) {
      return g.name.slice(0, 2) + " " + svFmt(info.known ? info.vals[g.id] : 0) + " " + g.unit;
    }).join("・");
    return '<div class="hd-meal" data-hd-meal="' + mealId + '">' +
      '<div class="hd-meal-top"><span class="hd-meal-n"><i class="hd-dot hd-st-' + state + '"></i>' + m.name + '</span><span class="hd-meal-st hd-st-' + state + '">' + hdEsc(stTxt) + '</span></div>' +
      '<div class="hd-meal-sv">' + sv + '</div>' +
      (note ? '<p class="hd-note">備註：' + hdEsc(note) + '</p>' : "") +
      '<div class="hd-photo" data-hd-photo="' + ds + ":" + mealId + '" hidden></div>' +
      "</div>";
  }
  function hdLoadPhotos(root) {
    root.querySelectorAll("[data-hd-photo]").forEach(function (box) {
      photoGet(box.dataset.hdPhoto).then(function (url) {
        if (!url || !box.isConnected) return;
        var img = document.createElement("img"); img.src = url; img.alt = "餐點照片"; img.loading = "lazy";
        img.addEventListener("click", function (e) { e.stopPropagation(); openLightbox(url); });
        box.textContent = ""; box.appendChild(img); box.hidden = false;
      });
    });
  }
  function hdDayMet(ds) {
    if (!hdDayHasData(ds)) return false;
    return hdTotals(ds).every(function (t) { return t.actual >= t.target - 0.001; });
  }
  function hdAllDates() {
    var set = {};
    [svLoad(), loadMealChecks(), loadMealMeta()].forEach(function (o) {
      Object.keys(o || {}).forEach(function (k) { if (/^\d{4}-\d{2}-\d{2}$/.test(k)) set[k] = 1; });
    });
    return Object.keys(set).filter(hdDayHasData).sort();
  }
  function hdStats() {
    var t = hdToday(), all = hdAllDates();
    var total = all.filter(hdDayMet).length;
    var week = 0;
    for (var i = 0; i < 7; i++) if (hdDayMet(hdShift(t, -i))) week++;
    /* 連續：今天已達標就從今天往回算；今天還沒達標（可能還沒吃完）就從昨天往回算 */
    var streak = 0, cur = hdDayMet(t) ? t : hdShift(t, -1);
    var earliest = all.length ? all[0] : t;
    while (cur >= earliest && hdDayMet(cur)) { streak++; cur = hdShift(cur, -1); }
    return { total: total, week: week, streak: streak };
  }
  function hdStatsHtml() {
    var s = hdStats();
    return '<div class="hd-stats" aria-label="飲食達標統計">' +
      '<div class="hd-stat" data-hd-stat="total"><span class="hd-stat-k">累計達標</span><b class="hd-stat-v">' + s.total + '<small> 天</small></b></div>' +
      '<div class="hd-stat" data-hd-stat="week"><span class="hd-stat-k">近 7 天達標</span><b class="hd-stat-v">' + s.week + '<small> / 7 天</small></b></div>' +
      '<div class="hd-stat" data-hd-stat="streak"><span class="hd-stat-k">連續達標</span><b class="hd-stat-v">' + s.streak + '<small> 天</small></b></div>' +
      '</div>';
  }

  function renderDietHistory() {
    var view = document.getElementById("view-vision"); if (!view) return;
    var card = document.getElementById("diet-history");
    if (!card) {
      card = document.createElement("section");
      card.className = "card diet-history"; card.id = "diet-history";
      card.setAttribute("aria-labelledby", "diet-history-title");
      var cal = document.getElementById("cal-card");
      if (cal && cal.parentNode === view) view.insertBefore(card, cal.nextSibling);
      else view.appendChild(card);
    }
    var days = [], t = hdToday();
    for (var i = 0; i < 14; i++) { var ds = hdShift(t, -i); if (hdDayHasData(ds)) days.push(ds); }
    var html = '<div class="hd-head"><h2 id="diet-history-title">每日飲食紀錄</h2><span class="hd-sub">最近 14 天</span></div>';
    html += hdStatsHtml(); /* r35：飲食達標統計 */
    if (!days.length) {
      html += '<p class="hd-empty">最近 14 天還沒有飲食紀錄。在「今日打卡」的飲食卡記下每一餐，就會出現在這裡。</p>';
    } else {
      html += '<ul class="hd-list">' + days.map(function (ds) {
        var open = !!hdOpen[ds];
        return '<li class="hd-day" data-hd-day="' + ds + '" data-open="' + (open ? "1" : "0") + '">' +
          '<button type="button" class="hd-row" aria-expanded="' + (open ? "true" : "false") + '">' +
            '<span class="hd-row-top"><span class="hd-date">' + hdLabel(ds) + "</span>" + hdDots(ds) + '<span class="cv" aria-hidden="true">⌄</span></span>' +
            hdTotalsHtml(ds) +
          '</button>' +
          '<div class="hd-detail"' + (open ? "" : " hidden") + '>' + SV_ORDER.map(function (id) { return hdMealHtml(ds, id); }).join("") + '</div>' +
        '</li>';
      }).join("") + "</ul>";
    }
    card.innerHTML = html;
    card.querySelectorAll(".hd-row").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var li = btn.closest(".hd-day"), ds = li.dataset.hdDay;
        var open = li.dataset.open !== "1";
        li.dataset.open = open ? "1" : "0"; hdOpen[ds] = open;
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        li.querySelector(".hd-detail").hidden = !open;
        if (open) hdLoadPhotos(li);
      });
    });
    hdLoadPhotos(card);
  }
  window.ZenDietHistory = { render: renderDietHistory };
  (function () {
    var tab = document.getElementById("tab-vision");
    if (tab) tab.addEventListener("click", function () { setTimeout(renderDietHistory, 0); });
    var view = document.getElementById("view-vision");
    if (view && window.MutationObserver) {
      new MutationObserver(function () { if (!view.hidden) renderDietHistory(); }).observe(view, { attributes: true, attributeFilter: ["hidden"] });
    }
    if (view && !view.hidden) renderDietHistory();
  })();

})();

/* r32b：工具列的鈴鐺按鈕拿掉；把原本鈴鐺選單裡的引磬設定移到「設定」分頁（時間到的引磬聲不變） */
(function () {
  var bar = document.getElementById("bellbar"), settings = document.getElementById("view-settings");
  if (!bar || !settings) return;
  var card = document.createElement("div");
  card.className = "card"; card.id = "bell-settings";
  var h = document.createElement("h2"); h.textContent = "引磬";
  card.appendChild(h);
  var btn = bar.querySelector(".bell-btn"); if (btn) btn.hidden = true;
  var pop = bar.querySelector(".bell-pop"); if (pop) pop.hidden = false;
  card.appendChild(bar);
  var theme = document.getElementById("theme-card");
  if (theme && theme.parentNode === settings) settings.insertBefore(card, theme.nextSibling);
  else settings.appendChild(card);
  /* 若之前把 ✎ 放在鈴鐺選單裡，改回工具列，避免編輯清單入口消失 */
  var pencil = document.getElementById("edit-list");
  if (pencil && pencil.hidden) pencil.hidden = false;
})();

