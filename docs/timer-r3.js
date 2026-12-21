/* timer-r3.js — 計時引磬顯示層（r32 定案）：
   1. 底部 dock（r3 核准樣式）：名稱（省略「・全程」）、大時間、安靜 48px 專注圓鈕、暫停／繼續、＋1 切換、暫停時 − ↻ ＋。
   2. 主動進入的專注模式：按 ▶ 只留在底部 dock，點 dock「專注」按鈕才開啟全螢幕專注模式（中心和紙櫻花圓框＋共用海浪白噪音）。 */
(function () {
  "use strict";
  var dock = document.getElementById("dock"), dockIn = dock && dock.querySelector(".dock-in");
  if (!dock || !dockIn || !window.EYTimer) return;
  dock.classList.add("d3");
  var reg = EYTimer._reg || {}, order = [], seq = 0, sel = null, ackedLocal = {}, box = null, sig = "";
  var focusOpen = false, focusEl = null, focusSig = "";

  var FOCUS_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>';
  var WAVE_LINE = '<svg class="wv-line" viewBox="0 0 120 10" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><g class="wv-flow"><path d="M-20,5 C-18.24,3.18 -16.76,1.70 -15,1.7 C-13.24,1.70 -11.76,3.18 -10,5 C-8.24,6.82 -6.76,8.30 -5,8.3 C-3.24,8.30 -1.76,6.82 0,5 C1.76,3.18 3.24,1.70 5,1.7 C6.76,1.70 8.24,3.18 10,5 C11.76,6.82 13.24,8.30 15,8.3 C16.76,8.30 18.24,6.82 20,5 C21.76,3.18 23.24,1.70 25,1.7 C26.76,1.70 28.24,3.18 30,5 C31.76,6.82 33.24,8.30 35,8.3 C36.76,8.30 38.24,6.82 40,5 C41.76,3.18 43.24,1.70 45,1.7 C46.76,1.70 48.24,3.18 50,5 C51.76,6.82 53.24,8.30 55,8.3 C56.76,8.30 58.24,6.82 60,5 C61.76,3.18 63.24,1.70 65,1.7 C66.76,1.70 68.24,3.18 70,5 C71.76,6.82 73.24,8.30 75,8.3 C76.76,8.30 78.24,6.82 80,5 C81.76,3.18 83.24,1.70 85,1.7 C86.76,1.70 88.24,3.18 90,5 C91.76,6.82 93.24,8.30 95,8.3 C96.76,8.30 98.24,6.82 100,5 C101.76,3.18 103.24,1.70 105,1.7 C106.76,1.70 108.24,3.18 110,5 C111.76,6.82 113.24,8.30 115,8.3 C116.76,8.30 118.24,6.82 120,5 C121.76,3.18 123.24,1.70 125,1.7 C126.76,1.70 128.24,3.18 130,5 C131.76,6.82 133.24,8.30 135,8.3 C136.76,8.30 138.24,6.82 140,5"/></g></svg>'
  var WAVE_ICO = '<svg class="wv-ico" viewBox="0 0 24 24" aria-hidden="true"><g transform="scale(1.2)"><g class="wv-flow"><path d="M-20,8.5 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3"/><path d="M-20,15.5 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3 c 5,0,5,-3,10,-3 s 5,3,10,3"/></g></g></svg>';

  /* 和紙櫻花圓框插畫（淺色和紙／深色藍墨皆由 CSS class 調色，零外部圖檔相依） */
  var SAKURA_SVG =
    '<svg class="fx-sakura-svg" viewBox="0 0 128 128" aria-hidden="true">' +
      '<circle class="sk-bg" cx="64" cy="64" r="62"/>' +
      '<circle class="sk-halo" cx="68" cy="60" r="34"/>' +
      /* 枝幹與小枝 */
      '<path class="sk-branch" d="M12 92 C34 86, 50 74, 72 58 C88 46, 102 38, 118 34"/>' +
      '<path class="sk-twig" d="M46 77 C43 63, 45 50, 52 40"/>' +
      '<path class="sk-twig" d="M78 54 C90 56, 100 62, 108 70"/>' +
      /* 兩片嫩葉 */
      '<path class="sk-leaf" d="M36 82 C26 74, 24 64, 34 62 C41 61, 44 71, 36 82 Z"/>' +
      '<path class="sk-leaf" d="M96 42 C104 33, 113 33, 113 41 C113 48, 103 49, 96 42 Z"/>' +
      /* 主櫻花（五瓣帶櫻花缺口） */
      '<g transform="translate(68 60)">' +
        '<path class="sk-petal" d="M0 -3 C-7 -12, -11 -25, -4 -31 C-2 -33, -1 -29, 0 -27 C1 -29, 2 -33, 4 -31 C11 -25, 7 -12, 0 -3 Z"/>' +
        '<path class="sk-petal-hi" transform="rotate(72)" d="M0 -3 C-7 -12, -11 -25, -4 -31 C-2 -33, -1 -29, 0 -27 C1 -29, 2 -33, 4 -31 C11 -25, 7 -12, 0 -3 Z"/>' +
        '<path class="sk-petal" transform="rotate(144)" d="M0 -3 C-7 -12, -11 -25, -4 -31 C-2 -33, -1 -29, 0 -27 C1 -29, 2 -33, 4 -31 C11 -25, 7 -12, 0 -3 Z"/>' +
        '<path class="sk-petal-hi" transform="rotate(216)" d="M0 -3 C-7 -12, -11 -25, -4 -31 C-2 -33, -1 -29, 0 -27 C1 -29, 2 -33, 4 -31 C11 -25, 7 -12, 0 -3 Z"/>' +
        '<path class="sk-petal" transform="rotate(288)" d="M0 -3 C-7 -12, -11 -25, -4 -31 C-2 -33, -1 -29, 0 -27 C1 -29, 2 -33, 4 -31 C11 -25, 7 -12, 0 -3 Z"/>' +
        /* 花蕊 */
        '<line class="sk-stamen" x1="0" y1="0" x2="0" y2="-11"/>' +
        '<line class="sk-stamen" x1="0" y1="0" x2="10" y2="-4"/>' +
        '<line class="sk-stamen" x1="0" y1="0" x2="6" y2="9"/>' +
        '<line class="sk-stamen" x1="0" y1="0" x2="-7" y2="8"/>' +
        '<line class="sk-stamen" x1="0" y1="0" x2="-10" y2="-3"/>' +
        '<circle class="sk-pollen" cx="0" cy="-12" r="1.7"/>' +
        '<circle class="sk-pollen" cx="11" cy="-4.5" r="1.7"/>' +
        '<circle class="sk-pollen" cx="6.5" cy="10" r="1.7"/>' +
        '<circle class="sk-pollen" cx="-7.5" cy="9" r="1.7"/>' +
        '<circle class="sk-pollen" cx="-11" cy="-3.5" r="1.7"/>' +
        '<circle class="sk-core" cx="0" cy="0" r="3.4"/>' +
      '</g>' +
      /* 左上小櫻花 */
      '<g transform="translate(46 42) scale(0.54) rotate(-18)">' +
        '<path class="sk-petal-sm" d="M0 -3 C-7 -12, -11 -25, -4 -31 C-2 -33, -1 -29, 0 -27 C1 -29, 2 -33, 4 -31 C11 -25, 7 -12, 0 -3 Z"/>' +
        '<path class="sk-petal-sm" transform="rotate(72)" d="M0 -3 C-7 -12, -11 -25, -4 -31 C-2 -33, -1 -29, 0 -27 C1 -29, 2 -33, 4 -31 C11 -25, 7 -12, 0 -3 Z"/>' +
        '<path class="sk-petal-sm" transform="rotate(144)" d="M0 -3 C-7 -12, -11 -25, -4 -31 C-2 -33, -1 -29, 0 -27 C1 -29, 2 -33, 4 -31 C11 -25, 7 -12, 0 -3 Z"/>' +
        '<path class="sk-petal-sm" transform="rotate(216)" d="M0 -3 C-7 -12, -11 -25, -4 -31 C-2 -33, -1 -29, 0 -27 C1 -29, 2 -33, 4 -31 C11 -25, 7 -12, 0 -3 Z"/>' +
        '<path class="sk-petal-sm" transform="rotate(288)" d="M0 -3 C-7 -12, -11 -25, -4 -31 C-2 -33, -1 -29, 0 -27 C1 -29, 2 -33, 4 -31 C11 -25, 7 -12, 0 -3 Z"/>' +
        '<circle class="sk-core" cx="0" cy="0" r="3.6"/>' +
      '</g>' +
      /* 右下花苞 */
      '<g transform="translate(103 70) rotate(26)">' +
        '<path class="sk-petal-hi" d="M0 0 C-5 -4, -6 -11, 0 -14 C6 -11, 5 -4, 0 0 Z"/>' +
      '</g>' +
      /* 飄落小花瓣 */
      '<path class="sk-drift" d="M29 31 C25 27, 25 22, 30 22 C33 22, 34 27, 29 31 Z" transform="rotate(-24 29 26)"/>' +
      '<path class="sk-drift" d="M90 96 C86 93, 86 88, 91 88 C94 88, 95 93, 90 96 Z" transform="rotate(32 90 92)"/>' +
    '</svg>';

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(cls, label, txt) { var b = el("button", cls, txt); b.type = "button"; if (label) b.setAttribute("aria-label", label); return b; }
  function nameOf(node) {
    var row = node.closest(".row"), base = "", lab = node.querySelector(".tm-l");
    var st = node.closest(".step"), s = row && row.querySelector(":scope > .item > span");
    if (st) {
      base = (s || {}).textContent || "";
      base = base.replace(/（.*$/, "") + "・" + ((st.querySelector(".st") || {}).textContent || "").replace(/（.*$/, "");
    } else {
      base = s ? s.textContent.replace(/[（(：].*$/, "") : "";
      /* r3 定案：全程省略「・全程」後綴 */
      if (node.dataset.seq === "1") return base.trim();
      var lt = lab ? lab.textContent : "";
      if (lt.length >= 3 && lt !== "全程") base = lt;
      else if (lt && lt !== "全程") base += "・" + lt;
    }
    return base.trim();
  }
  function tmOf(key) { return document.querySelector('.tm[data-key="' + CSS.escape(key) + '"]'); }
  function press(key, cls) { var t = tmOf(key), b = t && t.querySelector(cls); if (b) b.click(); }

  /* 跳到項目 */
  function jump(node) {
    if (!node || !node.isConnected) return;
    var row = node.closest(".row");
    if (window.EYRoutine && EYRoutine.goTo) EYRoutine.goTo(node);
    var n = 0, iv = setInterval(function () {
      n++;
      if ((row && row.classList.contains("bell")) || n > 20) {
        clearInterval(iv);
        if (row) {
          row.classList.remove("bell"); row.classList.add("d3-jump");
          setTimeout(function () { row.classList.remove("d3-jump"); }, 1600);
        }
      }
    }, 25);
  }

  /* ---------- dock 內容（恢復 r3 核准版） ---------- */
  function build() {
    box = el("div", "d3-box");
    dockIn.appendChild(box);
  }
  function active() {
    return EYTimer.snapshot().filter(function (s) { return s.el && !(s.status === "done" && ackedLocal[s.key]); });
  }
  function noteOrder(snap) {
    var live = {};
    snap.forEach(function (s) {
      live[s.key] = 1;
      if (!order.some(function (o) { return o.key === s.key; })) order.push({ key: s.key, n: ++seq });
    });
    order = order.filter(function (o) { return live[o.key]; });
  }
  function rank(k) { for (var i = 0; i < order.length; i++) if (order[i].key === k) return order[i].n; return 0; }
  function bump(k) { order = order.filter(function (o) { return o.key !== k; }); order.push({ key: k, n: ++seq }); sel = k; }

  function render() {
    if (!box || !box.isConnected) build();
    var snap = active();
    noteOrder(snap);
    if (!snap.length) {
      if (box.childNodes.length) box.textContent = "";
      dock.removeAttribute("data-status"); dock.removeAttribute("data-seq");
      sig = ""; focusOpen = false;
      renderFocus(null, [], false, "", 0);
      setH();
      return;
    }
    var sorted = snap.slice().sort(function (a, b) { return rank(b.key) - rank(a.key); });
    var cur = sorted.filter(function (s) { return s.key === sel; })[0] || sorted[0];
    sel = cur.key;
    var t = cur.el, seqOn = t.dataset.seq === "1" && !!t.querySelector(".tm-steps i");
    var nm = nameOf(t), others = snap.length - 1;
    dock.dataset.status = cur.status;
    dock.dataset.seq = seqOn ? "1" : "0";

    var ns = [cur.key, cur.status, seqOn, others, nm, others ? snap.map(function (s) { return s.key; }).join(",") : ""].join("|");
    if (ns !== sig) {
      sig = ns; box.textContent = "";
      var prog = el("div", "d3-prog"); prog.setAttribute("aria-hidden", "true"); prog.appendChild(el("i")); box.appendChild(prog);
      var row = el("div", "d3-row"); box.appendChild(row);
      var nb = btn("d3-name"); nb.appendChild(el("span", "d3-nm", nm)); nb.setAttribute("aria-label", nm + "，點一下跳到這一項");
      nb.dataset.act = "jump"; row.appendChild(nb);
      if (cur.status === "done") {
        var d = el("span", "d3-done"); d.appendChild(el("b", "", "時間到")); d.appendChild(el("small", "", "點一下重設")); d.dataset.act = "reset"; row.appendChild(d);
        var rb = btn("d3-reset", "重設計時"); rb.dataset.act = "reset"; row.appendChild(rb);
      } else {
        var tm = el("span", "d3-time"); tm.setAttribute("role", "timer"); row.appendChild(tm);
        var fb = btn("d3-focus-btn", "進入專注模式"); fb.innerHTML = FOCUS_ICO + "<span>專注</span>"; fb.dataset.act = "focus"; row.appendChild(fb);
        var pp = btn("d3-pp"); pp.dataset.act = "pp"; row.appendChild(pp);
      }
      if (others > 0) { var mb = btn("d3-more", "還有 " + others + " 個計時，點一下切換", "＋" + others); mb.dataset.act = "more"; row.appendChild(mb); }
      if (seqOn && cur.status !== "done") {
        var sl = btn("d3-segline"); sl.dataset.act = "jump"; sl.appendChild(el("span", "d3-seg")); var bd = el("span", "d3-beads"); bd.setAttribute("aria-hidden", "true"); sl.appendChild(bd); box.appendChild(sl);
      }
      if (cur.status === "paused") {
        var ctl = el("div", "d3-ctl");
        if (!seqOn) { var m = btn("m", "減少時間", "−"); m.dataset.act = "minus"; ctl.appendChild(m); }
        var r = btn("r", "重設計時"); r.dataset.act = "reset"; ctl.appendChild(r);
        if (!seqOn) { var p = btn("p", "增加時間", "＋"); p.dataset.act = "plus"; ctl.appendChild(p); }
        box.appendChild(ctl);
      }
    }
    var pr = box.querySelector(".d3-prog"); if (pr) pr.style.setProperty("--p", cur.status === "done" ? 100 : cur.pct.toFixed(1));
    var tt = box.querySelector(".d3-time"); if (tt) tt.textContent = EYTimer.fmt(cur.remain);
    var ppb = box.querySelector(".d3-pp");
    if (ppb) {
      var paused = cur.status === "paused";
      ppb.dataset.a = paused ? "resume" : "pause";
      ppb.textContent = paused ? "繼續" : "暫停";
      ppb.setAttribute("aria-label", paused ? "繼續" : "暫停");
    }
    if (seqOn) {
      var sg = box.querySelector(".d3-segline .d3-seg"), src = t.querySelector(".tm-seg");
      if (sg && src && sg.textContent !== src.textContent) sg.textContent = src.textContent;
      var beads = box.querySelector(".d3-beads"), steps = t.querySelector(".tm-steps");
      if (beads && steps) {
        var a = steps.children, b = beads.children;
        if (a.length !== b.length) { beads.textContent = ""; for (var i = 0; i < a.length; i++) beads.appendChild(el("i")); b = beads.children; }
        for (var j = 0; j < a.length; j++) {
          if (b[j].className !== a[j].className) b[j].className = a[j].className;
          var fg = a[j].style.flexGrow; if (b[j].style.flexGrow !== fg) b[j].style.flexGrow = fg;
          var sp = a[j].style.getPropertyValue("--sp"); if (b[j].style.getPropertyValue("--sp") !== sp) b[j].style.setProperty("--sp", sp);
        }
      }
      var slb = box.querySelector(".d3-segline"); if (slb) slb.setAttribute("aria-label", nm + "，" + (sg ? sg.textContent : "") + "，點一下跳到這一項");
    }
    renderFocus(cur, snap, seqOn, nm, others);
    setH();
  }

  function setH() {
    var h = dock.hidden ? 0 : dockIn.offsetHeight;
    document.body.style.setProperty("--d3-h", (h + 10) + "px");
  }
  if (window.ResizeObserver) new ResizeObserver(setH).observe(dockIn);
  window.addEventListener("resize", setH);
  window.addEventListener("orientationchange", setH);

  /* ---------- dock 事件 ---------- */
  dockIn.addEventListener("click", function (e) {
    var a = e.target.closest("[data-act]"), snap = active(), s = snap.filter(function (x) { return x.key === sel; })[0];
    if (!s) return;
    if (!a) { if (s.status === "done" && e.target.closest(".d3-box")) doReset(s); return; }
    var act = a.dataset.act;
    if (act === "focus") { focusOpen = true; focusSig = ""; }
    else if (act === "jump") { if (s.status === "done") doReset(s); else jump(s.el); }
    else if (act === "pp") press(s.key, ".tm-pause");
    else if (act === "minus") press(s.key, ".tm-minus");
    else if (act === "plus") press(s.key, ".tm-plus");
    else if (act === "reset") doReset(s);
    else if (act === "more") {
      var sorted = snap.slice().sort(function (x, y) { return rank(y.key) - rank(x.key); });
      var i = sorted.indexOf(s); sel = sorted[(i + 1) % sorted.length].key; sig = "";
    }
    setTimeout(render, 0);
  });

  function doReset(s) {
    ackedLocal[s.key] = 1;
    if (EYTimer.ack) EYTimer.ack(s.key);
    press(s.key, ".tm-reset");
    if (sel === s.key) sel = null;
    focusOpen = false;
    setTimeout(function () { document.dispatchEvent(new CustomEvent("eytimer:tick")); }, 0);
  }

  /* 清單裡按 ▶：只記住最近開始，不自動開專注模式（r3 定案） */
  document.addEventListener("click", function (e) {
    var go = e.target.closest && e.target.closest(".tm .tm-go"); if (!go) return;
    var t = go.closest(".tm");
    if (t && t.dataset.key) { bump(t.dataset.key); delete ackedLocal[t.dataset.key]; focusOpen = true; focusSig = ""; } /* r34：按 ▶ 直接進入專注模式 */
    setTimeout(render, 0);
  }, true);

  /* 清單裡進行中的 36px 圓點記號：點一下 → 跳到這一項 */
  function markList() {
    document.querySelectorAll(".tm").forEach(function (t) {
      var on = t.dataset.status && t.dataset.status !== "idle";
      if (on) {
        if (t.getAttribute("role") !== "button") { t.setAttribute("role", "button"); t.tabIndex = 0; }
        var lab = nameOf(t) + "，" + (t.dataset.status === "done" ? "時間到" : t.dataset.status === "paused" ? "已暫停" : "計時中") + "，點一下跳到這一項";
        if (t.getAttribute("aria-label") !== lab) t.setAttribute("aria-label", lab);
      } else if (t.hasAttribute("role")) {
        t.removeAttribute("role"); t.removeAttribute("tabindex"); t.removeAttribute("aria-label");
      }
    });
  }
  var fromIdle = false;
  document.addEventListener("click", function (e) {
    var t0 = e.target.closest && e.target.closest(".tm");
    fromIdle = !t0 || t0.dataset.status === "idle" || !!e.target.closest("button");
  }, true);
  document.addEventListener("click", function (e) {
    if (!e.isTrusted || fromIdle || (e.target.closest && e.target.closest("#dock"))) return;
    var t = e.target.closest && e.target.closest('.tm[role="button"]'); if (!t || t.dataset.status === "idle") return;
    jump(t);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && focusOpen) { focusOpen = false; render(); return; }
    if (e.key !== "Enter" && e.key !== " ") return;
    var t = e.target.closest && e.target.closest('.tm[role="button"]'); if (!t) return;
    e.preventDefault(); jump(t);
  });

  var toasts = document.getElementById("toasts");
  toasts && toasts.addEventListener("click", function () {
    setTimeout(function () { EYTimer.snapshot().forEach(function (s) { if (s.status === "done") ackedLocal[s.key] = 1; }); render(); }, 0);
  });
  document.addEventListener("eytimer:tick", function () {
    EYTimer.snapshot();
    Object.keys(ackedLocal).forEach(function (k) { if (!reg[k] || reg[k].status !== "done") delete ackedLocal[k]; });
    render(); markList();
  });
  document.querySelector(".tabs") && document.querySelector(".tabs").addEventListener("click", function () { setTimeout(render, 0); });
  var cl = document.getElementById("checklist");
  if (cl && window.MutationObserver) new MutationObserver(function () { render(); markList(); }).observe(cl, { childList: true });

  /* ---------- 專注模式（r3 定案：櫻花圓框＋共用海浪聲＋底部單一收起鈕） ---------- */
  var CUES = [
    [/掌敷/, "閉眼，雙手輕蓋眼睛，什麼都不用看"],
    [/冷敷/, "冷敷眼睛，放鬆，不要用力眨"],
    [/熱敷/, "熱敷眼睛，感受溫暖，慢慢呼吸"],
    [/望遠|遠眺|看遠/, "望向最遠的地方，讓眼睛自己放鬆"],
    [/轉睛|眼球|繞圈|∞/, "慢慢轉動眼球，頭不要跟著動"],
    [/轉頭/, "慢慢左右轉頭，肩膀不要跟著動"],
    [/轉肩|肩膀/, "肩膀往後畫大圓，越慢越好"],
    [/開胸/, "雙手往後打開，胸口朝前，深呼吸"],
    [/伸展|拉長|側彎/, "拉長身體，停在舒服的位置呼吸"],
    [/洗眼|洗眼睛/, "輕輕洗眼睛，不要揉"],
    [/太陽|紅光|陽光/, "輕輕看向光，不舒服就閉眼休息"],
    [/躺/, "躺下來，全身放鬆，慢慢呼吸"],
    [/呼吸|禪定|冥想|靜坐/, "跟著呼吸，什麼都不用想"]
  ];
  function cueText(name) {
    for (var i = 0; i < CUES.length; i++) if (CUES[i][0].test(name)) return CUES[i][1];
    return "專注在這個動作，慢慢呼吸";
  }

  function adjustFocus(cur, dir) {
    if (!cur) return;
    var st = reg[cur.key];
    if (st && st.seq) {
      var idx = Math.min(st.fired || 0, st.seq.length - 1);
      if (!st._seqCloned) { st.seq = st.seq.map(function (x) { return x.slice(); }); st._seqCloned = true; }
      var orig = st.seq[idx][0];
      var next = Math.max(10, Math.min(orig + 600, orig + dir * 30));
      st.seq[idx][0] = next;
      document.dispatchEvent(new CustomEvent("eytimer:tick"));
    } else {
      press(cur.key, dir > 0 ? ".tm-plus" : ".tm-minus");
    }
  }

  function syncFocusWave() {
    if (!focusEl || !window.ZenOcean) return;
    var on = window.ZenOcean.isOn();
    var vol = window.ZenOcean.getVolume();
    var wb = focusEl.querySelector(".fx-wave .wave-btn");
    var volBox = focusEl.querySelector(".fx-wave .vol");
    var rng = focusEl.querySelector(".fx-wave input[type=range]");
    var note = focusEl.querySelector(".fx-wave-note");
    if (wb) {
      wb.setAttribute("aria-pressed", on ? "true" : "false");
      var fw = focusEl.querySelector(".fx-wave"); if (fw) fw.dataset.waveOn = on ? "1" : "0";
      wb.setAttribute("aria-label", "海浪聲：" + (on ? "開" : "關"));
      var st = wb.querySelector(".st"); if (st) st.textContent = on ? "開" : "關";
    }
    if (volBox) volBox.hidden = !on;
    if (note) note.hidden = on;
    if (rng && document.activeElement !== rng) rng.value = String(vol);
  }

  function buildFocus() {
    focusEl = el("div", "d3-focus"); focusEl.hidden = true;
    focusEl.setAttribute("role", "dialog"); focusEl.setAttribute("aria-modal", "true"); focusEl.setAttribute("aria-label", "專注模式");
    focusEl.innerHTML =
      '<div class="fx">' +
        '<header class="fx-top">' +
          '<span class="fx-handle" aria-hidden="true"></span>' +
          '<div class="fx-topinfo">' +
            '<span class="fx-parent"></span>' +
            '<span class="fx-beads" aria-hidden="true"></span>' +
            '<span class="fx-count"></span>' +
          '</div>' +
        '</header>' +
        '<section class="fx-main">' +
          '<div class="fx-sakura">' +
            '<svg class="fx-sakura-ring" viewBox="0 0 158 158" aria-hidden="true">' +
              '<circle class="ring" cx="79" cy="79" r="76"/>' +
              '<circle class="prog" cx="79" cy="79" r="76" stroke-dasharray="477.5" stroke-dashoffset="477.5"/>' +
            '</svg>' +
            '<div class="fx-sakura-medallion">' + SAKURA_SVG + '</div>' +
          '</div>' +
          '<h1 class="fx-title"></h1>' +
          '<p class="fx-how"></p>' +
          '<div class="fx-time" role="timer"></div>' +
          '<p class="fx-left"></p>' +
          '<p class="fx-next"></p>' +
        '</section>' +
        '<footer class="fx-foot">' +
          '<div class="fx-adj" hidden>' +
            '<button type="button" data-fact="minus" aria-label="減少 30 秒">−</button>' +
            '<button type="button" class="r" data-fact="reset" aria-label="重設計時"></button>' +
            '<button type="button" data-fact="plus" aria-label="增加 30 秒">＋</button>' +
          '</div>' +
          '<div class="fx-btns">' +
            '<button type="button" class="fx-primary" data-fact="pp">❚❚ 暫停</button>' +
            '<button type="button" class="fx-sub" data-fact="close">收起</button>' +
            '<button type="button" class="fx-sub" data-fact="end">結束</button>' +
          '</div>' +
          '<div class="fx-wave">' +
            '<div class="fx-wave-row">' +
              '<button type="button" class="wave-btn" data-fact="wave" aria-pressed="false" aria-label="海浪聲：關">' + WAVE_ICO + '<span>海浪</span><span class="st">關</span></button>' +
              '<div class="vol" hidden><span>小聲</span><input type="range" min="0" max="100" value="40" aria-label="海浪聲音量"><span>大聲</span></div>' +
            '</div>' + WAVE_LINE +
            '<p class="fx-wave-note">預設背景音：首次點擊頁面即自動播放，可隨時調整音量或關閉。</p>' +
          '</div>' +
        '</footer>' +
      '</div>';

    focusEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-fact]"); if (!b) return;
      var act = b.dataset.fact;
      if (act === "wave") {
        if (window.ZenOcean) window.ZenOcean.toggle();
        syncFocusWave();
        return;
      }
      var snap = active(), s = snap.filter(function (x) { return x.key === sel; })[0];
      if (!s) { focusOpen = false; render(); return; }
      if (act === "close") { focusOpen = false; }
      else if (act === "pp") press(s.key, ".tm-pause");
      else if (act === "minus") adjustFocus(s, -1);
      else if (act === "plus") adjustFocus(s, 1);
      else if (act === "reset" || act === "end") doReset(s);
      setTimeout(render, 0);
    });

    var rng = focusEl.querySelector(".fx-wave input[type=range]");
    rng && rng.addEventListener("input", function () {
      if (window.ZenOcean) window.ZenOcean.setVolume(parseInt(rng.value, 10));
    });

    if (window.ZenOcean && window.ZenOcean.subscribe) {
      window.ZenOcean.subscribe(syncFocusWave);
    }
    document.body.appendChild(focusEl);
    syncFocusWave();
  }

  function renderFocus(cur, snap, seqOn, nm, others) {
    if (!focusOpen || !cur) {
      if (focusEl && !focusEl.hidden) { focusEl.hidden = true; document.body.classList.remove("d3-focus-on"); }
      return;
    }
    if (!focusEl) buildFocus();
    var st = reg[cur.key], done = cur.status === "done", paused = cur.status === "paused";
    var act = nm, parent = nm, count = "", next = "", frac = (done ? 100 : cur.pct) / 100;
    var timeTxt = EYTimer.fmt(cur.remain), leftTxt = "";
    var beadsEl = focusEl.querySelector(".fx-beads");

    if (seqOn && st && st.seq) {
      var i = Math.min(st.fired || 0, st.seq.length - 1);
      var seg = st.seq[i], before = 0;
      for (var k = 0; k < i; k++) before += st.seq[k][0] * 1000;
      var elMs = st.base + (st.status === "running" ? Date.now() - st.at : 0);
      var segMs = seg[0] * 1000;
      var segRem = Math.max(0, (before + segMs - elMs) / 1000);
      act = seg[1] || nm;
      count = (i + 1) + " / " + st.seq.length;
      next = i + 1 < st.seq.length ? "下一個：" + st.seq[i + 1][1] : "最後一個動作";
      frac = Math.min(1, Math.max(0, (elMs - before) / segMs));
      timeTxt = EYTimer.fmt(segRem);
      leftTxt = paused ? ("已暫停・全套剩餘 " + EYTimer.fmt(cur.remain)) : ("全套剩餘 " + EYTimer.fmt(cur.remain));
      beadsEl.hidden = done;
      if (!done && beadsEl.children.length !== st.seq.length) {
        beadsEl.textContent = "";
        for (var m = 0; m < st.seq.length; m++) beadsEl.appendChild(el("i"));
      }
      if (!done) {
        for (var n = 0; n < st.seq.length; n++) {
          beadsEl.children[n].className = n < i ? "on" : n === i ? "cur" : "";
        }
      }
    } else {
      beadsEl.hidden = true;
      beadsEl.textContent = "";
      leftTxt = paused ? "已暫停" : "";
    }

    if (done) {
      act = "時間到";
      next = "";
      frac = 1;
      leftTxt = "";
    }

    focusEl.dataset.status = cur.status;
    var ns = [cur.key, cur.status, act, count, seqOn].join("|");
    if (ns !== focusSig) {
      focusSig = ns;
      focusEl.querySelector(".fx-parent").textContent = parent;
      focusEl.querySelector(".fx-count").textContent = done ? "" : count;
      focusEl.querySelector(".fx-title").textContent = act;
      focusEl.querySelector(".fx-how").textContent = done ? "眼睛和肩膀都鬆一點了嗎？" : cueText(act + " " + parent);
      var timeNode = focusEl.querySelector(".fx-time");
      timeNode.hidden = done;
      var nextNode = focusEl.querySelector(".fx-next");
      nextNode.textContent = next;
      nextNode.hidden = !next;
      var adj = focusEl.querySelector(".fx-adj");
      adj.hidden = !paused;
      var go = focusEl.querySelector(".fx-primary");
      go.textContent = done ? "✓ 完成" : paused ? "▶ 繼續" : "❚❚ 暫停";
      go.dataset.fact = done ? "reset" : "pp";
      go.classList.toggle("outline", paused);
      var endBtn = focusEl.querySelector('[data-fact="end"]');
      if (endBtn) endBtn.hidden = done;
    }

    var timeEl = focusEl.querySelector(".fx-time");
    if (!done && timeEl) timeEl.textContent = timeTxt;
    var leftEl = focusEl.querySelector(".fx-left");
    if (leftEl) { leftEl.textContent = leftTxt; leftEl.hidden = !leftTxt; }
    var ringProg = focusEl.querySelector(".fx-sakura-ring .prog");
    if (ringProg) ringProg.style.strokeDashoffset = (477.5 * (1 - frac)).toFixed(1);

    syncFocusWave();
    if (focusEl.hidden) { focusEl.hidden = false; document.body.classList.add("d3-focus-on"); }
  }

  /* 等 ZenOcean 載入後也能補掛訂閱 */
  window.addEventListener("zen:ocean-ready", function () {
    if (window.ZenOcean && window.ZenOcean.subscribe) window.ZenOcean.subscribe(syncFocusWave);
    syncFocusWave();
  });

  build(); render(); markList();
})();
