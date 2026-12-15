/* routine-edit-r6.js — 「編輯清單」模式。需要 app.js（r6 版）提供的 window.eyeRoutine；不改動 routine-r6.js。
   流程：按 ✎ → 編輯一份「草稿」（深拷貝）→ 完成＝一次 eyeRoutine.save(草稿)（app.js 負責清理、比對、寫變更紀錄、同步）；取消＝丟掉草稿。
   單項的細節（計時、選配、註、小標行、子項目、移動、刪除）放在底部抽屜，列表本身只留：拖曳把手、可直接改的名稱、一行小摘要、›。 */
(function () {
  "use strict";
  var API = window.eyeRoutine, host = document.getElementById("editor"), btn = document.getElementById("edit-list");
  if (!API || !host || !btn) return;
  var view = document.getElementById("view-today");
  var KLEE = "是好 !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_" + "\x60" + "abcdefghijklmnopqrstuvwxyz{|}~–—、・一三上下中事二五享亮人今他以份位作例修做備光入六其具出分列則前劃力動勾化午卡原古句可台同吠吸呼員問單四回圖在填增士外大天如學定實寸小工師常幕平年床度後復心忌意慣懶手打指擇數料新方日早明昏時暖月末本步每決況法注活流清源潤營物狀珈班瑜生用畫登的皮目看眼睛睡禁私程種穴空端筆答紀紅素練群習老肯育與色茶螢行表裸見規視觀訓記設說課護變貼資赤起足身車週選還部重錄鏡鐘門開間阿陀除陳陽隱雲面項題顏類食飲養驟黃點（），：安～醒過來體操晚整理";
  function lacksKlee(t) { for (var i = 0; i < t.length; i++) if (KLEE.indexOf(t[i]) < 0) return true; return false; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function on(n, ev, f) { n.addEventListener(ev, f); return n; }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function fmt(s) { return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  var L = { sections: 6, subs: 12, items: 40, kids: 12, tms: 4, lines: 12 };

  var draft = null, orig = null, sheetCtx = null, undo = [], undoTimer = 0, dragging = null;

  // ---------- 找東西 ----------
  function eachItem(fn) {
    draft.sections.forEach(function (g) { g.subs.forEach(function (s) { s.items.forEach(function (it, i) { fn(it, s.items, i, s, g); }); }); });
    draft.diet.items.forEach(function (it, i) { fn(it, draft.diet.items, i, null, null); });
  }
  function find(id) { var r = null; eachItem(function (it, list, i, s, g) { if (it.id === id) r = { it: it, list: list, i: i, sub: s, sec: g }; (it.kids || []).forEach(function (k, ki) { if (k.id === id) r = { it: k, list: it.kids, i: ki, parent: it, sub: s, sec: g }; }); }); return r; }
  function usedIds() { var u = {}; eachItem(function (it) { u[it.id] = 1; (it.kids || []).forEach(function (k) { u[k.id] = 1; }); }); draft.sections.forEach(function (g) { u[g.id] = 1; g.subs.forEach(function (s) { u[s.id] = 1; }); }); (draft.removed || []).forEach(function (x) { u[x.id] = 1; }); return u; }
  function newId(p) { var u = usedIds(), id; do { id = API.newId(p); } while (u[id]); return id; }
  function totalItems() { var n = 0; eachItem(function (it) { n += 1 + (it.kids ? it.kids.length : 0); }); return n; }

  // 一行摘要：計時、選配、註、小標
  function summary(it) {
    var p = [];
    if (it.tm && it.tm.length) p.push("計時 " + it.tm.map(function (t) { return t.seq ? "連續 " + fmt(t.seq.reduce(function (a, s) { return a + s[0]; }, 0)) : Array.isArray(t.v) ? fmt(t.v[0]) + "–" + fmt(t.v[1]) : fmt(t.v); }).join("、"));
    if (it.opt) p.push("選配");
    if (it.note && !/^步驟：/.test(it.note)) p.push("註");
    if (it.lines && it.lines.length) p.push("小標 " + it.lines.length + " 行");
    if (it.note && /^步驟：/.test(it.note)) p.push("步驟 " + it.note.replace(/^步驟：/, "").split(/\s*→\s*/).length + " 段");
    if (it.kids && it.kids.length) p.push("子項 " + it.kids.length);
    return p.join("・");
  }
  function fit(ta) { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; }
  function field(value, cls, ph, max, onInput, serif) {
    var ta = el("textarea", cls); ta.rows = 1; ta.value = value || ""; ta.maxLength = max; if (ph) ta.placeholder = ph; ta.spellcheck = false;
    ta.addEventListener("input", function () {
      ta.value = ta.value.replace(/\n/g, " "); fit(ta);
      if (serif) ta.classList.toggle("h-fallback", lacksKlee(ta.value));
      onInput(ta.value);
    });
    ta.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ta.blur(); } });
    if (serif) ta.classList.toggle("h-fallback", lacksKlee(ta.value));
    setTimeout(function () { fit(ta); }, 0);
    return ta;
  }
  function icon(cls, label, fn) { var b = el("button", "ed-ib " + cls); b.type = "button"; b.setAttribute("aria-label", label); b.title = label; on(b, "click", fn); return b; }

  // ---------- 列表 ----------
  function render(keepScroll) {
    var y = window.scrollY; host.textContent = "";
    var bar = el("div", "ed-bar");
    var cancel = el("button", "ed-link", "取消"); cancel.type = "button"; on(cancel, "click", askCancel);
    var ttl = el("div", "ed-title", "編輯清單");
    var done = el("button", "ed-done", "完成"); done.type = "button"; on(done, "click", finish);
    bar.appendChild(cancel); bar.appendChild(ttl); bar.appendChild(done); host.appendChild(bar);
    host.appendChild(el("p", "ed-tip", "點文字就能直接改。按右邊的 › 設定計時、選配、註。拖左邊的 ⋮⋮ 換順序。過去的打勾紀錄不會因為改名或刪除而消失。"));

    draft.sections.forEach(function (g) {
      var card = el("section", "ed-sec"); card.dataset.g = g.id;
      var h = el("div", "ed-sh");
      h.appendChild(field(g.title, "ed-in ed-h", "區段名稱", 60, function (v) { g.title = v; }, true));
      h.appendChild(field(g.gloss, "ed-in ed-gl", "一句說明（可空白）", 100, function (v) { g.gloss = v; }));
      card.appendChild(h);
      g.subs.forEach(function (s, si) { card.appendChild(renderSub(g, s, si)); });
      if (g.subs.length < L.subs) { var as = el("button", "ed-add ed-add-sub", "新增小節"); as.type = "button"; on(as, "click", function () { var ns = { id: newId("s"), title: "新的小節", items: [] }; g.subs.push(ns); render(); focusSub(ns.id); }); card.appendChild(as); }
      host.appendChild(card);
    });
    // 每日飲食（獨立小卡，只有項目）
    var dc = el("section", "ed-sec ed-diet"); var dh = el("div", "ed-sh");
    dh.appendChild(field(draft.diet.title, "ed-in ed-h", "小卡名稱", 40, function (v) { draft.diet.title = v; }, true));
    dh.appendChild(el("p", "ed-gl ro", "獨立計數，不算進完成度")); dc.appendChild(dh);
    var dl = el("div", "ed-items"); dl.dataset.sub = "diet";
    draft.diet.items.forEach(function (it) { dl.appendChild(renderRow(it, false)); }); dc.appendChild(dl);
    if (draft.diet.items.length < 12) dc.appendChild(addBtn(function () { var n = { id: newId("u"), t: "" }; draft.diet.items.push(n); render(); focusRow(n.id); }));
    host.appendChild(dc);

    // 變更紀錄（最近 5 筆）與還原
    var log = API.log().slice(-5).reverse();
    var lg = el("details", "ed-log"), sm = el("summary", "", "最近的變更（" + API.log().length + " 筆）");
    lg.appendChild(sm);
    if (!log.length) lg.appendChild(el("p", "ed-gl ro", "還沒有變更。按「完成」之後，每次修改都會留下一行紀錄。"));
    log.forEach(function (e) { var d = new Date(e.at), li = el("p", "ed-li"); li.appendChild(el("time", "", (d.getMonth() + 1) + "/" + d.getDate() + " " + (d.getHours() < 10 ? "0" : "") + d.getHours() + ":" + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes())); li.appendChild(el("span", "", e.summary)); lg.appendChild(li); });
    host.appendChild(lg);
    var rs = el("button", "ed-reset", "還原成預設清單"); rs.type = "button"; on(rs, "click", askReset); host.appendChild(rs);
    host.appendChild(el("div", "ed-pad"));
    if (keepScroll !== false) window.scrollTo(0, y);
  }
  function renderSub(g, s, si) {
    var box = el("div", "ed-sub"); box.dataset.sub = s.id;
    var h = el("div", "ed-subh");
    h.appendChild(field(s.title, "ed-in ed-st", g.subs.length === 1 && !s.title ? "（這個區段沒有小節標題）" : "小節名稱", 80, function (v) { s.title = v; }, true));
    if (g.subs.length > 1) h.appendChild(icon("ed-x", "刪除這個小節", function () { delSub(g, s, si); }));
    box.appendChild(h);
    if (s.note !== undefined || s._note) box.appendChild(field(s.note, "ed-in ed-sn", "小節最前面的一行註（可空白）", 200, function (v) { s.note = v; if (!v) delete s.note; }));
    else { var an = el("button", "ed-link ed-addnote", "加一行小節註"); an.type = "button"; on(an, "click", function () { s.note = ""; s._note = 1; render(); var t = host.querySelector('[data-sub="' + s.id + '"] .ed-sn'); if (t) t.focus(); }); box.appendChild(an); }
    var list = el("div", "ed-items"); list.dataset.sub = s.id;
    s.items.forEach(function (it) { list.appendChild(renderRow(it, false)); });
    box.appendChild(list);
    if (s.items.length < L.items) box.appendChild(addBtn(function () { var n = { id: newId("u"), t: "" }; s.items.push(n); render(); focusRow(n.id); }));
    return box;
  }
  function addBtn(fn) { var b = el("button", "ed-add", "新增項目"); b.type = "button"; on(b, "click", fn); return b; }
  function renderRow(it, isKid) {
    var row = el("div", "ed-row" + (isKid ? " kid" : "") + (it.opt ? " opt" : "")); row.dataset.id = it.id;
    var top = el("div", "ed-rt");
    if (!isKid) { var hd = el("button", "ed-handle"); hd.type = "button"; hd.setAttribute("aria-label", "拖曳換順序：" + it.t); on(hd, "pointerdown", function (e) { startDrag(e, row); }); top.appendChild(hd); }
    var mid = el("div", "ed-mid");
    mid.appendChild(field(it.t, "ed-in ed-it", "項目名稱", 200, function (v) { it.t = v; }));
    var sm = summary(it), sp = el("p", "ed-sum", sm); sp.hidden = !sm; mid.appendChild(sp);
    top.appendChild(mid);
    var go = icon("ed-go", "設定：" + (it.t || "新項目"), function () { openSheet(it.id); }); top.appendChild(go);
    row.appendChild(top);
    if (it.kids && it.kids.length) { var kd = el("div", "ed-kids"); it.kids.forEach(function (k) { kd.appendChild(renderRow(k, true)); }); row.appendChild(kd); }
    return row;
  }
  function focusRow(id) { var t = host.querySelector('.ed-row[data-id="' + id + '"] .ed-it'); if (t) { t.focus(); t.scrollIntoView({ block: "center" }); } }
  function focusSub(id) { var t = host.querySelector('.ed-sub[data-sub="' + id + '"] .ed-st'); if (t) { t.focus(); t.select && t.select(); } }

  // ---------- 刪除＋復原 ----------
  function snack(msg, act) {
    var s = document.getElementById("ed-snack"); if (!s) { s = el("div", "ed-snack"); s.id = "ed-snack"; s.setAttribute("role", "status"); document.body.appendChild(s); }
    s.textContent = ""; s.appendChild(el("span", "", msg));
    if (act) { var b = el("button", "", "復原"); b.type = "button"; on(b, "click", function () { act(); s.hidden = true; }); s.appendChild(b); }
    s.hidden = false; clearTimeout(undoTimer); undoTimer = setTimeout(function () { s.hidden = true; }, 8000);
  }
  function delItem(id) {
    var f = find(id); if (!f) return;
    var snap = clone(f.it), idx = f.i, list = f.list, label = f.it.t || "新項目";
    list.splice(f.i, 1); if (f.parent && !f.parent.kids.length) delete f.parent.kids;
    closeSheet(); render();
    snack("已刪除「" + (label.length > 14 ? label.slice(0, 14) + "…" : label) + "」，過去的打勾還在", function () {
      if (f.parent) { f.parent.kids = f.parent.kids || []; f.parent.kids.splice(Math.min(idx, f.parent.kids.length), 0, snap); } else list.splice(Math.min(idx, list.length), 0, snap);
      render();
    });
  }
  function delSub(g, s, si) {
    var snap = clone(s); g.subs.splice(si, 1); render();
    snack("已刪除小節「" + (s.title || "（無標題）") + "」，過去的打勾還在", function () { g.subs.splice(Math.min(si, g.subs.length), 0, snap); render(); });
  }

  // ---------- 底部抽屜：編輯單一項目 ----------
  var sheet, scrim;
  function ensureSheet() {
    if (sheet) return;
    scrim = el("div", "ed-scrim"); scrim.hidden = true; on(scrim, "click", function () { if (sheet.dataset.kind === "item") closeSheet(); });
    sheet = el("div", "ed-sheet"); sheet.hidden = true; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true");
    document.body.appendChild(scrim); document.body.appendChild(sheet);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet && !sheet.hidden) closeSheet(); });
  }
  function closeSheet() { if (!sheet) return; sheet.hidden = true; scrim.hidden = true; document.body.classList.remove("ed-lock"); var id = sheetCtx; sheetCtx = null; if (id && draft) refreshRow(id); }
  function refreshRow(id) {
    var f = find(id), row = host.querySelector('.ed-row[data-id="' + id + '"]'); if (!f || !row) return;
    var nr = renderRow(f.it, !!f.parent); row.replaceWith(nr);
  }
  function row(label, node, hint) { var r = el("div", "sh-f"); r.appendChild(el("div", "sh-l", label)); r.appendChild(node); if (hint) r.appendChild(el("p", "sh-h", hint)); return r; }
  function sw(on_, label, fn) {
    var b = el("button", "sh-sw"); b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", on_ ? "true" : "false"); b.setAttribute("aria-label", label);
    on(b, "click", function () { var v = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", v ? "true" : "false"); fn(v); }); return b;
  }
  function numIn(v, max, label, fn) {
    var i = el("input", "sh-n"); i.type = "number"; i.inputMode = "numeric"; i.min = 0; i.max = max; i.value = v; i.setAttribute("aria-label", label);
    on(i, "input", function () { var n = Math.max(0, Math.min(max, parseInt(i.value, 10) || 0)); fn(n); }); return i;
  }
  function openSheet(id) {
    var f = find(id); if (!f) return; ensureSheet();
    var it = f.it, isKid = !!f.parent; sheetCtx = id; sheet.dataset.kind = "item"; sheet.textContent = "";
    var hd = el("div", "sh-hd"); hd.appendChild(el("span", "sh-grab"));
    var t = el("div", "sh-title", isKid ? "編輯子項目" : "編輯項目"); hd.appendChild(t);
    var ok = el("button", "ed-done", "完成"); ok.type = "button"; on(ok, "click", closeSheet); hd.appendChild(ok);
    sheet.appendChild(hd);
    var body = el("div", "sh-body"); sheet.appendChild(body);
    body.appendChild(row("名稱", field(it.t, "ed-in ed-it big", "項目名稱", 200, function (v) { it.t = v; })));
    // 計時
    if (!isKid || true) {
      var tw = el("div", "sh-tms");
      (function paint() {
        tw.textContent = "";
        (it.tm || []).forEach(function (tm, ti) {
          var r = el("div", "sh-tm");
          if (tm.seq) {
            r.appendChild(el("div", "sh-seq", "連續計時：" + tm.seq.length + " 段，共 " + fmt(tm.seq.reduce(function (a, s) { return a + s[0]; }, 0)) + "（內建，不能改；可以移除）"));
          } else {
            var rng = Array.isArray(tm.v), a = rng ? tm.v[0] : tm.v, b = rng ? tm.v[1] : tm.v;
            var seg = el("div", "sh-seg"); [["固定", false], ["範圍", true]].forEach(function (o) { var s = el("button", "", o[0]); s.type = "button"; s.setAttribute("aria-pressed", String(rng === o[1])); on(s, "click", function () { tm.v = o[1] ? [a, Math.max(a, b)] : a; paint(); }); seg.appendChild(s); });
            r.appendChild(seg);
            var tr = el("div", "sh-time");
            function setv(x, y) { if (rng) { tm.v = [Math.max(1, x), Math.max(Math.max(1, x), y)]; } else tm.v = Math.max(1, x); }
            function pair(lbl, get, put) {
              if (lbl) tr.appendChild(el("span", "lb", lbl)); else tr.appendChild(el("span", "lb"));
              tr.appendChild(numIn(Math.floor(get() / 60), 360, lbl + "分鐘", function (n) { put(n * 60 + get() % 60); }));
              tr.appendChild(el("span", "u", "分"));
              tr.appendChild(numIn(get() % 60, 59, lbl + "秒", function (n) { put(Math.floor(get() / 60) * 60 + n); }));
              tr.appendChild(el("span", "u", "秒"));
            }
            pair(rng ? "最短" : "", function () { return a; }, function (v) { a = v; if (!rng) b = v; setv(a, b); });
            if (rng) pair("最長", function () { return b; }, function (v) { b = v; setv(a, b); });
            r.appendChild(tr);
            r.appendChild(field(tm.l, "ed-in sh-tl", "計時名稱（可空白，例如：操作）", 20, function (v) { tm.l = v; }));
          }
          r.appendChild(icon("ed-x", "移除這個計時", function () { it.tm.splice(ti, 1); if (!it.tm.length) delete it.tm; paint(); }));
          tw.appendChild(r);
        });
        if (!it.tm || it.tm.length < L.tms) { var ad = el("button", "ed-add", (it.tm && it.tm.length) ? "再加一個計時" : "加計時"); ad.type = "button"; on(ad, "click", function () { (it.tm = it.tm || []).push({ v: 60, l: "" }); paint(); }); tw.appendChild(ad); }
        else tw.appendChild(el("p", "sh-h", "最多 4 個計時"));
        if (!it.tm || !it.tm.length) tw.insertBefore(el("p", "sh-none", "沒有計時"), tw.firstChild);
      })();
      body.appendChild(row("計時", tw));
    }
    // 選配
    var opw = el("div", "sh-opt"); opw.appendChild(el("div", "sh-optt", "選配（想做才做）")); opw.appendChild(sw(!!it.opt, "選配", function (v) { if (v) it.opt = true; else delete it.opt; }));
    body.appendChild(row("", opw, "選配的項目有小小的「選配」標籤，不計入完成度與 n/m。"));
    // 註
    var plain = it.note && !/^步驟：/.test(it.note) ? it.note : "";
    var noteTa = field(plain, "ed-in", "短短的一句，會一直顯示在項目下面", 300, function (v) { if (/^步驟：/.test(it.note || "")) { it._noteTmp = v; } else if (v) it.note = v; else delete it.note; });
    if (!isKid && /^步驟：/.test(it.note || "")) { noteTa.disabled = true; noteTa.placeholder = "這個項目已經有「步驟」了（在下面）"; }
    body.appendChild(row("註", noteTa));
    // 小標行／步驟
    if (!isKid) {
      var stepsOwn = it.steps && it.steps.length, foldMode = /^步驟：/.test(it.note || "");
      var lines = foldMode ? it.note.replace(/^步驟：/, "").split(/\s*→\s*/) : (it.lines || []).slice();
      var lw = el("div", "sh-lines"), foldSw;
      function commit() {
        var ls = lines.map(function (x) { return x.trim(); }).filter(Boolean);
        delete it.lines;
        if (!stepsOwn) {
          if (foldMode) { if (ls.length) it.note = "步驟：" + ls.join(" → "); else delete it.note; }
          else { if (/^步驟：/.test(it.note || "")) delete it.note; if (ls.length) it.lines = ls; if (it._noteTmp !== undefined) { if (it._noteTmp) it.note = it._noteTmp; delete it._noteTmp; } }
        }
      }
      (function paintLines() {
        lw.textContent = "";
        if (stepsOwn) { lw.appendChild(el("p", "sh-h", "這個項目有內建的分段步驟（" + it.steps.length + " 段，各有計時），暫時不能在這裡改。")); return; }
        lines.forEach(function (x, li) {
          var r = el("div", "sh-line"); r.appendChild(el("span", "bead"));
          r.appendChild(field(x, "ed-in", "一行小標，例如：順時針轉 × 20", 120, function (v) { lines[li] = v; commit(); }, true));
          r.appendChild(icon("ed-x", "刪除這一行", function () { lines.splice(li, 1); commit(); paintLines(); }));
          lw.appendChild(r);
        });
        if (lines.length < L.lines) { var ad = el("button", "ed-add", "加一行小標"); ad.type = "button"; on(ad, "click", function () { lines.push(""); paintLines(); var ins = lw.querySelectorAll(".ed-in"); if (ins.length) ins[ins.length - 1].focus(); }); lw.appendChild(ad); }
        var fr = el("div", "sh-opt"); fr.appendChild(el("div", "sh-optt", "收進「步驟 ▾」"));
        foldSw = sw(foldMode, "收進步驟", function (v) { foldMode = v; if (v && it.note && !/^步驟：/.test(it.note)) { it._noteTmp = it.note; delete it.note; } commit(); openSheet(id); });
        fr.appendChild(foldSw); lw.appendChild(fr);
        lw.appendChild(el("p", "sh-h", "每一行會變成一個小標（前面有小念珠），箭頭 → 不用打。說明很長時打開「收進步驟」，平常就不佔版面。"));
      })();
      body.appendChild(row("小標／步驟", lw));
      // 子項目
      var kw = el("div", "sh-kids");
      (function paintKids() {
        kw.textContent = "";
        (it.kids || []).forEach(function (k, ki) {
          var r = el("div", "sh-line"); r.appendChild(el("span", "bead sq"));
          r.appendChild(field(k.t, "ed-in", "子項目名稱", 200, function (v) { k.t = v; }));
          r.appendChild(icon("ed-x", "刪除這個子項目", function () { it.kids.splice(ki, 1); if (!it.kids.length) delete it.kids; paintKids(); }));
          kw.appendChild(r);
        });
        if (!it.kids || it.kids.length < L.kids) {
          var ad = el("button", "ed-add", it.kids && it.kids.length ? "再加一個子項目" : "加子項目（這一項會變成父項）"); ad.type = "button";
          on(ad, "click", function () { (it.kids = it.kids || []).push({ id: newId("u"), t: "" }); paintKids(); var ins = kw.querySelectorAll(".ed-in"); ins[ins.length - 1].focus(); }); kw.appendChild(ad);
        }
      })();
      body.appendChild(row("子項目", kw, "父項的打勾 ＝ 全部子項都做了。"));
      // 移動
      if (f.sec) {
        var mv = el("div", "sh-mv"), sel = el("select", "sh-sel"); sel.setAttribute("aria-label", "移到哪個小節");
        draft.sections.forEach(function (g) { g.subs.forEach(function (s) { var o = el("option", "", g.title.replace(/～.*$/, "") + (s.title ? "・" + s.title : "")); o.value = s.id; if (s.id === f.sub.id) o.selected = true; sel.appendChild(o); }); });
        on(sel, "change", function () {
          var to = null; draft.sections.forEach(function (g) { g.subs.forEach(function (s) { if (s.id === sel.value) to = s; }); });
          if (to && to !== f.sub) { f.list.splice(f.i, 1); to.items.push(it); f = find(id); render(); closeSheet(); }
        });
        mv.appendChild(sel);
        var up = el("button", "ed-ghost", "上移"), dn = el("button", "ed-ghost", "下移"); up.type = dn.type = "button";
        on(up, "click", function () { var g = find(id); if (g.i > 0) { g.list.splice(g.i, 1); g.list.splice(g.i - 1, 0, g.it); render(); closeSheet(); openSheet(id); } });
        on(dn, "click", function () { var g = find(id); if (g.i < g.list.length - 1) { g.list.splice(g.i, 1); g.list.splice(g.i + 1, 0, g.it); render(); closeSheet(); openSheet(id); } });
        mv.appendChild(up); mv.appendChild(dn);
        body.appendChild(row("位置", mv));
      }
    }
    var del = el("button", "sh-del", "刪除這一項"); del.type = "button"; on(del, "click", function () { delItem(id); });
    body.appendChild(del); body.appendChild(el("p", "sh-h center", "刪除後 8 秒內可以復原；過去打的勾一律保留。"));
    sheet.hidden = false; scrim.hidden = false; document.body.classList.add("ed-lock");
    var first = body.querySelector(".ed-it"); if (first && !it.t) first.focus();
  }

  // ---------- 確認（還原、放棄） ----------
  function confirmSheet(title, lines, okLabel, danger, fn) {
    ensureSheet(); sheet.dataset.kind = "confirm"; sheet.textContent = "";
    var hd = el("div", "sh-hd"); hd.appendChild(el("span", "sh-grab")); hd.appendChild(el("div", "sh-title", title)); sheet.appendChild(hd);
    var b = el("div", "sh-body"); lines.forEach(function (l) { b.appendChild(el("p", "sh-p", l)); });
    var acts = el("div", "sh-acts");
    var no = el("button", "ed-ghost big", "先不要"); no.type = "button"; on(no, "click", function () { closeSheet(); });
    var yes = el("button", "ed-conf big" + (danger ? " danger" : ""), okLabel); yes.type = "button"; on(yes, "click", function () { closeSheet(); fn(); });
    acts.appendChild(no); acts.appendChild(yes); b.appendChild(acts); sheet.appendChild(b);
    sheet.hidden = false; scrim.hidden = false; document.body.classList.add("ed-lock"); no.focus();
  }
  function askReset() {
    confirmSheet("還原成預設清單？", ["你加的項目、改過的文字、順序和計時，會換回預設的清單。", "過去打過的勾都會保留，不會消失；你自己加的項目會留在「舊版清單的打卡」。", "這一步也會記在變更紀錄裡。"], "還原", true, function () { var r = API.reset(); leave(); toast(r.ok ? "已還原成預設清單" : r.error); });
  }
  function dirty() { return JSON.stringify(draft) !== JSON.stringify(orig); }
  function askCancel() { if (!dirty()) { leave(); return; } confirmSheet("放棄這次的修改？", ["按「放棄」會丟掉剛剛改的內容，清單維持原樣。"], "放棄", true, leave); }
  function finish() {
    var r = API.save(draft);
    if (!r.ok) { toast(r.error); return; }
    leave(); toast(r.changed ? "已儲存：" + r.summary : "沒有變更");
  }
  function toast(msg) { snack(msg); }

  // ---------- 進入／離開 ----------
  function enter() {
    draft = API.get(); orig = clone(draft); undo = [];
    document.body.classList.add("editing"); view.classList.add("is-editing"); host.hidden = false; btn.setAttribute("aria-pressed", "true");
    render(false); window.scrollTo(0, 0);
  }
  function leave() { closeSheet(); draft = null; host.hidden = true; host.textContent = ""; document.body.classList.remove("editing"); view.classList.remove("is-editing"); btn.setAttribute("aria-pressed", "false"); var s = document.getElementById("ed-snack"); if (s) s.hidden = true; }
  on(btn, "click", enter);

  // ---------- r7：✎ 的位置可以切換（Kelvin 還沒決定）。EDIT_ENTRY ＝ 預設位置；EDIT_ENTRY_TOGGLE ＝ 在 🔔 選單裡放一個小切換，方便比較 ----------
  var EDIT_ENTRY = "title";        // "title" ＝ 清單那一列的右邊（🔔 旁，預設）；"bell" ＝ 🔔 選單裡
  var EDIT_ENTRY_TOGGLE = true;   // 決定之後改成 false，小切換就不會出現
  var ENTRY_KEY = "eyeyoga.editEntry";   // 只存在這台裝置（localStorage），不進清單資料、不同步
  var home = btn.parentNode, bellPop = document.querySelector("#bellbar .bell-pop");
  function entryPref() { var v = null; try { v = localStorage.getItem(ENTRY_KEY); } catch (e) {} return v === "title" || v === "bell" ? v : (EDIT_ENTRY === "bell" ? "bell" : "title"); }
  var menuBtn = null, pick = null;
  function placeEntry() {
    var mode = entryPref();
    if (mode === "bell" && bellPop) {
      if (!menuBtn) {
        menuBtn = el("button", "bell-edit"); menuBtn.type = "button"; menuBtn.id = "edit-list-menu";
        menuBtn.appendChild(el("span", "pencil-ico")); menuBtn.appendChild(el("span", "", "編輯清單"));
        on(menuBtn, "click", function () { bellPop.hidden = true; var bb = document.querySelector("#bellbar .bell-btn"); if (bb) bb.setAttribute("aria-expanded", "false"); enter(); });
      }
      btn.hidden = true;
      bellPop.insertBefore(menuBtn, bellPop.firstChild);
    } else {
      btn.hidden = false;
      if (menuBtn && menuBtn.parentNode) menuBtn.parentNode.removeChild(menuBtn);
    }
    if (pick) pick.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === mode ? "true" : "false"); });
  }
  if (EDIT_ENTRY_TOGGLE && bellPop) {
    pick = el("div", "bell-entry"); pick.setAttribute("role", "group"); pick.setAttribute("aria-label", "編輯清單按鈕的位置");
    pick.appendChild(el("span", "bell-entry-l", "✎ 的位置"));
    var seg = el("div", "bell-entry-seg");
    [["title", "清單右上"], ["bell", "🔔 選單內"]].forEach(function (o) {
      var b = el("button", "", o[1]); b.type = "button"; b.dataset.v = o[0];
      on(b, "click", function () { try { localStorage.setItem(ENTRY_KEY, o[0]); } catch (e) {} placeEntry(); });
      seg.appendChild(b);
    });
    pick.appendChild(seg); bellPop.appendChild(pick);
  }
  placeEntry();
  window.eyeEditEntry = { get: entryPref, set: function (v) { try { localStorage.setItem(ENTRY_KEY, v); } catch (e) {} placeEntry(); } };
  window.addEventListener("beforeunload", function (e) { if (draft && dirty()) { e.preventDefault(); e.returnValue = ""; } });

  // ---------- 拖曳排序（只用把手；touch-action:none 只在把手上） ----------
  // 被拖的那一列留在原地變淡（當作落點），另外飛一份浮動的拷貝跟著手指走；放開時依 DOM 順序寫回草稿。
  function startDrag(e, rowEl) {
    if (e.button > 0) return; e.preventDefault();
    var h = e.currentTarget; try { h.setPointerCapture(e.pointerId); } catch (x) {}
    var r0 = rowEl.getBoundingClientRect(), dy = e.clientY - r0.top;
    var fl = rowEl.cloneNode(true); fl.classList.add("ed-float"); fl.style.cssText = "left:" + r0.left + "px;width:" + r0.width + "px;top:" + r0.top + "px";
    document.body.appendChild(fl); rowEl.classList.add("ghost"); document.body.classList.add("ed-dragging");
    var lastY = e.clientY, raf = 0;
    function place(y) {
      var list = null;
      host.querySelectorAll(".ed-items").forEach(function (L2) { var r = L2.getBoundingClientRect(); if (y >= r.top - 16 && y <= r.bottom + 16) list = L2; });
      if (!list) return;
      var kids = Array.prototype.filter.call(list.children, function (c) { return c !== rowEl && c.classList.contains("ed-row"); }), before = null;
      for (var i = 0; i < kids.length; i++) { var r = kids[i].getBoundingClientRect(); if (y < r.top + r.height / 2) { before = kids[i]; break; } }
      if (before) { if (rowEl.nextSibling !== before) list.insertBefore(rowEl, before); } else if (list.lastElementChild !== rowEl) list.appendChild(rowEl);
    }
    function move(ev) {
      if (ended) return; lastY = ev.clientY; fl.style.top = (ev.clientY - dy) + "px"; place(ev.clientY);
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; var vh = window.innerHeight; if (lastY < 100) window.scrollBy(0, -14); else if (lastY > vh - 100) window.scrollBy(0, 14); if (lastY < 100 || lastY > vh - 100) place(lastY); });
    }
    var ended = false;
    function up() {
      if (ended) return; ended = true;
      ["pointermove"].forEach(function (n) { h.removeEventListener(n, move); window.removeEventListener(n, move); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { h.removeEventListener(n, up); window.removeEventListener(n, up); });
      fl.remove(); rowEl.classList.remove("ghost"); document.body.classList.remove("ed-dragging");
      var order = {};
      host.querySelectorAll(".ed-items").forEach(function (L2) { order[L2.dataset.sub] = Array.prototype.map.call(L2.children, function (c) { return c.dataset && c.dataset.id; }).filter(Boolean); });
      var byId = {}; eachItem(function (it) { byId[it.id] = it; });
      draft.sections.forEach(function (g) { g.subs.forEach(function (s) { s.items = (order[s.id] || []).map(function (i) { return byId[i]; }).filter(Boolean); }); });
      draft.diet.items = (order.diet || []).map(function (i) { return byId[i]; }).filter(Boolean);
      render();
    }
    ["pointermove"].forEach(function (n) { h.addEventListener(n, move); window.addEventListener(n, move); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { h.addEventListener(n, up); window.addEventListener(n, up); });
  }
  window.EYRoutineEdit = { enter: enter, leave: leave, openSheet: openSheet, askReset: askReset, askCancel: askCancel, draft: function () { return draft; } };
})();
