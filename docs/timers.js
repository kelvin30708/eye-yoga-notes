/* timers.js — 每項練習的倒數計時 ＋ 引磬（用 Web Audio 合成，不用音檔）。
   對外：window.EYTimer = { make(spec), mountBar(el), test() }。計時器不會自動勾選項目。 */
(function () {
  "use strict";
  var LS = "eyeyoga.timers.v1", MUTE = "eyeyoga.bell", REPEAT = "eyeyoga.bell.repeat";
  // r6：時間到之後，沒人回應就每隔一段時間再輕敲一次（預設關閉）。只在頁面看得到時才敲。
  var repeat = false;
  try { repeat = localStorage.getItem(REPEAT) === "on"; } catch (e) {}
  var REPEAT_EVERY = 45000, REPEAT_MAX = 5, REPEAT_VEL = 0.55;
  var muted = false;
  try { muted = localStorage.getItem(MUTE) === "off"; } catch (e) {}

  // ---------- 引磬：幾個不和諧泛音＋各自指數衰減（約 5.5 秒），每個泛音配一個略偏的振盪器做出微微的「嗡～」 ----------
  var F0 = 1020;
  var PARTIALS = [[1, 1, 5.5], [2.71, 0.5, 3.6], [5.16, 0.28, 2.2], [8.24, 0.12, 1.2]]; // [頻率倍數, 振幅, 衰減秒]
  var AC = null, unlocked = false;
  function getCtx() {
    if (!AC) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { AC = new C(); } catch (e) { return null; }
    }
    return AC;
  }
  function unlock() {                                       // iOS：第一次點擊時解鎖；之後被系統中斷也會再 resume
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
    var c = getCtx(); if (!c) return;
    if (c.state !== "running" && c.resume) { try { c.resume().catch(function () {}); } catch (e) {} }
    if (!unlocked) {
      try { var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); unlocked = true; } catch (e) {}
    }
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, unlock, { capture: true, passive: true }); });

  function makeBus(c) {
    var master = c.createGain(); master.gain.value = 0.3;
    var comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.25;
    master.connect(comp); comp.connect(c.destination);
    return master;
  }
  function strike(c, dest, t0, vel) {
    PARTIALS.forEach(function (p) {
      [0, 1].forEach(function (k) {
        var o = c.createOscillator(), g = c.createGain(), end = t0 + p[2];
        o.type = "sine"; o.frequency.value = F0 * p[0] + (k ? 1.8 * p[0] : 0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(vel * p[1] * 0.5, t0 + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, end);
        o.connect(g); g.connect(dest); o.start(t0); o.stop(end + 0.05);
      });
    });
    var n = Math.floor(c.sampleRate * 0.03), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var ns = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
    ns.buffer = buf; bp.type = "bandpass"; bp.frequency.value = 3400; bp.Q.value = 1.2; ng.gain.value = vel * 0.35;
    ns.connect(bp); bp.connect(ng); ng.connect(dest); ns.start(t0);
  }
  var bus = null;
  function ring(times, vel) {
    if (muted) return;
    var c = getCtx(); if (!c) return;
    if (c.state !== "running" && c.resume) { try { c.resume().catch(function () {}); } catch (e) {} }
    if (!bus || bus.context !== c) bus = makeBus(c);
    var t = c.currentTime + 0.03;
    for (var i = 0; i < (times || 1); i++) strike(c, bus, t + i * 1.2, (vel || 1) * (i ? 0.8 : 1));
  }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  // r5：震動節奏跟引磬同步（單聲 / 全程結束敲兩聲 / 段落提示）。iOS Safari 不支援 Vibration API，所以一定要有畫面提示。
  var VIB = { done: [180, 90, 180], doneSeq: [180, 90, 180, 750, 180, 90, 180], seg: [90] };
  function bell(s, fin) { document.dispatchEvent(new CustomEvent("eytimer:bell", { detail: { key: s.key, final: fin, seq: !!s.seq, seg: s.fired } })); }
  function pulse() { document.dispatchEvent(new Event("eytimer:tick")); }

  // 離線渲染一次，回傳峰值／各秒 RMS，方便檢查不爆音、衰減約 5 秒
  function test() {
    var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var sr = 44100, oc = new OC(1, sr * 7, sr), b = makeBus(oc); strike(oc, b, 0.05, 1);
    return oc.startRendering().then(function (buf) {
      var d = buf.getChannelData(0), peak = 0, rms = [];
      for (var s = 0; s < 7; s++) { var sum = 0; for (var i = s * sr; i < (s + 1) * sr; i++) { sum += d[i] * d[i]; if (Math.abs(d[i]) > peak) peak = Math.abs(d[i]); } rms.push(+Math.sqrt(sum / sr).toFixed(4)); }
      return { peak: +peak.toFixed(3), rmsPerSecond: rms };
    });
  }

  // ---------- 計時狀態 ----------
  var reg = {}, saved = {}, ticker = 0, wl = null;
  try { saved = JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { saved = {}; }
  function dayStr() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function persist() {
    var o = {};
    Object.keys(reg).forEach(function (k) {
      var s = reg[k];
      if (s.status === "idle" && s.cur === s.lo) return;
      o[k] = { status: s.status, base: s.base, at: s.at, fired: s.fired, cur: s.cur, day: s.day || dayStr() };
    });
    try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {}
  }
  function bounds(s) { // 每個「結束點」（毫秒）
    if (s.seq) { var t = 0; return s.seq.map(function (x) { t += x[0] * 1000; return t; }); }
    return [s.cur * 1000];
  }
  function totalMs(s) { var b = bounds(s); return b[b.length - 1]; }
  function elapsed(s) { return s.base + (s.status === "running" ? Date.now() - s.at : 0); }
  function stepOf(s) { return (s.hi - s.lo) <= 180 ? 30 : 60; }
  function fmt(sec) { sec = Math.max(0, Math.ceil(sec)); var m = Math.floor(sec / 60), r = sec % 60; return m + ":" + (r < 10 ? "0" : "") + r; }

  function getState(spec) {
    var s = reg[spec.key];
    if (s) return s;
    var lo, hi;
    if (spec.seq) { lo = hi = spec.seq.reduce(function (a, x) { return a + x[0]; }, 0); }
    else if (Array.isArray(spec.v)) { lo = spec.v[0]; hi = spec.v[1]; } else { lo = hi = spec.v; }
    s = reg[spec.key] = { key: spec.key, seq: spec.seq || null, lo: lo, hi: hi, cur: lo, cur0: lo, status: "idle", base: 0, at: 0, fired: 0, els: [], day: "" };
    var sv = saved[spec.key];
    if (sv && sv.day === dayStr()) {
      s.status = sv.status; s.base = sv.base || 0; s.at = sv.at || 0; s.fired = sv.fired || 0; s.day = sv.day;
      if (!s.seq && sv.cur >= lo && sv.cur <= hi) s.cur = sv.cur;
      if (s.status === "running" && elapsed(s) >= totalMs(s)) { s.status = "done"; s.base = totalMs(s); s.fired = bounds(s).length; }
    }
    return s;
  }

  function syncWake() {
    var any = Object.keys(reg).some(function (k) { return reg[k].status === "running"; });
    if (any && !wl && navigator.wakeLock && document.visibilityState === "visible") {
      navigator.wakeLock.request("screen").then(function (l) { wl = l; l.addEventListener("release", function () { wl = null; }); }).catch(function () {});
    } else if (!any && wl) { try { wl.release(); } catch (e) {} wl = null; }
  }
  function ensureTicker() {
    var any = Object.keys(reg).some(function (k) { return reg[k].status === "running"; });
    if (any && !ticker) ticker = setInterval(tick, 250);
    if (!any && ticker) { clearInterval(ticker); ticker = 0; }
    syncWake();
  }
  function tick() {
    var changed = false;
    Object.keys(reg).forEach(function (k) {
      var s = reg[k]; if (s.status !== "running") return;
      var el = elapsed(s), b = bounds(s), n = 0;
      b.forEach(function (x) { if (x <= el) n++; });
      if (n > s.fired) {
        var fin = n >= b.length;
        s.fired = n; changed = true;
        if (fin) { s.status = "done"; s.base = totalMs(s); ring(s.seq ? 2 : 1); buzz(s.seq ? VIB.doneSeq : VIB.done); bell(s, true); }
        else { ring(1); buzz(VIB.seg); bell(s, false); }
      }
    });
    Object.keys(reg).forEach(function (k) { reg[k].els = reg[k].els.filter(function (e) { return e.isConnected; }); paint(reg[k]); });
    if (changed) { persist(); ensureTicker(); }
    pulse();
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { tick(); syncWake(); } });

  // r6：可選的「再提醒」。有「時間到但還沒回應」的計時器時，每 45 秒輕敲一次（音量約一半），最多 5 次；回應＝點 toast、點 dock 的 chip、或重設。
  var acked = {}, lastRemind = 0, reminds = 0;
  function ack(key) { if (key) acked[key] = 1; else Object.keys(reg).forEach(function (k) { if (reg[k].status === "done") acked[k] = 1; }); reminds = 0; }
  function pendingDone() { return Object.keys(reg).some(function (k) { return reg[k].status === "done" && !acked[k]; }); }
  setInterval(function () {
    if (!repeat || !pendingDone() || document.visibilityState !== "visible") { if (!pendingDone()) { lastRemind = 0; reminds = 0; } return; }
    var now = Date.now();
    if (!lastRemind) { lastRemind = now; return; }
    if (now - lastRemind >= REPEAT_EVERY && reminds < REPEAT_MAX) { lastRemind = now; reminds++; ring(1, REPEAT_VEL); buzz(VIB.seg); }
  }, 5000);
  document.addEventListener("eytimer:bell", function (e) { if (e.detail.final) { delete acked[e.detail.key]; lastRemind = Date.now(); } });

  // r6：暫停中的 ±。剩下時間 ＝ totalMs − base。
  //  ＋：總長 +step（最多到「原本設定的長度 + 10 分鐘」）
  //  −：總長 −step，但剩下時間不會少於 5 秒（不會因為按 − 而直接變成「時間到」）
  function nudgePaused(s, dir) {
    var st = stepOf(s) * 1000, rem = totalMs(s) - s.base;
    if (dir > 0) {
      if (s.cur * 1000 + st - s.cur0 * 1000 > 600000) return;
      s.cur += st / 1000;
    } else {
      var cut = Math.min(st, rem - 5000);
      if (cut <= 0) return;
      s.base = Math.max(0, s.base); s.cur -= cut / 1000;
      if (s.cur * 1000 < s.base) s.cur = s.base / 1000;
    }
  }

  function act(s, what) {
    if (what === "go") { s.status = "running"; s.at = Date.now(); s.base = 0; s.fired = 0; s.day = dayStr(); s.cur0 = s.cur; unlock(); }
    else if (what === "pause") {
      if (s.status === "running") { s.base = elapsed(s); s.status = "paused"; }
      else if (s.status === "paused") { s.at = Date.now(); s.status = "running"; unlock(); }
    }
    else if (what === "reset") { s.status = "idle"; s.base = 0; s.fired = 0; delete acked[s.key]; }
    else if (what === "minus") {
      if (s.status === "paused" && !s.seq) nudgePaused(s, -1);          // r6：暫停中 ± ＝ 調整「剩下的時間」
      else if (s.status === "idle") s.cur = Math.max(s.lo, s.cur - stepOf(s));
    }
    else if (what === "plus") {
      if (s.status === "paused" && !s.seq) nudgePaused(s, 1);
      else if (s.status === "idle") s.cur = Math.min(s.hi, s.cur + stepOf(s));
    }
    persist(); paint(s); ensureTicker(); pulse();
  }

  function paint(s) {
    s.els.forEach(function (box) {
      var q = function (c) { return box.querySelector("." + c); };
      var total = totalMs(s) / 1000, el = elapsed(s) / 1000, rem = total - el;
      box.dataset.status = s.status;
      q("tm-go").textContent = fmt(s.cur); q("tm-go").setAttribute("aria-label", "開始倒數 " + fmt(s.cur));   /* 圖示由 CSS 畫，不用 ▶ 文字（iOS 會變成 emoji） */
      var st = stepOf(s), lab = st === 30 ? "30秒" : "1分";
      q("tm-minus").textContent = "−"; q("tm-plus").textContent = "+";
      q("tm-minus").setAttribute("aria-label", "減少" + lab); q("tm-plus").setAttribute("aria-label", "增加" + lab);
      box.style.setProperty("--p", s.status === "done" ? 100 : Math.min(100, Math.max(0, total ? el / total * 100 : 0)).toFixed(1));
      if (s.status === "paused" && !s.seq) {
        q("tm-minus").disabled = totalMs(s) - s.base <= 5000;
        q("tm-plus").disabled = (s.cur - s.cur0) * 1000 + stepOf(s) * 1000 > 600000;
      } else { q("tm-minus").disabled = s.cur <= s.lo; q("tm-plus").disabled = s.cur >= s.hi; }
      q("tm-time").textContent = s.status === "done" ? "時間到" : fmt(rem);
      q("tm-pause").setAttribute("aria-label", s.status === "paused" ? "繼續" : "暫停");
      var sg = q("tm-seg");
      if (s.seq && (s.status === "running" || s.status === "paused")) {
        var b = bounds(s), i = 0; while (i < b.length - 1 && b[i] / 1000 <= el) i++;
        var segRem = b[i] / 1000 - el;
        sg.textContent = "第 " + (i + 1) + "／" + b.length + " 段・" + s.seq[i][1] + "・本段剩 " + fmt(segRem);
        box.dataset.seg = i;
        var beads = box.querySelectorAll(".tm-steps i");
        for (var k = 0; k < beads.length; k++) {
          beads[k].className = k < i ? "on" : k === i ? "cur" : "";
          if (k === i) beads[k].style.setProperty("--sp", Math.min(1, Math.max(0, 1 - segRem / s.seq[i][0])).toFixed(3));
        }
      } else { sg.textContent = ""; delete box.dataset.seg; }
    });
  }

  function mk(tag, cls, txt, aria) { var e = document.createElement(tag); e.className = cls; if (txt) e.textContent = txt; if (tag === "button") e.type = "button"; if (aria) e.setAttribute("aria-label", aria); return e; }
  function make(spec) {
    var s = getState(spec), box = mk("div", "tm");
    if (spec.l) box.appendChild(mk("span", "tm-l", spec.l));
    var range = !spec.seq && s.hi > s.lo;
    box.dataset.range = range ? "1" : "0";
    var minus = mk("button", "tm-adj tm-minus", "", "減少時間"), go = mk("button", "tm-go", "", "開始倒數"), plus = mk("button", "tm-adj tm-plus", "", "增加時間");
    var time = mk("span", "tm-time"); time.setAttribute("role", "timer");
    var pause = mk("button", "tm-pause", "", "暫停"), reset = mk("button", "tm-reset", "", "重設計時");
    var seg = mk("span", "tm-seg"); seg.setAttribute("aria-live", "off");
    box.dataset.key = spec.key; if (spec.seq) box.dataset.seq = "1";
    var list = [minus, go, plus, pause, time, reset];
    if (spec.seq) {                                         // r5：全程計時的「念珠」進度條（各段寬度 ∝ 秒數）
      var beads = mk("span", "tm-steps"); beads.setAttribute("aria-hidden", "true");
      spec.seq.forEach(function (x) { var i = document.createElement("i"); i.style.flexGrow = x[0]; beads.appendChild(i); });
      list.push(beads);
    }
    list.push(seg);
    list.forEach(function (e) { box.appendChild(e); });
    minus.addEventListener("click", function () { act(s, "minus"); });
    plus.addEventListener("click", function () { act(s, "plus"); });
    go.addEventListener("click", function () { act(s, "go"); });
    pause.addEventListener("click", function () { act(s, "pause"); });
    reset.addEventListener("click", function () { act(s, "reset"); });
    s.els.push(box); paint(s); ensureTicker();
    return box;
  }

  function mountBar(host) {   // r5：🔔 圖示按鈕＋小浮層（試聽、靜音）
    host.textContent = "";
    var btn = mk("button", "bell-btn", "", "引磬設定"); btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false"); btn.dataset.muted = muted ? "1" : "0";
    var pop = document.createElement("div"); pop.className = "bell-pop"; pop.hidden = true; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "引磬");
    var b = mk("button", "bell-test", "🔔 試聽引磬");
    var lab = document.createElement("label"); lab.className = "bell-mute";
    var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = muted;
    lab.appendChild(cb); lab.appendChild(document.createTextNode(" 靜音（只用震動與畫面提示）"));
    function close() { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function () { var open = pop.hidden; pop.hidden = !open; btn.setAttribute("aria-expanded", open ? "true" : "false"); });
    document.addEventListener("pointerdown", function (e) { if (!pop.hidden && !host.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { close(); btn.focus(); } });
    b.addEventListener("click", function () { unlock(); var was = muted; muted = false; ring(1); muted = was; });
    cb.addEventListener("change", function () { muted = cb.checked; btn.dataset.muted = muted ? "1" : "0"; try { localStorage.setItem(MUTE, muted ? "off" : "on"); } catch (e) {} });
    var lab2 = document.createElement("label"); lab2.className = "bell-mute bell-repeat";
    var cb2 = document.createElement("input"); cb2.type = "checkbox"; cb2.checked = repeat;
    lab2.appendChild(cb2); lab2.appendChild(document.createTextNode(" 沒人回應時，每 45 秒再輕敲一次（最多 5 次）"));
    cb2.addEventListener("change", function () { repeat = cb2.checked; try { localStorage.setItem(REPEAT, repeat ? "on" : "off"); } catch (e) {} });
    pop.appendChild(b); pop.appendChild(lab); pop.appendChild(lab2); host.appendChild(btn); host.appendChild(pop);
  }

  // r5：給吊靠列（dock）用的快照
  function snapshot() {
    return Object.keys(reg).map(function (k) { return reg[k]; }).filter(function (s) { return s.status !== "idle"; }).map(function (s) {
      var total = totalMs(s) / 1000, el = elapsed(s) / 1000, b = bounds(s), i = 0; while (i < b.length - 1 && b[i] / 1000 <= el) i++;
      var node = s.els.filter(function (e) { return e.isConnected; })[0] || null;
      return { key: s.key, status: s.status, remain: Math.max(0, total - el), pct: total ? Math.min(100, el / total * 100) : 0, segName: s.seq ? s.seq[i][1] : "", el: node };
    });
  }

  window.EYTimer = { make: make, mountBar: mountBar, test: test, snapshot: snapshot, fmt: fmt, ack: ack, _reg: reg };
  var host = document.getElementById("bellbar"); if (host) mountBar(host);
})();
