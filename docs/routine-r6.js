/* routine-r6.js — 第 2 輪。取代 routine-r5.js（不要兩個一起載入）。
   r6 改動：步驟改成「小標」樣式（STEP_STYLE）、註記摺疊規則、做完的小節改成「安靜 2.5 秒才收」、
   夜晚區段的小節巢狀收合（只開第一個沒做完的）、飲食小卡計數、選配、常駐合併 toast。
   事件：timers.js 派發 "eytimer:bell"（響鈴）與 "eytimer:tick"（每次計時更新）。 */
(function () {
  "use strict";
  var box = document.getElementById("checklist"); if (!box) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  var STEP_STYLE = "subhead";      // "subhead"：A → B → C 拆成一行一段，小標樣式＋小念珠（Kelvin 的決定）。"inline"：維持原樣一行，箭頭保留。
  var QUIET = 2500;               // 做完的小節：安靜這麼久（期間該小節內沒有任何點擊）才收起來
  var HINT_MS = 4000;             // 收起來後，「已收合・點開」提示停留多久
  var SS = "eyeyoga.r5.open.";
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function motionOK() { return !(RM && RM.matches); }

  // Klee One 子集的字（與 eyeyoga-r3.js 的 KLEE_HAS 同一份）。小標只要有一個字不在裡面 → 整行改用 Huninn（.h-fallback），不拆字混用。
  var KLEE_HAS = "是好 !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_" + "\x60" + "abcdefghijklmnopqrstuvwxyz{|}~–—、・一三上下中事二五享亮人今他以份位作例修做備光入六其具出分列則前劃力動勾化午卡原古句可台同吠吸呼員問單四回圖在填增士外大天如學定實寸小工師常幕平年床度後復心忌意慣懶手打指擇數料新方日早明昏時暖月末本步每決況法注活流清源潤營物狀珈班瑜生用畫登的皮目看眼睛睡禁私程種穴空端筆答紀紅素練群習老肯育與色茶螢行表裸見規視觀訓記設說課護變貼資赤起足身車週選還部重錄鏡鐘門開間阿陀除陳陽隱雲面項題顏類食飲養驟黃點（），：安～醒過來體操晚整理";
  function lacksKlee(t) { for (var i = 0; i < t.length; i++) if (KLEE_HAS.indexOf(t[i]) < 0) return true; return false; }

  // ---------- 時段 ----------
  function tod(d) { var h = d.getHours(); return h < 12 ? "morning" : h < 18 ? "noon" : "night"; }
  function isToday() { var l = $("day-label"); return !!l && /今天/.test(l.textContent); }
  function dateKey() { var l = $("day-label"); return l ? l.textContent.replace(/\s+/g, "") : "x"; }
  function loadOpen() { try { return JSON.parse(sessionStorage.getItem(SS + dateKey()) || "{}"); } catch (e) { return {}; } }
  function saveOpen(o) { try { sessionStorage.setItem(SS + dateKey(), JSON.stringify(o)); } catch (e) {} }

  // ---------- 文字：時長不斷行 ----------
  var NW = /(（[^（）]{1,16}）|\d+(?:[–-]\d+)?\s?(?:分鐘|秒|次|圈|cc)|×\s?\d+)/g, NWT = new RegExp(NW.source);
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
  // 規則：一段說明放進「步驟 ▾」，只有在 (1) 以「步驟：」開頭，或 (2) 含「→」且長度 ≥ 40 字。其他註記（註：…、提示）一律保持顯示。
  function isStepNote(t) { return /^步驟：/.test(t) || (t.indexOf("→") >= 0 && t.length >= 40); }
  function fold(node, label) {
    var d = el("details", "fold"), s = el("summary", "", label), inn = el("div", "fold-in");
    node.parentNode.insertBefore(d, node); d.appendChild(s); d.appendChild(inn); inn.appendChild(node);
    return inn;
  }
  // 「A → B → C」→ 一行一段的小標，前面一顆小念珠，念珠之間一條淡淡的線。只拿掉箭頭，文字不動。
  function subheads(text) {
    var ul = el("ul", "steps-sh");
    text.split(/\s*→\s*/).forEach(function (seg) {
      seg = seg.trim(); if (!seg) return;
      var li = el("li", "sh-step"), tx = el("span", "sh-tx", seg);
      if (lacksKlee(seg)) tx.classList.add("h-fallback");
      li.appendChild(tx); ul.appendChild(li);
    });
    nowrap(ul);
    return ul;
  }
  function restyle(node, text) {
    if (STEP_STYLE !== "subhead" || text.indexOf("→") < 0) return;
    node.textContent = ""; node.appendChild(subheads(text));
  }
  function foldSteps(card) {
    card.querySelectorAll(".rbody > .note:not(.hint)").forEach(function (n) {
      var t = n.textContent; if (!isStepNote(t)) return;
      var inn = fold(n, "步驟");
      restyle(n, t.replace(/^步驟：/, ""));
    });
    card.querySelectorAll(".rbody > .rsteps").forEach(function (r) { fold(r, "步驟"); });
    card.querySelectorAll(".rsteps .step > .note").forEach(function (n) { restyle(n, n.textContent); });   // 上下左右側面伸展的箭頭說明
  }

  // ---------- 進度 ----------
  function leaves(scope) {
    return Array.prototype.filter.call(scope.querySelectorAll("input[type=checkbox][data-id]"), function (i) {
      if (i.dataset.opt) return false;                                   // 選配不計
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
  function updateDiet() {
    var c = box.querySelector(".diet"); if (!c) return;
    var a = c.querySelectorAll("input[type=checkbox]"), d = Array.prototype.filter.call(a, function (i) { return i.checked; }).length;
    c.querySelector(".diet-count").textContent = d + "/" + a.length;
    c.dataset.done = a.length && d === a.length ? "1" : "0";
  }

  // ---------- 開合 ----------
  function setOpen(card, on) {
    card.dataset.open = on ? "1" : "0";
    card.querySelector(".gh").setAttribute("aria-expanded", on ? "true" : "false");
    syncAll();
  }
  function setSub(sub, on) {
    sub.dataset.open = on ? "1" : "0";
    sub.querySelector(".sh").setAttribute("aria-expanded", on ? "true" : "false");
    if (on) hideHint(sub);
  }
  function syncAll() {
    var b = $("expand-all"); if (!b) return;
    var cards = box.querySelectorAll(".card.group[data-g]:not(.legacy):not(.diet)"), allOpen = Array.prototype.every.call(cards, function (c) { return c.dataset.open === "1"; });
    b.setAttribute("aria-pressed", allOpen ? "true" : "false"); b.textContent = allOpen ? "全部收合" : "全部展開";
  }

  // ---------- 做完的小節：安靜 QUIET 毫秒才收 ----------
  var timers = {}, hints = {};
  function subKey(sub) { var c = sub.closest(".card"); return c.dataset.g + "|" + sub.querySelector(".sh-t").textContent; }
  function busy(sub) { return !!sub.querySelector('.tm[data-status="running"],.tm[data-status="paused"]'); }   // 計時中或暫停中 → 不收
  function cancelFold(sub) { var k = subKey(sub); if (timers[k]) { clearTimeout(timers[k]); delete timers[k]; } }
  function scheduleFold(sub) {
    cancelFold(sub);
    if (sub.dataset.done !== "1" || sub.dataset.open !== "1" || sub.dataset.user === "1") return;
    var k = subKey(sub);
    timers[k] = setTimeout(function () {
      delete timers[k];
      if (!sub.isConnected || sub.dataset.done !== "1" || sub.dataset.open !== "1" || sub.dataset.user === "1") return;
      if (busy(sub)) { scheduleFold(sub); return; }   // 還在計時：再等一輪
      setSub(sub, false); showHint(sub);
    }, QUIET);
  }
  function showHint(sub) {
    var k = subKey(sub), h = sub.querySelector(".fold-hint"); if (!h) return;
    h.hidden = false; sub.classList.add("just-folded");
    clearTimeout(hints[k]); hints[k] = setTimeout(function () { hideHint(sub); }, HINT_MS);
  }
  function hideHint(sub) { var h = sub.querySelector(".fold-hint"); if (h) h.hidden = true; sub.classList.remove("just-folded"); }
  function touch(sub) { if (sub && sub.dataset.titled && sub.dataset.done === "1") scheduleFold(sub); }   // 任何點擊：重新計時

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
        var hint = el("span", "fold-hint", "已收合・點開"); hint.hidden = true; hint.setAttribute("aria-hidden", "true");
        var sc = el("span", "sh-c"), cc = el("span", "c"); sc.appendChild(cc); var ch = el("span", "chev"); ch.setAttribute("aria-hidden", "true");
        sb.appendChild(dot); sb.appendChild(el("span", "sh-t", c.textContent)); sb.appendChild(hint); sb.appendChild(sc); sb.appendChild(ch); h.appendChild(sb);
        var sbody = el("div", "sub-body"), sin = el("div", "sub-in"); sbody.appendChild(sin);
        sub.appendChild(h); sub.appendChild(sbody); sub._in = sin; inn.appendChild(sub); c.remove();
      } else if (c.classList.contains("row")) {
        if (!sub) { sub = el("div", "sub nosub"); var sb2 = el("div", "sub-body"), si2 = el("div", "sub-in"); sb2.appendChild(si2); sub.appendChild(sb2); sub._in = si2; inn.appendChild(sub); }
        sub._in.appendChild(c);
      } else if (sub && c.classList.contains("subnote")) { sub._in.insertBefore(c, sub._in.firstChild); }   // 小節開頭的 註
      else { inn.appendChild(c); }
    });
    card.appendChild(body);
    card.querySelectorAll(".tms").forEach(function (t) {
      var tms = t.querySelectorAll(":scope > .tm"); if (tms.length < 2) return;
      Array.prototype.forEach.call(tms, function (m) { if (!m.querySelector(".tm-l")) m.insertBefore(el("span", "tm-l", "計時"), m.firstChild); });
    });
    foldSteps(card);
    card.querySelectorAll(".rbody > ul.steps-sh.vis .sh-tx").forEach(function (t) { if (lacksKlee(t.textContent)) t.classList.add("h-fallback"); });   // 小標行（永遠顯示的）：同一條整行 fallback 規則（例如含「∞」的那一行）
    nowrap(card);
  }

  var mo;
  function firstUnfinished(card) {
    var subs = card.querySelectorAll(".sub[data-titled]"), pick = null;
    Array.prototype.forEach.call(subs, function (s) { if (!pick && s.dataset.done !== "1") pick = s; });
    return pick;
  }
  function enhance() {
    if (mo) mo.disconnect();
    var cards = box.querySelectorAll(".card.group[data-g]:not(.legacy):not(.diet):not([data-r5])");
    Array.prototype.forEach.call(cards, function (c) { c.dataset.r5 = "1"; build(c); });
    var all = box.querySelectorAll(".card.group[data-g]:not(.legacy):not(.diet)"), st = loadOpen(), target;
    if (isToday()) target = tod(new Date());
    else { target = "morning"; for (var i = 0; i < all.length; i++) { if (!(all[i].dataset.done === "1")) { target = all[i].dataset.g; break; } } }
    Array.prototype.forEach.call(all, function (c) {
      update(c);
      var g = c.dataset.g; setOpen(c, g in st ? !!st[g] : g === target);
      var subs = c.querySelectorAll(".sub[data-titled]");
      // 小節 ≥ 3 個的區段（夜晚）是巢狀收合：只開第一個沒做完的小節，其他收成摘要列。其他區段：只把「已經做完的」收起來。
      var nested = c.dataset.g === "night", pick = nested ? firstUnfinished(c) : null;
      Array.prototype.forEach.call(subs, function (s) { setSub(s, nested ? s === pick : s.dataset.done !== "1"); });
    });
    syncAll(); updateDiet();
    if (mo) mo.observe(box, { childList: true });
  }

  // ---------- 互動（事件代理） ----------
  box.addEventListener("click", function (e) {
    var gh = e.target.closest(".gh"), sh = e.target.closest(".sh");
    if (gh) { var c = gh.closest(".card"), on = c.dataset.open !== "1", st = loadOpen(); st[c.dataset.g] = on; saveOpen(st); setOpen(c, on); }
    else if (sh) { var s = sh.closest(".sub"); s.dataset.user = "1"; setSub(s, s.dataset.open !== "1"); }   // 手動開關過的小節不再自動收
    else { touch(e.target.closest(".sub[data-titled]")); }                                                   // 小節內任何點擊：重新計時
  });
  box.addEventListener("change", function (e) {
    var card = e.target.closest(".card.group[data-g]"); if (!card) return;
    if (card.classList.contains("diet")) { updateDiet(); return; }
    if (!card.querySelector(".gh")) return;
    box.querySelectorAll(".card.group[data-r5]").forEach(update);
    var sub = e.target.closest(".sub[data-titled]");
    if (!sub) return;
    if (sub.dataset.done === "1") scheduleFold(sub);
    else { cancelFold(sub); if (sub.dataset.open !== "1") setSub(sub, true); }   // 取消勾選 → 重新打開（復原）
  });
  // 計時結束後，若小節已做完且沒在計時，開始安靜倒數
  document.addEventListener("eytimer:tick", function () {
    box.querySelectorAll('.sub[data-titled][data-done="1"][data-open="1"]').forEach(function (s) { if (!busy(s) && !timers[subKey(s)] && s.dataset.user !== "1") scheduleFold(s); });
  });
  $("expand-all") && $("expand-all").addEventListener("click", function () {
    var on = this.getAttribute("aria-pressed") !== "true", st = loadOpen();
    box.querySelectorAll(".card.group[data-g]:not(.legacy):not(.diet)").forEach(function (c) {
      st[c.dataset.g] = on; setOpen(c, on);
      if (on) c.querySelectorAll(".sub[data-titled]").forEach(function (s) { setSub(s, true); });
    });
    saveOpen(st);
  });

  // ---------- 吊靠列 dock ----------
  var dock = $("dock"), dockIn = dock && dock.querySelector(".dock-in"), chips = {}, acked = {};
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
    if (s && s.status === "done") { acked[s.key] = 1; ackKey(s.key); dropPending(s.key); }
    if (s && s.el) goTo(s.el); renderDock();
  });
  function goTo(node) {
    var go = function () {
      var row = node.closest(".row"), card = row.closest(".card"), sub = row.closest(".sub"), delay = 0;
      if (card && card.dataset.open !== "1" && card.querySelector(".gh")) { setOpen(card, true); delay = 300; }
      if (sub && sub.dataset.open !== "1" && sub.dataset.titled) { setSub(sub, true); delay = 300; }
      var d = row.closest("details.fold"); if (d && !d.open) d.open = true;
      setTimeout(function () { row.scrollIntoView({ block: "center", behavior: motionOK() ? "smooth" : "auto" }); flash(row, 1600); }, delay);
    };
    if (curTab() !== "today") { $("tab-today").click(); setTimeout(go, 50); } else go();
  }
  function flash(row, ms) { row.classList.remove("bell"); void row.offsetWidth; row.classList.add("bell"); setTimeout(function () { row.classList.remove("bell"); }, ms || 6000); }

  // ---------- 引磬響起：常駐、可合併的 toast ----------
  // 不會自動消失；點一下才關（只有一項時順便跳到那一項）。頁面在背景時結束的，回來時照樣在。多個結束 → 合併成一條「⏰ A、B 時間到」。
  var toasts = $("toasts"), pending = [];
  function ackKey(k) { if (window.EYTimer && EYTimer.ack) EYTimer.ack(k); }
  function dropPending(k) { pending = pending.filter(function (p) { return p.key !== k; }); renderToast(); }
  function renderToast() {
    if (!toasts) return;
    toasts.textContent = "";
    if (!pending.length) return;
    var t = el("button", "toast"); t.type = "button";
    var mi = el("span", "t-mi nod"); mi.setAttribute("aria-hidden", "true");
    var card = pending[0].node && pending[0].node.closest(".card");
    if (card && card.classList.contains("group")) mi.style.setProperty("--ill", getComputedStyle(card).getPropertyValue("--ill"));
    t.appendChild(mi);
    t.appendChild(el("span", "t-tx", "⏰ " + pending.map(function (p) { return p.name; }).join("、") + " 時間到"));
    t.setAttribute("aria-label", t.querySelector(".t-tx").textContent + "，點一下關閉" + (pending.length === 1 ? "並跳到這一項" : ""));
    t.addEventListener("click", function () {
      var one = pending.length === 1 ? pending[0] : null;
      pending.forEach(function (p) { acked[p.key] = 1; ackKey(p.key); });
      pending = []; renderToast(); renderDock();
      if (one && one.node && one.node.isConnected) goTo(one.node);
    });
    toasts.appendChild(t);
  }
  // 重新整理後：已經「時間到」但還沒回應的計時器，也把 toast 找回來
  function restorePending() {
    if (!window.EYTimer) return;
    EYTimer.snapshot().forEach(function (s) {
      if (s.status === "done" && s.el && !pending.some(function (p) { return p.key === s.key; })) pending.push({ key: s.key, name: nameOf(s.el), node: s.el });
    });
    renderToast();
  }
  document.addEventListener("eytimer:bell", function (e) {
    var d = e.detail, s = EYTimer.snapshot().filter(function (x) { return x.key === d.key; })[0], node = s && s.el;
    if (!node) node = document.querySelector('.tm[data-key="' + d.key + '"]');
    if (!node) return;
    var row = node.closest(".row"), card = row.closest(".card");
    if (!d.final) { var ch = chips[d.key]; if (ch) { ch.classList.remove("ring-now"); void ch.offsetWidth; ch.classList.add("ring-now"); } return; }
    flash(row, 6000);
    if (card) { card.classList.add("nod", "bell-in"); setTimeout(function () { card.classList.remove("nod", "bell-in"); }, 6000); }
    if (!pending.some(function (p) { return p.key === d.key; })) pending.push({ key: d.key, name: nameOf(node), node: node });
    renderToast();
    var c2 = chips[d.key]; if (c2) { c2.classList.remove("ring-now"); void c2.offsetWidth; c2.classList.add("ring-now"); }
  });
  // 重設 → 從 toast 拿掉
  document.addEventListener("eytimer:tick", function () {
    if (!window.EYTimer || !pending.length) return;
    var live = {}; EYTimer.snapshot().forEach(function (s) { live[s.key] = s.status; });
    var before = pending.length;
    pending = pending.filter(function (p) { return live[p.key] === "done"; });
    if (pending.length !== before) renderToast();
  });

  // ---------- 啟動 ----------
  function tabsH() { var t = document.querySelector(".tabs"); if (t) document.documentElement.style.setProperty("--tabs-h", Math.ceil(t.getBoundingClientRect().height + 10) + "px"); }
  window.addEventListener("resize", tabsH); tabsH();
  document.body.dataset.tab = curTab();
  mo = new MutationObserver(function () { enhance(); renderDock(); });
  if (box.children.length) enhance(); else mo.observe(box, { childList: true });
  mo.observe(box, { childList: true });
  renderDock(); restorePending();
  window.EYRoutine = { enhance: enhance, renderDock: renderDock, tod: tod, goTo: goTo, flash: flash };
})();
