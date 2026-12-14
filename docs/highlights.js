/* 課程重點・螢光筆
   選取文字 → 按「標記」。點已標記的文字可以換顏色或移除。
   只存在這台裝置的 localStorage["eyeyoga.highlights.v1"]；匯出／匯入 JSON 會一起處理。 */
(function () {
  "use strict";
  var KEY = "eyeyoga.highlights.v1", HINT_KEY = "eyeyoga.highlights.hint";
  var COLORS = ["yellow", "green", "blue", "pink"];
  var HL = load(), color = "yellow", on = false, saved = null, popFor = null, hintTimer = null;
  var view = document.getElementById("view-course");
  var bar = document.getElementById("hl-bar"), pop = document.getElementById("hl-pop"), hint = document.getElementById("hl-hint");
  if (!view || !bar || !pop) return;
  var secs = [].slice.call(view.querySelectorAll("details.kp"));
  secs.forEach(function (d, i) { if (!d.dataset.sec) d.dataset.sec = "kp-" + String(i + 1).padStart(2, "0"); });
  function byId(id) { return document.getElementById(id); }

  function valid(h) {
    return h && typeof h === "object" && typeof h.id === "string" && h.id && h.id.length <= 60 &&
      typeof h.sec === "string" && typeof h.text === "string" && h.text.length > 0 &&
      typeof h.start === "number" && typeof h.end === "number" && h.start >= 0 && h.end > h.start &&
      COLORS.indexOf(h.color) >= 0;
  }
  function load() {
    try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.items)) return { v: 1, items: o.items.filter(valid) }; } catch (e) {}
    return { v: 1, items: [] };
  }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(HL)); } catch (e) {} }
  function uid() { return "h" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function secOf(node) {
    var e = node && (node.nodeType === 1 ? node : node.parentElement);
    var d = e && e.closest("#view-course details.kp");
    return d && !e.closest("summary") ? d : null;
  }

  // 一段內容的文字節點（不含 <summary>），附上累計字元位置
  function nodes(sec) {
    var w = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return n.parentElement.closest("summary") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    var out = [], pos = 0, n;
    while ((n = w.nextNode())) { out.push({ n: n, s: pos, e: pos + n.data.length }); pos += n.data.length; }
    return out;
  }
  function secText(sec) { return nodes(sec).map(function (t) { return t.n.data; }).join(""); }
  function offsetOf(sec, node, off) {
    if (node.nodeType !== 3) {
      var c = node.childNodes[off];
      if (c) { node = c; off = 0; if (node.nodeType !== 3) { /* 取該元素開頭 */ var f = firstText(node); if (f) node = f; else return endOf(sec, node); off = 0; } }
      else { node = node; off = (node.textContent || "").length; if (node.nodeType !== 3) return secText(sec).length; }
    }
    var list = nodes(sec);
    for (var i = 0; i < list.length; i++) if (list[i].n === node) return list[i].s + off;
    // node 可能在 summary 裡或不屬於這段：找它之後的第一個文字節點
    return null;
  }
  function firstText(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) if (!n.parentElement.closest("summary")) return n;
    return null;
  }
  function endOf(sec, el) { return null; }
  function unwrapAll(sec) {
    sec.querySelectorAll("mark.hl").forEach(function (m) { m.replaceWith.apply(m, [].slice.call(m.childNodes)); });
    sec.normalize();
  }
  function wrap(sec, start, end, col, id) {
    nodes(sec).forEach(function (t) {
      var a = Math.max(start, t.s), b = Math.min(end, t.e);
      if (a >= b) return;
      var n = t.n;
      if (b - t.s < n.data.length) n.splitText(b - t.s);
      if (a - t.s > 0) n = n.splitText(a - t.s);
      var m = document.createElement("mark");
      m.className = "hl hl-" + col; m.dataset.hl = id;
      n.parentNode.insertBefore(m, n); m.appendChild(n);
    });
  }
  function render() {
    secs.forEach(function (sec) {
      unwrapAll(sec);
      var txt = secText(sec);
      HL.items.filter(function (h) { return h.sec === sec.dataset.sec; })
        .sort(function (a, b) { return a.start - b.start; })
        .forEach(function (h) {
          var s = h.start, e = h.end;
          if (txt.slice(s, e) !== h.text) { // 內容有變：用原文重新比對，取最接近原位置的一處
            var best = -1, i = txt.indexOf(h.text);
            while (i !== -1) { if (best === -1 || Math.abs(i - h.start) < Math.abs(best - h.start)) best = i; i = txt.indexOf(h.text, i + 1); }
            if (best === -1) return; // 找不到就不畫，但保留在儲存裡
            s = best; e = best + h.text.length;
          }
          wrap(sec, s, e, h.color, h.id);
        });
    });
    updateCount();
  }
  function updateCount() {
    var c = byId("hl-count");
    if (c) c.textContent = "目前有 " + HL.items.length + " 處標記";
    var card = byId("hl-card");
    if (card) card.classList.toggle("hl-none", HL.items.length === 0);
  }
  // 從同一段既有標記中挖掉 [s,e)（裁切、切開或刪除）
  function cut(secId, s, e) {
    var out = [];
    HL.items.forEach(function (h) {
      if (h.sec !== secId || h.end <= s || h.start >= e) { out.push(h); return; }
      if (h.start < s) out.push(Object.assign({}, h, { end: s, text: h.text.slice(0, s - h.start) }));
      if (h.end > e) out.push(Object.assign({}, h, { id: uid(), start: e, text: h.text.slice(e - h.start) }));
    });
    HL.items = out;
  }
  function addRange(sec, s, e) {
    var txt = secText(sec);
    while (s < e && /\s/.test(txt[s])) s++;
    while (e > s && /\s/.test(txt[e - 1])) e--;
    if (e <= s) return false;
    cut(sec.dataset.sec, s, e);
    HL.items.push({ id: uid(), sec: sec.dataset.sec, start: s, end: e, text: txt.slice(s, e), color: color, at: Date.now() });
    return true;
  }
  // 把選取範圍依段落切開：跨越多段時，每段各一個標記
  function applySaved() {
    if (!saved) return;
    var r = saved, changed = false;
    var touched = secs.filter(function (sec) {
      try { return r.intersectsNode(sec); } catch (e) { return false; }
    });
    touched.forEach(function (sec) {
      var list = nodes(sec);
      if (!list.length) return;
      var sub = document.createRange();
      sub.setStart(list[0].n, 0);
      sub.setEnd(list[list.length - 1].n, list[list.length - 1].n.data.length);
      var s, e;
      if (sec.contains(r.startContainer) && secOf(r.startContainer) === sec) s = offsetOf(sec, r.startContainer, r.startOffset);
      else s = r.comparePoint(sub.startContainer, sub.startOffset) >= 0 ? 0 : null;
      if (sec.contains(r.endContainer) && secOf(r.endContainer) === sec) e = offsetOf(sec, r.endContainer, r.endOffset);
      else e = list[list.length - 1].e;
      if (s == null) s = 0;
      if (e == null) return;
      if (e < s) { var t = s; s = e; e = t; }
      if (addRange(sec, s, e)) changed = true;
    });
    if (changed) { store(); render(); }
    saved = null;
    try { getSelection().removeAllRanges(); } catch (e) {}
    syncApply();
  }
  function syncApply() { byId("hl-apply").disabled = !saved; }

  function showHint() {
    var seen = false;
    try { seen = localStorage.getItem(HINT_KEY) === "1"; } catch (e) {}
    if (seen || !hint) return;
    try { localStorage.setItem(HINT_KEY, "1"); } catch (e) {}
    hint.hidden = false;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { hint.hidden = true; }, 3500);
  }
  function setMode(v) {
    on = v;
    view.classList.toggle("hl-on", v);
    byId("hl-toggle").hidden = v;
    byId("hl-toggle").setAttribute("aria-pressed", v ? "true" : "false");
    byId("hl-colors").hidden = !v;
    byId("hl-apply").hidden = !v;
    byId("hl-done").hidden = !v;
    if (v) showHint(); else { saved = null; syncApply(); if (hint) hint.hidden = true; }
    closePop();
  }
  function setBarVisible(v) {
    bar.hidden = !v;
    if (!v) { setMode(false); if (hint) hint.hidden = true; }
  }
  var popY = 0;
  function closePop() { popFor = null; pop.hidden = true; }
  function placePop(m) {
    pop.hidden = false;
    var rc = m.getBoundingClientRect(), ph = pop.offsetHeight, pw = pop.offsetWidth;
    var top = rc.top - ph - 8;
    if (top < 8) top = rc.bottom + 8;
    pop.style.top = (top + scrollY) + "px";
    pop.style.left = Math.max(8, Math.min(innerWidth - pw - 8, rc.left)) + "px";
  }

  document.addEventListener("selectionchange", function () {
    if (!on) return;
    var sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return;
    var r = sel.getRangeAt(0);
    if (!view.contains(r.commonAncestorContainer) && r.commonAncestorContainer !== view) return;
    if (!secs.some(function (sec) { try { return r.intersectsNode(sec); } catch (e) { return false; } })) return;
    saved = r.cloneRange(); syncApply();
  });
  bar.addEventListener("pointerdown", function (ev) { if (ev.target.closest("button")) ev.preventDefault(); });
  pop.addEventListener("pointerdown", function (ev) { ev.preventDefault(); });
  byId("hl-toggle").addEventListener("click", function () { setMode(true); });
  byId("hl-done").addEventListener("click", function () { setMode(false); });
  byId("hl-apply").addEventListener("click", applySaved);
  byId("hl-colors").addEventListener("click", function (ev) {
    var b = ev.target.closest(".swatch"); if (!b) return;
    color = b.dataset.color;
    bar.querySelectorAll(".swatch").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    if (saved) applySaved();
  });

  // 點既有標記 → 小選單（換顏色／移除）
  view.addEventListener("click", function (ev) {
    var m = ev.target.closest("mark.hl");
    if (!m) return;
    var sel = getSelection();
    if (sel && !sel.isCollapsed) return; // 正在選字，不開選單
    popFor = m.dataset.hl;
    placePop(m);
    popY = scrollY; // 開啟當下的捲動位置；之後真的捲動才關閉
    ev.stopPropagation();
  });
  pop.addEventListener("click", function (ev) {
    var b = ev.target.closest(".swatch"), rm = ev.target.closest("#hl-remove");
    if (!popFor) return;
    if (b) HL.items.forEach(function (h) { if (h.id === popFor) h.color = b.dataset.color; });
    if (rm) HL.items = HL.items.filter(function (h) { return h.id !== popFor; });
    if (b || rm) { store(); render(); closePop(); }
  });
  document.addEventListener("click", function (ev) {
    if (pop.hidden) return;
    if (ev.target.closest("#hl-pop") || ev.target.closest("mark.hl")) return;
    closePop();
  });
  window.addEventListener("scroll", function () { if (!pop.hidden && Math.abs(scrollY - popY) > 4) closePop(); }, { passive: true });

  // 分頁切換：只在課程重點顯示；離開就關閉螢光筆模式
  ["today", "vision", "data", "course", "settings"].forEach(function (t) {
    var b = byId("tab-" + t);
    if (b) b.addEventListener("click", function () { setBarVisible(t === "course"); });
  });
  var badge = byId("sync-badge");
  if (badge) badge.addEventListener("click", function () { setBarVisible(false); });
  setBarVisible(!view.hidden);

  function clearAll() { HL.items = []; store(); render(); closePop(); }
  var clr = byId("btn-hl-clear");
  if (clr) clr.addEventListener("click", function () {
    if (!confirm("清除全部螢光筆標記？無法復原。")) return;
    clearAll();
  });

  window.eyeHighlights = {
    all: function () { return HL.items.map(function (h) { return Object.assign({}, h); }); },
    clear: clearAll,
    render: render,
    merge: function (arr) {
      var by = {};
      HL.items.concat(Array.isArray(arr) ? arr : []).forEach(function (h) { if (valid(h)) by[h.id] = h; });
      HL.items = Object.keys(by).map(function (k) { return by[k]; });
      store(); render();
    }
  };
  render();
})();
