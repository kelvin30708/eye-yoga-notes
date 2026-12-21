/* timer-r3.js — 計時引磬顯示層：底部 dock（圓相）＋專注模式（每個動作就專注在那個動作，
   開始計時自動展開全畫面，一次只呈現現在這一個動作；收起後回到 dock）。
   邏輯全部沿用 timers.js（不改）：dock 按鈕對清單裡隱藏的 .tm-* 按鈕觸發 click。
   顯示／隱藏、acked、頁籤判斷沿用 routine-r6.js 的 renderDock()；這裡只換掉 .dock-in 的內容。 */
(function () {
  "use strict";
  var dock = document.getElementById("dock"), dockIn = dock && dock.querySelector(".dock-in");
  if (!dock || !dockIn || !window.EYTimer) return;
  dock.classList.add("d3");
  var reg = EYTimer._reg || {}, order = [], seq = 0, sel = null, ackedLocal = {}, box = null, sig = "";
  var focusOpen = false, focusEl = null, focusSig = "";

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(cls, label, txt) { var b = el("button", cls, txt); b.type = "button"; if (label) b.setAttribute("aria-label", label); return b; }
  function curTab() { var t = document.querySelector('.tabs [aria-selected="true"]'); return t ? t.id.replace("tab-", "") : "today"; }
  function nameOf(node) {
    var row = node.closest(".row"), base = "", lab = node.querySelector(".tm-l");
    var st = node.closest(".step"), s = row && row.querySelector(":scope > .item > span");
    if (st) { base = (s || {}).textContent || ""; base = base.replace(/（.*$/, "") + "・" + ((st.querySelector(".st") || {}).textContent || "").replace(/（.*$/, ""); }
    else {
      base = s ? s.textContent.replace(/[（(：].*$/, "") : "";
      if (node.dataset.seq === "1") return (base.trim() + "・全程");
      var lt = lab ? lab.textContent : "";
      if (lt.length >= 3 && lt !== "全程") base = lt; else if (lt && lt !== "全程") base += "・" + lt;
    }
    return base.trim();
  }
  function tmOf(key) { return document.querySelector('.tm[data-key="' + CSS.escape(key) + '"]'); }
  function press(key, cls) { var t = tmOf(key), b = t && t.querySelector(cls); if (b) b.click(); }

  // ---------- 跳到項目（重用 routine-r6.js 的 goTo／flash，highlight 改用 d3-jump） ----------
  function jump(node) {
    if (!node || !node.isConnected) return;
    var row = node.closest(".row");
    if (window.EYRoutine && EYRoutine.goTo) EYRoutine.goTo(node);
    var n = 0, iv = setInterval(function () {
      n++;
      if (row.classList.contains("bell") || n > 20) {
        clearInterval(iv); row.classList.remove("bell"); row.classList.add("d3-jump");
        setTimeout(function () { row.classList.remove("d3-jump"); }, 1600);
      }
    }, 25);
  }

  // ---------- dock 內容 ----------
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
    if (!snap.length) { if (box.childNodes.length) box.textContent = ""; dock.removeAttribute("data-status"); sig = ""; focusOpen = false; renderFocus(null, []); setH(); return; }
    var sorted = snap.slice().sort(function (a, b) { return rank(b.key) - rank(a.key); });
    var cur = sorted.filter(function (s) { return s.key === sel; })[0] || sorted[0];
    sel = cur.key;
    var t = cur.el, seqOn = t.dataset.seq === "1" && !!t.querySelector(".tm-steps i");
    var nm = nameOf(t), others = snap.length - 1;
    dock.dataset.status = cur.status; dock.dataset.seq = seqOn ? "1" : "0";

    // 結構簽名：變了才重建，其餘只更新文字
    var ns = [cur.key, cur.status, seqOn, others, nm, others ? snap.map(function (s) { return s.key; }).join(",") : ""].join("|");
    if (ns !== sig) {
      sig = ns; box.textContent = "";
      var row = el("div", "d3-row"); box.appendChild(row);
      // 圓相 Enso：左邊一個圓，時間在圓心，圓周是進度
      var ring = el("span", "d3-ring");
      ring.innerHTML = '<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle class="d3-ring-bg" cx="32" cy="32" r="28"/><circle class="d3-ring-fg" cx="32" cy="32" r="28" stroke-dasharray="175.9" stroke-dashoffset="175.9"/></svg>';
      var tm = el("span", "d3-time"); tm.setAttribute("role", "timer"); ring.appendChild(tm);
      row.appendChild(ring);
      var nb = btn("d3-name"); nb.appendChild(el("span", "d3-nm", nm)); nb.setAttribute("aria-label", nm + "，點一下跳到這一項");
      nb.dataset.act = "jump"; row.appendChild(nb);
      if (cur.status !== "done") { var fb = btn("d3-focus", "專注模式：只看現在這個動作", "專注"); fb.dataset.act = "focus"; row.appendChild(fb); }
      if (cur.status === "done") {
        var rb = btn("d3-reset", "重設計時", "重設"); rb.dataset.act = "reset"; row.appendChild(rb);
      } else {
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
    var fg = box.querySelector(".d3-ring-fg");
    if (fg) fg.style.strokeDashoffset = (175.9 * (1 - (cur.status === "done" ? 100 : cur.pct) / 100)).toFixed(1);
    var tt = box.querySelector(".d3-time"); if (tt) tt.textContent = cur.status === "done" ? "時間到" : EYTimer.fmt(cur.remain);
    var ppb = box.querySelector(".d3-pp");
    if (ppb) { var paused = cur.status === "paused"; ppb.dataset.a = paused ? "resume" : "pause"; ppb.textContent = paused ? "繼續" : "暫停"; ppb.setAttribute("aria-label", paused ? "繼續" : "暫停"); }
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

  // ---------- 事件 ----------
  dockIn.addEventListener("click", function (e) {
    var a = e.target.closest("[data-act]"), snap = active(), s = snap.filter(function (x) { return x.key === sel; })[0];
    if (!s) return;
    if (!a) { if (s.status === "done" && e.target.closest(".d3-box")) doReset(s); return; }
    var act = a.dataset.act;
    if (act === "focus") focusOpen = true;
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
    ackedLocal[s.key] = 1; if (EYTimer.ack) EYTimer.ack(s.key);
    press(s.key, ".tm-reset");
    if (sel === s.key) sel = null;
    setTimeout(function () {
      // 同步 toast：routine-r6 在重設後會自己清掉；這裡觸發一次重新整理
      document.dispatchEvent(new CustomEvent("eytimer:tick"));
    }, 0);
  }

  // 清單裡的開始：記錄「最近開始」
  document.addEventListener("click", function (e) {
    var go = e.target.closest && e.target.closest(".tm .tm-go"); if (!go) return;
    var t = go.closest(".tm"); if (t && t.dataset.key) { bump(t.dataset.key); delete ackedLocal[t.dataset.key]; focusOpen = true; }
    setTimeout(render, 0);
  }, true);

  // 清單裡進行中的小記號：點一下 → 跳到這一項（和點 dock 名稱相同）
  function markList() {
    document.querySelectorAll(".tm").forEach(function (t) {
      var on = t.dataset.status && t.dataset.status !== "idle";
      if (on) { if (t.getAttribute("role") !== "button") { t.setAttribute("role", "button"); t.tabIndex = 0; } var lab = nameOf(t) + "，" + (t.dataset.status === "done" ? "時間到" : t.dataset.status === "paused" ? "已暫停" : "計時中") + "，點一下跳到這一項"; if (t.getAttribute("aria-label") !== lab) t.setAttribute("aria-label", lab); }
      else if (t.hasAttribute("role")) { t.removeAttribute("role"); t.removeAttribute("tabindex"); t.removeAttribute("aria-label"); }
    });
  }
  // 按下當下記下是否為閒置小籤：開始的那一下不算「點記號」
  var fromIdle = false;
  document.addEventListener("click", function (e) {
    var t0 = e.target.closest && e.target.closest('.tm');
    fromIdle = !t0 || t0.dataset.status === "idle" || !!e.target.closest('button');
  }, true);
  document.addEventListener("click", function (e) {
    if (!e.isTrusted || fromIdle || (e.target.closest && e.target.closest('#dock'))) return;
    var t = e.target.closest && e.target.closest('.tm[role="button"]'); if (!t || t.dataset.status === "idle") return;
    jump(t);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var t = e.target.closest && e.target.closest('.tm[role="button"]'); if (!t) return;
    e.preventDefault(); jump(t);
  });

  // toast 點掉 done → dock 也收起（ackedLocal 由 done 狀態消失自動清）
  var toasts = document.getElementById("toasts");
  toasts && toasts.addEventListener("click", function () { setTimeout(function () { EYTimer.snapshot().forEach(function (s) { if (s.status === "done") ackedLocal[s.key] = 1; }); render(); }, 0); });

  document.addEventListener("eytimer:tick", function () {
    EYTimer.snapshot();
    Object.keys(ackedLocal).forEach(function (k) { if (!reg[k] || reg[k].status !== "done") delete ackedLocal[k]; });
    render(); markList();
  });
  document.querySelector(".tabs") && document.querySelector(".tabs").addEventListener("click", function () { setTimeout(render, 0); });
  var cl = document.getElementById("checklist");
  if (cl && window.MutationObserver) new MutationObserver(function () { render(); markList(); }).observe(cl, { childList: true });
  // ---------- 專注模式：每個動作就專注在那個動作 ----------
  var CUES = [
    [/掌敷/, "☾", "閉眼，雙手輕蓋眼睛<br>什麼都不用看"],
    [/冷敷/, "✦", "冷敷眼睛<br>放鬆，不要用力眨"],
    [/熱敷/, "☀", "熱敷眼睛<br>感受溫暖，慢慢呼吸"],
    [/望遠|遠眺|看遠/, "◎", "望向最遠的地方<br>讓眼睛自己放鬆"],
    [/轉睛|眼球|繞圈|∞/, "∞", "慢慢轉動眼球<br>頭不要跟著動"],
    [/轉頭/, "↻", "慢慢左右轉頭<br>肩膀不要跟著動"],
    [/轉肩|肩膀/, "◐", "肩膀往後畫大圓<br>越慢越好"],
    [/開胸/, "✿", "雙手往後打開<br>胸口朝前，深呼吸"],
    [/伸展|拉長|側彎/, "↑", "拉長身體<br>停在舒服的位置呼吸"],
    [/洗眼|洗眼睛/, "◌", "輕輕洗眼睛<br>不要揉"],
    [/太陽|紅光|陽光/, "☀", "輕輕看向光<br>不舒服就閉眼休息"],
    [/躺/, "☾", "躺下來<br>全身放鬆，慢慢呼吸"],
    [/呼吸|禪定|冥想/, "○", "跟著呼吸<br>什麼都不用想"]
  ];
  function cueOf(name) {
    for (var i = 0; i < CUES.length; i++) if (CUES[i][0].test(name)) return CUES[i];
    return [null, "◐", "專注在這個動作<br>慢慢呼吸"];
  }
  function buildFocus() {
    focusEl = el("div", "d3-focus"); focusEl.hidden = true;
    focusEl.setAttribute("role", "dialog"); focusEl.setAttribute("aria-label", "專注模式");
    focusEl.innerHTML =
      '<div class="f-sun" aria-hidden="true"></div>' +
      '<div class="f-petal p1" aria-hidden="true"></div><div class="f-petal p2" aria-hidden="true"></div><div class="f-petal p3" aria-hidden="true"></div>' +
      '<div class="f-top"><span class="f-parent"></span><span class="f-dots" aria-hidden="true"></span><span class="f-count"></span></div>' +
      '<div class="f-main"><div class="f-ringwrap">' +
      '<svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true"><circle class="f-ring-bg" cx="75" cy="75" r="68"/><circle class="f-ring-fg" cx="75" cy="75" r="68" stroke-dasharray="427.3" stroke-dashoffset="427.3"/></svg>' +
      '<div class="f-cue" aria-hidden="true">◐</div></div>' +
      '<div class="f-act"></div><div class="f-how"></div><div class="f-time" role="timer"></div></div>' +
      '<div class="f-next"></div>' +
      '<div class="f-btns"><button type="button" class="f-go" data-fact="pp"></button>' +
      '<button type="button" class="f-sub f-minus" data-fact="minus" aria-label="減少時間">−</button>' +
      '<button type="button" class="f-sub f-plus" data-fact="plus" aria-label="增加時間">＋</button>' +
      '<button type="button" class="f-sub f-more" data-fact="more">切換</button>' +
      '<button type="button" class="f-sub" data-fact="collapse">收起</button>' +
      '<button type="button" class="f-sub f-end" data-fact="reset">結束</button></div>';
    document.body.appendChild(focusEl);
    focusEl.addEventListener("click", function (e) {
      var a = e.target.closest("[data-fact]"); if (!a) return;
      var snap = active(), s = snap.filter(function (x) { return x.key === sel; })[0]; if (!s) return;
      var act = a.dataset.fact;
      if (act === "pp") press(s.key, ".tm-pause");
      else if (act === "minus") press(s.key, ".tm-minus");
      else if (act === "plus") press(s.key, ".tm-plus");
      else if (act === "collapse") focusOpen = false;
      else if (act === "reset") { focusOpen = false; doReset(s); }
      else if (act === "more") {
        var sorted = snap.slice().sort(function (x, y) { return rank(y.key) - rank(x.key); });
        var i = sorted.indexOf(s); sel = sorted[(i + 1) % sorted.length].key; sig = "";
      }
      setTimeout(render, 0);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && focusOpen) { focusOpen = false; render(); }
    });
  }
  function renderFocus(cur, snap, seqOn, nm, others) {
    if (!focusEl) buildFocus();
    if (!focusOpen || !cur) {
      if (!focusEl.hidden) { focusEl.hidden = true; document.body.classList.remove("d3-focus-on"); }
      focusSig = ""; return;
    }
    var st = reg[cur.key] || {}, done = cur.status === "done", paused = cur.status === "paused";
    var act = nm, parent = "現在只做這一件", count = "", next = "", frac = cur.pct / 100, theme = 0;
    var timeTxt = "還剩 " + EYTimer.fmt(cur.remain);
    if (seqOn && st.seq) {
      var elSec = (st.base + (cur.status === "running" ? Date.now() - st.at : 0)) / 1000;
      var bounds = [], acc = 0;
      st.seq.forEach(function (x) { acc += x[0]; bounds.push(acc); });
      var i = 0; while (i < bounds.length - 1 && bounds[i] <= elSec) i++;
      var segStart = i ? bounds[i - 1] : 0, segLen = st.seq[i][0];
      act = st.seq[i][1]; parent = nm.replace(/・全程$/, "");
      count = (i + 1) + " / " + st.seq.length;
      next = i + 1 < st.seq.length ? "下一個：" + st.seq[i + 1][1] : "這是最後一個";
      frac = segLen ? Math.min(1, Math.max(0, (elSec - segStart) / segLen)) : 1;
      theme = i % 5;
      timeTxt = "本段還剩 " + EYTimer.fmt(Math.max(0, bounds[i] - elSec)) + "・全程還剩 " + EYTimer.fmt(cur.remain);
      var dots = focusEl.querySelector(".f-dots");
      var dsig = st.seq.length + ":" + i;
      if (dots.dataset.sig !== dsig) {
        dots.dataset.sig = dsig; dots.textContent = "";
        st.seq.forEach(function (_, k) { var d = el("i", k < i ? "done" : k === i ? "on" : ""); dots.appendChild(d); });
      }
    } else {
      focusEl.querySelector(".f-dots").textContent = "";
      var h = 0; for (var c = 0; c < nm.length; c++) h += nm.charCodeAt(c);
      theme = h % 5;
    }
    if (done) { act = "時間到"; parent = nm; next = ""; frac = 1; theme = 1; timeTxt = "這一件做完了"; }
    if (paused && !done) timeTxt = "已暫停・" + timeTxt;
    var cue = cueOf(act + " " + parent);
    var ns = [cur.key, cur.status, act, theme, others, seqOn].join("|");
    focusEl.className = "d3-focus f-theme-" + theme;
    focusEl.dataset.status = cur.status;
    if (ns !== focusSig) {
      focusSig = ns;
      focusEl.querySelector(".f-parent").textContent = parent;
      focusEl.querySelector(".f-count").textContent = count;
      focusEl.querySelector(".f-cue").textContent = done ? "✓" : cue[1];
      focusEl.querySelector(".f-act").textContent = act;
      focusEl.querySelector(".f-how").innerHTML = done ? "眼睛和肩膀都鬆一點了嗎？" : cue[2];
      focusEl.querySelector(".f-next").textContent = next;
      var go = focusEl.querySelector(".f-go");
      go.textContent = done ? "✓ 完成" : paused ? "▶ 繼續" : "❚❚ 暫停";
      go.dataset.fact = done ? "reset" : "pp";
      focusEl.querySelector(".f-minus").style.display = paused && !seqOn ? "" : "none";
      focusEl.querySelector(".f-plus").style.display = paused && !seqOn ? "" : "none";
      focusEl.querySelector(".f-more").style.display = others > 0 && !done ? "" : "none";
      focusEl.querySelector(".f-end").style.display = done ? "none" : "";
    }
    focusEl.querySelector(".f-time").textContent = timeTxt;
    focusEl.querySelector(".f-ring-fg").style.strokeDashoffset = (427.3 * (1 - frac)).toFixed(1);
    if (focusEl.hidden) { focusEl.hidden = false; document.body.classList.add("d3-focus-on"); }
  }

  build(); render(); markList();
})();
