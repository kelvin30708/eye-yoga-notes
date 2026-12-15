/* routine-r5.js — 今日打卡的「區段收合＋進行中吊靠列＋引磬提示」層。放在 app.js、timers.js 之後。
   不改 app.js：app.js 每次重畫 #checklist，這裡用 MutationObserver 重新套用一次（或在 renderChecklist() 最後呼叫 window.EYRoutine.enhance()）。
   事件：timers.js 派發 "eytimer:bell"（響鈴）與 "eytimer:tick"（每次計時更新）。 */
(function () {
  "use strict";
  var box = document.getElementById("checklist"); if (!box) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  var STEP_LIST = true;           // 「A → B → C」顯示成編號清單（每一步原文不動，只是箭頭換成編號）。要保持原樣就設 false。
  var SS = "eyeyoga.r5.open.";
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function motionOK() { return !(RM && RM.matches); }

  // ---------- 時段 ----------
  function tod(d) { var h = d.getHours(); return h < 12 ? "morning" : h < 18 ? "noon" : "night"; }   // 12:00 前／12:00–18:00／18:00 後
  function isToday() { var l = $("day-label"); return !!l && /今天/.test(l.textContent); }
  function dateKey() { var l = $("day-label"); return l ? l.textContent.replace(/\s+/g, "") : "x"; }
  function loadOpen() { try { return JSON.parse(sessionStorage.getItem(SS + dateKey()) || "{}"); } catch (e) { return {}; } }
  function saveOpen(o) { try { sessionStorage.setItem(SS + dateKey(), JSON.stringify(o)); } catch (e) {} }

  // ---------- 文字：時長不斷行 ----------
  var NW = /(（[^（）]{1,16}）|\d+(?:[–-]\d+)?\s?(?:分鐘|秒|次|圈|cc))/g, NWT = new RegExp(NW.source);   // 測試用的 regex 不能帶 g（會有 lastIndex 狀態）
  function nowrap(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) if (NWT.test(n.nodeValue)) nodes.push(n);
    nodes.forEach(function (t) {
      var parts = t.nodeValue.split(NW), f = document.createDocumentFragment();
      parts.forEach(function (p, i) { if (!p) return; if (i % 2) f.appendChild(el("span", "nw", p)); else f.appendChild(document.createTextNode(p)); });
      t.parentNode.replaceChild(f, t);
    });
  }

  // ---------- 摺疊：步驟 ▾ ----------
  function fold(node, label) {
    var d = el("details", "fold"), s = el("summary", "", label), inn = el("div", "fold-in");
    node.parentNode.insertBefore(d, node); d.appendChild(s); d.appendChild(inn); inn.appendChild(node);
    return inn;
  }
  function foldSteps(card) {
    card.querySelectorAll(".rbody > .note:not(.hint)").forEach(function (n) {
      if (!/^步驟：/.test(n.textContent)) return;
      var txt = n.textContent.replace(/^步驟：/, ""), inn = fold(n, "步驟");
      if (STEP_LIST) {
        var ol = el("ol", "stp"); txt.split(/\s*→\s*/).forEach(function (s) { ol.appendChild(el("li", "", s)); });
        inn.textContent = ""; inn.appendChild(ol);
      }
    });
    card.querySelectorAll(".rbody > .rsteps").forEach(function (r) { fold(r, "步驟"); });
  }

  // ---------- 進度 ----------
  function leaves(scope) {
    return Array.prototype.filter.call(scope.querySelectorAll("input[type=checkbox][data-id]"), function (i) {
      if (i.dataset.opt) return false;
      var row = i.closest(".row"); return !(row && row.querySelector(":scope > .kids"));
    });
  }
  function stat(scope) { var a = leaves(scope), d = a.filter(function (i) { return i.checked; }).length; return { d: d, t: a.length }; }
  function update(card) {
    var s = stat(card), p = s.t ? Math.round(s.d / s.t * 100) : 0;
    card.dataset.done = s.t && s.d === s.t ? "1" : "0";
    card.querySelector(".gh-pg .ring").style.setProperty("--p", p);
    card.querySelector(".gh-pg .cnt").textContent = s.d + "/" + s.t;
    card.querySelectorAll(".sub[data-titled]").forEach(function (sub) {
      var x = stat(sub); sub.dataset.done = x.t && x.d === x.t ? "1" : "0"; sub.querySelector(".sh-c .c").textContent = x.d + "/" + x.t;
    });
  }

  // ---------- 開合 ----------
  function setOpen(card, on) {
    card.dataset.open = on ? "1" : "0";
    var b = card.querySelector(".gh"); b.setAttribute("aria-expanded", on ? "true" : "false");
    syncAll();
  }
  function setSub(sub, on) { sub.dataset.open = on ? "1" : "0"; sub.querySelector(".sh").setAttribute("aria-expanded", on ? "true" : "false"); }
  function syncAll() {
    var b = $("expand-all"); if (!b) return;
    var cards = box.querySelectorAll(".card.group[data-g]:not(.legacy)"), allOpen = Array.prototype.every.call(cards, function (c) { return c.dataset.open === "1"; });
    b.setAttribute("aria-pressed", allOpen ? "true" : "false"); b.textContent = allOpen ? "全部收合" : "全部展開";
  }

  // ---------- 建立 ----------
  function build(card) {
    var g = card.dataset.g, h2 = card.querySelector(":scope > h2"), gloss = card.querySelector(":scope > .gloss");
    var btn = el("button", "gh"); btn.type = "button"; btn.id = "gh-" + g; btn.setAttribute("aria-controls", "gb-" + g);
    var mi = el("span", "gh-mi"); mi.setAttribute("aria-hidden", "true");
    var tx = el("span", "gh-tx"), t = el("span", "gh-t", h2.textContent), gg = el("span", "gh-g", gloss ? gloss.textContent : "");
    tx.appendChild(t); tx.appendChild(gg);
    var pg = el("span", "gh-pg"), ring = el("span", "ring"), cnt = el("span", "cnt"); ring.setAttribute("aria-hidden", "true"); pg.appendChild(ring); pg.appendChild(cnt);
    var chev = el("span", "chev"); chev.setAttribute("aria-hidden", "true");
    [mi, tx, pg, chev].forEach(function (e) { btn.appendChild(e); });
    h2.textContent = ""; h2.appendChild(btn); if (gloss) gloss.remove();
    var body = el("div", "gbody"), inn = el("div", "gbody-in"); body.id = "gb-" + g; body.appendChild(inn);
    var kids = Array.prototype.slice.call(card.children).filter(function (c) { return c !== h2; });
    var sub = null;
    kids.forEach(function (c) {
      if (c.tagName === "H3") {
        sub = el("div", "sub"); sub.dataset.titled = "1";
        var h = el("h3"), sb = el("button", "sh"); sb.type = "button";
        var dot = el("span", "dot"); dot.setAttribute("aria-hidden", "true");
        var sc = el("span", "sh-c"), cc = el("span", "c"); sc.appendChild(cc); var ch = el("span", "chev"); ch.setAttribute("aria-hidden", "true");
        sb.appendChild(dot); sb.appendChild(el("span", "sh-t", c.textContent)); sb.appendChild(sc); sb.appendChild(ch); h.appendChild(sb);
        var sbody = el("div", "sub-body"), sin = el("div", "sub-in"); sbody.appendChild(sin);
        sub.appendChild(h); sub.appendChild(sbody); sub._in = sin; inn.appendChild(sub); c.remove();
      } else if (c.classList.contains("row")) {
        if (!sub) { sub = el("div", "sub nosub"); var sb2 = el("div", "sub-body"), si2 = el("div", "sub-in"); sb2.appendChild(si2); sub.appendChild(sb2); sub._in = si2; inn.appendChild(sub); }
        sub._in.appendChild(c);
      } else { inn.appendChild(c); }     // 午安的「建議在吃飯前…」
    });
    card.appendChild(body);
    card.querySelectorAll(".tms").forEach(function (t) {                    // 一列有兩個以上計時器時，沒標籤的那個補上中性的「計時」，膠囊左邊才不會空著
      var tms = t.querySelectorAll(":scope > .tm"); if (tms.length < 2) return;
      Array.prototype.forEach.call(tms, function (m) { if (!m.querySelector(".tm-l")) m.insertBefore(el("span", "tm-l", "計時"), m.firstChild); });
    });
    foldSteps(card);
    nowrap(card);
  }

  var mo;
  function enhance() {
    if (mo) mo.disconnect();
    var cards = box.querySelectorAll(".card.group[data-g]:not(.legacy):not([data-r5])");
    Array.prototype.forEach.call(cards, function (c) { c.dataset.r5 = "1"; build(c); });
    var all = box.querySelectorAll(".card.group[data-g]:not(.legacy)"), st = loadOpen(), target;
    if (isToday()) target = tod(new Date());
    else { target = "morning"; for (var i = 0; i < all.length; i++) { if (!(all[i].dataset.done === "1")) { target = all[i].dataset.g; break; } } }
    Array.prototype.forEach.call(all, function (c) {
      update(c);
      var g = c.dataset.g; setOpen(c, g in st ? !!st[g] : g === target);
      c.querySelectorAll(".sub[data-titled]").forEach(function (s) { setSub(s, s.dataset.done !== "1"); });   // 做完的小節預設收起來
    });
    syncAll(); placeDock();
    if (mo) mo.observe(box, { childList: true });
  }

  // ---------- 互動（事件代理） ----------
  box.addEventListener("click", function (e) {
    var gh = e.target.closest(".gh"), sh = e.target.closest(".sh");
    if (gh) { var c = gh.closest(".card"), on = c.dataset.open !== "1", st = loadOpen(); st[c.dataset.g] = on; saveOpen(st); setOpen(c, on); }
    else if (sh) { var s = sh.closest(".sub"); s.dataset.user = "1"; setSub(s, s.dataset.open !== "1"); }
  });
  box.addEventListener("change", function (e) {
    var card = e.target.closest(".card.group[data-g]"); if (!card || !card.querySelector(".gh")) return;
    // 同一頁的其他父子連動已由 app.js 先處理（它的 listener 在目標元素上，比這裡早）
    box.querySelectorAll(".card.group[data-r5]").forEach(update);
    var sub = e.target.closest(".sub[data-titled]");
    if (sub && sub.dataset.done === "1" && !sub.dataset.user) {          // 最後一項打勾：停一下再收，手指不會跟著畫面跳
      setTimeout(function () { if (sub.dataset.done === "1" && !sub.dataset.user) setSub(sub, false); }, 700);
    } else if (sub && sub.dataset.done !== "1") setSub(sub, true);
  });
  $("expand-all") && $("expand-all").addEventListener("click", function () {
    var on = this.getAttribute("aria-pressed") !== "true", st = loadOpen();
    box.querySelectorAll(".card.group[data-g]:not(.legacy)").forEach(function (c) { st[c.dataset.g] = on; setOpen(c, on); });
    saveOpen(st);
  });

  // ---------- 吊靠列 dock ----------
  var dock = $("dock"), dockIn = dock && dock.querySelector(".dock-in"), chips = {}, acked = {};
  function placeDock() {}
  function nameOf(node) {
    var row = node.closest(".row"), base = "", lab = node.querySelector(".tm-l");
    var st = node.closest(".step");
    if (st) base = (row.querySelector(":scope > .item > span") || {}).textContent || "", base = base.replace(/（.*$/, "") + "・" + ((st.querySelector(".st") || {}).textContent || "").replace(/（.*$/, "");
    else { var s = row.querySelector(":scope > .item > span"); base = s ? s.textContent.replace(/[（(：].*$/, "") : ""; var lt = lab ? lab.textContent : ""; if (lt.length >= 3 && lt !== "全程") base = lt; else if (lt && lt !== "全程") base += "・" + lt; }
    return base.trim();
  }
  function curTab() { var t = document.querySelector('.tabs [aria-selected="true"]'); return t ? t.id.replace("tab-", "") : "today"; }
  function renderDock() {
    if (!dock || !window.EYTimer) return;
    var snap = EYTimer.snapshot().filter(function (s) { return s.el && !(s.status === "done" && acked[s.key]); });
    var seen = {};
    snap.forEach(function (s) {
      seen[s.key] = 1;
      var c = chips[s.key];
      if (!c) {
        c = chips[s.key] = el("button", "chip"); c.type = "button"; c.dataset.key = s.key;
        c.appendChild(el("span", "ring")); c.appendChild(el("span", "nm")); c.appendChild(el("span", "tt"));
        dockIn.appendChild(c);
      }
      c.dataset.status = s.status;
      c.querySelector(".ring").style.setProperty("--p", s.pct.toFixed(1));
      var nm = nameOf(s.el); if (s.segName) nm += "・" + s.segName;
      c.querySelector(".nm").textContent = nm;
      c.querySelector(".tt").textContent = s.status === "done" ? "時間到" : EYTimer.fmt(s.remain);
      c.setAttribute("aria-label", nm + "，" + (s.status === "done" ? "時間到" : s.status === "paused" ? "已暫停，剩 " + EYTimer.fmt(s.remain) : "剩 " + EYTimer.fmt(s.remain)) + "，點一下跳到這一項");
    });
    Object.keys(chips).forEach(function (k) { if (!seen[k]) { chips[k].remove(); delete chips[k]; } });
    var n = Object.keys(chips).length, show = n > 0 && curTab() !== "course";
    dock.hidden = !show; document.body.classList.toggle("has-dock", show);
    var run = snap.filter(function (s) { return s.status === "running"; }).length, tb = $("tab-today");
    if (tb) { var dot = tb.querySelector(".tabdot"); if (run && curTab() !== "today") { if (!dot) { dot = el("span", "tabdot"); dot.setAttribute("aria-hidden", "true"); tb.appendChild(dot); } dot.textContent = run; tb.dataset.run = run; } else { if (dot) dot.remove(); delete tb.dataset.run; } }
  }
  document.addEventListener("eytimer:tick", renderDock);
  document.querySelector(".tabs") && document.querySelector(".tabs").addEventListener("click", function () { setTimeout(renderDock, 0); document.body.dataset.tab = curTab(); });
  dockIn && dockIn.addEventListener("click", function (e) {
    var c = e.target.closest(".chip"); if (!c) return;
    var s = EYTimer.snapshot().filter(function (x) { return x.key === c.dataset.key; })[0];
    if (s && s.status === "done") acked[s.key] = 1;
    if (s && s.el) goTo(s.el); renderDock();
  });
  function goTo(node) {
    var go = function () {
      var row = node.closest(".row"), card = row.closest(".card"), sub = row.closest(".sub"), delay = 0;
      if (card.dataset.open !== "1") { setOpen(card, true); delay = 300; }
      if (sub && sub.dataset.open !== "1") { setSub(sub, true); delay = 300; }
      var d = row.closest("details.fold"); if (d && !d.open) d.open = true;
      setTimeout(function () { row.scrollIntoView({ block: "center", behavior: motionOK() ? "smooth" : "auto" }); flash(row, 1600); }, delay);
    };
    if (curTab() !== "today") { $("tab-today").click(); setTimeout(go, 50); } else go();
  }
  function flash(row, ms) { row.classList.remove("bell"); void row.offsetWidth; row.classList.add("bell"); setTimeout(function () { row.classList.remove("bell"); }, ms || 6000); }

  // ---------- 引磬響起的畫面提示 ----------
  var toasts = $("toasts");
  function toast(text, node) {
    if (!toasts) return;
    var card = node && node.closest(".card"), t = el("div", "toast"); t.setAttribute("role", "status");
    var mi = el("span", "t-mi nod"); mi.setAttribute("aria-hidden", "true"); if (card) mi.style.setProperty("--ill", getComputedStyle(card).getPropertyValue("--ill"));
    t.appendChild(mi); t.appendChild(el("span", "t-tx", text));
    while (toasts.children.length >= 3) toasts.firstChild.remove();
    toasts.appendChild(t);
    var gone = false; function bye() { if (gone) return; gone = true; t.classList.add("out"); setTimeout(function () { t.remove(); }, motionOK() ? 250 : 0); }
    t.addEventListener("click", function () { bye(); if (node && node.isConnected) goTo(node); });
    setTimeout(bye, 5000);
  }
  document.addEventListener("eytimer:bell", function (e) {
    var d = e.detail, s = EYTimer.snapshot().filter(function (x) { return x.key === d.key; })[0], node = s && s.el;
    if (!node) { var sel = document.querySelector('.tm[data-key="' + d.key + '"]'); node = sel; }
    if (!node) return;
    var row = node.closest(".row"), card = row.closest(".card");
    if (!d.final) { var ch = chips[d.key]; if (ch) { ch.classList.remove("ring-now"); void ch.offsetWidth; ch.classList.add("ring-now"); } return; }   // 段落鈴：只讓吊靠列的 chip 輕輕一圈，不跳 toast
    flash(row, 6000);
    card.classList.add("nod", "bell-in"); setTimeout(function () { card.classList.remove("nod", "bell-in"); }, 6000);
    toast("⏰ " + nameOf(node) + " 時間到", node);
    var c2 = chips[d.key]; if (c2) { c2.classList.remove("ring-now"); void c2.offsetWidth; c2.classList.add("ring-now"); }
  });

  // ---------- 啟動 ----------
  function tabsH() { var t = document.querySelector(".tabs"); if (t) document.documentElement.style.setProperty("--tabs-h", Math.ceil(t.getBoundingClientRect().height + 10) + "px"); }
  window.addEventListener("resize", tabsH); tabsH();
  document.body.dataset.tab = curTab();
  mo = new MutationObserver(function () { enhance(); renderDock(); });
  if (box.children.length) enhance(); else mo.observe(box, { childList: true });
  mo.observe(box, { childList: true });
  renderDock();
  window.EYRoutine = { enhance: enhance, renderDock: renderDock, tod: tod };
})();
