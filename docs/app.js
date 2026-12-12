(function () {
  "use strict";

  // ---------- 清單內容（取自 每日練習.md） ----------
  var GROUPS = [
    { id: "g1", title: "起床、還躺在床上", time: "1–2 分", items: [
      ["g1a", "閉眼繞順時針 30 圈"],
      ["g1b", "閉眼繞逆時針 30 圈"],
      ["g1c", "習慣後再繞無限∞"]
    ]},
    { id: "g2", title: "早上・出門開車前", time: "10–30 分",
      intro: "照「眼睛瑜珈 3 步驟」的順序：",
      outro: "只有在出門前、人不在車上時做。開車時不要看太陽、不要做練習。",
      subs: [
      { title: "暖身", items: [
        ["g2a", "放鬆全身肌肉：轉頭、轉肩膀、開胸、上下左右側面伸展（2–3 分）"],
        ["g2b", "洗眼睛：500cc 水加約 1 個布丁匙的岩鹽（粉色玫瑰鹽）（1–2 分）"],
        ["g2c", "頭部、眼周穴道按摩；敲頭／按摩頭（1–2 分）"],
        ["g2d", "掌敷休息（2 分）"]
      ]},
      { title: "重訓", items: [
        ["g2e", "眼外肌訓練：米字移動訓練、繞螺旋（2–3 分）"],
        ["g2f", "眼內肌訓練：遠近移動（1 分）"],
        ["g2g", "蝴蝶追視：幾何圖形、上下左右 N 字移動、遠近繞圈（2 分）"],
        ["g2h", "看模糊的目標：找一個有一點模糊的東西當目標，簡單、輕鬆地看；慢慢找到你可以看到的角度，之後順時針、逆時針轉（2 分）"]
      ]},
      { title: "修復", items: [
        ["g2i", "冷敷：眼球重訓做完後冷敷（2 分）"]
      ]},
      { title: "陽光（紅光）", items: [
        ["g2j", "早上，用太陽光（紅光）看眼球 5 分鐘；之後照背頭轉看太陽"],
        ["g2k", "如果沒辦法在日出時看太陽，就在太陽上來時輕輕看，用打 pulse 的方式，遮開、遮開（5 分）"]
      ]}
    ]},
    { id: "g3", title: "上班・看螢幕空檔", time: "每次約 6 分",
      outro: "建議放的時間：上午一次、下午一次；如果某天很忙，做一次也好。",
      items: [
      ["g3a", "用眼 30 分鐘 → 做 6 分鐘掌敷（3010 修復），每天頻繁多次"],
      ["g3b", "看近的或慢速時，盡量習慣裸視的放鬆，而不是戴眼鏡的緊繃"],
      ["g3c", "用 Seeing 的方式看，不要 looking"]
    ]},
    { id: "g4", title: "中午", time: "5–10 分", items: [
      ["g4a", "洗眼睛"],
      ["g4b", "掌敷"],
      ["g4c", "午餐：以悅性食物為主（穀類、豆類、堅果、水果、蔬菜），例如加一份深綠色蔬菜和一份水果"]
    ]},
    { id: "g5", title: "下班後・黃昏", time: "10–15 分", items: [
      ["g5a", "黃昏時，如果看得到太陽：用太陽光（紅光）看眼球 5 分鐘，用打 pulse 的方式，遮開、遮開"],
      ["g5b", "暖身：轉頭、轉肩膀、開胸、伸展"],
      ["g5c", "穴位：肝經太衝穴、大椎穴、睛明穴、膻中穴"],
      ["g5d", "手指：Finger yoga；大拇指換手指訓練"],
      ["g5e", "赤足"],
      ["g5f", "洗眼睛（晚上）"],
      ["g5g", "晚上少做眼球重訓，多做暖身和放鬆"]
    ]},
    { id: "g6", title: "睡前", time: "5–10 分", items: [
      ["g6a", "熱敷：眼睛疲勞、睡前可以蒸臉、毛巾熱敷眼睛（3 分）"],
      ["g6b", "掌敷"],
      ["g6c", "躺著擺頭／擺腿"],
      ["g6d", "光皂修復：瑜珈大休息式躺平時，閉眼將光皂放在眼睛上方（有的話）"],
      ["g6e", "老師課堂提到：不要用枕頭，對頸椎不好"]
    ]},
    { id: "g7", title: "週末（台中）", time: "只在週六、週日顯示", weekend: true,
      intro: "週末時間比較完整，可以把早上的 3 步驟拉長到 30 分鐘，再把平日沒時間做的項目補上：",
      items: [
      ["g7a", "早上：完整 3 步驟（暖身 → 重訓 → 修復），約 30 分"],
      ["g7b", "早上或黃昏：陽光（紅光）5 分"],
      ["g7c", "動態視力：上 U 拋球、下 V 丟球（需要有人一起丟球時再做）"],
      ["g7d", "單眼訓練：重訓時遮單眼練習，強化弱勢眼（有眼罩的話）"],
      ["g7e", "赤足、Finger yoga、大拇指換手指訓練"],
      ["g7f", "阿育吠陀按摩指環：按摩手指、腳指（有的話）"],
      ["g7g", "早中晚洗眼睛、掌敷照常做"]
    ]},
    { id: "g8", title: "每日飲食小勾選", time: "", items: [
      ["g8a", "一份深綠色蔬菜（菠菜、地瓜葉、空心菜…）"],
      ["g8b", "一份水果（芭樂、奇異果、藍莓…）"],
      ["g8c", "一份堅果或全穀（核桃、糙米…）"],
      ["g8d", "少吃油炸、高糖、加工食品"]
    ]},
    { id: "g9", title: "老師課堂重點（其他生活習慣）", time: "", items: [
      ["g9a", "牙膏：老師提到含氟牙膏不好（老師 2）"]
    ]}
  ];

  function groupItems(g) {
    var out = [];
    (g.items || []).forEach(function (i) { out.push(i); });
    (g.subs || []).forEach(function (s) { s.items.forEach(function (i) { out.push(i); }); });
    return out;
  }
  function itemsForDate(ds) {
    var we = isWeekend(ds), ids = [];
    GROUPS.forEach(function (g) {
      if (g.weekend && !we) return;
      groupItems(g).forEach(function (i) { ids.push(i[0]); });
    });
    return ids;
  }

  // ---------- 日期工具 ----------
  var DOW = ["日", "一", "二", "三", "四", "五", "六"];
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toStr(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return toStr(d); }
  function isWeekend(s) { var w = parse(s).getDay(); return w === 0 || w === 6; }
  function today() { return toStr(new Date()); }
  function labelOf(s) {
    var d = parse(s);
    return d.getFullYear() + " 年 " + (d.getMonth() + 1) + " 月 " + d.getDate() + " 日（週" + DOW[d.getDay()] + "）";
  }
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  function validDate(s) { return typeof s === "string" && DATE_RE.test(s) && toStr(parse(s)) === s; }

  // ---------- 儲存 ----------
  var KEY = "eyeyoga.tracker.v1";
  var memoryOnly = false, memoryData = null;
  function emptyData() { return { version: 1, checks: {}, entries: [], deleted: [] }; }
  function load() {
    if (memoryOnly) return memoryData;
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return emptyData();
      return sanitize(JSON.parse(raw)) || emptyData();
    } catch (e) {
      memoryOnly = true; memoryData = emptyData();
      showStorageWarning();
      return memoryData;
    }
  }
  var data;
  function saveLocal() {
    if (memoryOnly) { memoryData = data; return; }
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { memoryOnly = true; memoryData = data; showStorageWarning(); }
  }
  // 使用者每次修改資料都走這裡：存本機，並標記「待上傳到 GitHub」
  function save() { saveLocal(); markDirty(); }
  function showStorageWarning() {
    var el = document.getElementById("data-msg");
    el.hidden = false; el.className = "msg bad";
    el.textContent = "這個瀏覽器無法使用 localStorage，資料只會暫存在目前頁面，關閉就會消失。請記得匯出 JSON。";
  }

  function num(v) { if (typeof v === "number") return isFinite(v) ? v : null; if (typeof v === "string" && v.trim() !== "" && isFinite(Number(v))) return Number(v); return null; }
  function cleanRx(r) {
    var o = {};
    if (!r || typeof r !== "object") return o;
    var s = num(r.sph), c = num(r.cyl), a = num(r.axis);
    if (s !== null && Math.abs(s) <= 30) o.sph = s;
    if (c !== null && Math.abs(c) <= 10) o.cyl = c;
    if (a !== null && a >= 0 && a <= 180 && Math.floor(a) === a) o.axis = a;
    return o;
  }
  function cleanEntry(e) {
    if (!e || typeof e !== "object" || !validDate(e.date)) return null;
    var r = num(e.r), l = num(e.l);
    if (r === null || l === null || r <= 0 || l <= 0 || r > 3 || l > 3) return null;
    var rx = e.rx && typeof e.rx === "object" ? e.rx : {};
    return {
      id: typeof e.id === "string" && e.id && e.id.length <= 60 ? e.id : newId(),
      date: e.date, r: r, l: l,
      rx: { r: cleanRx(rx.r), l: cleanRx(rx.l) },
      note: typeof e.note === "string" ? e.note.slice(0, 2000) : ""
    };
  }
  function sanitize(d) {
    if (!d || typeof d !== "object") return null;
    var out = emptyData();
    if (d.checks && typeof d.checks === "object") {
      Object.keys(d.checks).forEach(function (k) {
        if (!validDate(k) || !Array.isArray(d.checks[k])) return;
        var ids = d.checks[k].filter(function (x) { return typeof x === "string" && x.length <= 20; });
        if (ids.length) out.checks[k] = Array.from(new Set(ids));
      });
    }
    if (Array.isArray(d.entries)) {
      d.entries.forEach(function (e) { var c = cleanEntry(e); if (c) out.entries.push(c); });
    }
    if (Array.isArray(d.deleted)) {
      out.deleted = Array.from(new Set(d.deleted.filter(function (x) { return typeof x === "string" && x && x.length <= 60; })));
    }
    return out;
  }
  function newId() { return "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  // 合併兩份資料：每天的打勾取聯集；視力紀錄依 id 合併（同 id 以 incoming 為準），
  // 內容完全相同（日期、視力、備註）但 id 不同的視為重複；已刪除的 id 不會復活。
  function mergeData(base, incoming) {
    var out = emptyData();
    [base, incoming].forEach(function (src) {
      Object.keys(src.checks).forEach(function (d) {
        out.checks[d] = Array.from(new Set((out.checks[d] || []).concat(src.checks[d])));
      });
    });
    var del = new Set((base.deleted || []).concat(incoming.deleted || []));
    out.deleted = Array.from(del);
    var byId = {}, order = [];
    base.entries.concat(incoming.entries).forEach(function (e) {
      if (del.has(e.id)) return;
      if (!(e.id in byId)) order.push(e.id);
      byId[e.id] = e;
    });
    var seen = {};
    order.forEach(function (id) {
      var e = byId[id], k = e.date + "|" + e.r + "|" + e.l + "|" + e.note + "|" + JSON.stringify(e.rx);
      if (seen[k]) return;
      seen[k] = true; out.entries.push(e);
    });
    return out;
  }

  // ---------- 小工具 ----------
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // ---------- 分頁 ----------
  var TABS = ["today", "vision", "data", "settings"];
  function showTab(name) {
    TABS.forEach(function (t) {
      var on = t === name;
      $("tab-" + t).setAttribute("aria-selected", on ? "true" : "false");
      $("view-" + t).hidden = !on;
    });
    if (name === "vision") renderChart();
  }
  TABS.forEach(function (t) { $("tab-" + t).addEventListener("click", function () { showTab(t); }); });

  // ---------- 今日打卡 ----------
  var selDate, calMonth;

  function checkedSet(ds) { return new Set(data.checks[ds] || []); }
  function dayStats(ds) {
    var ids = itemsForDate(ds), set = checkedSet(ds), n = 0;
    ids.forEach(function (i) { if (set.has(i)) n++; });
    return { done: n, total: ids.length, any: n > 0 };
  }
  function levelOf(ds) {
    var s = dayStats(ds);
    if (!s.any) return 0;
    if (s.done === s.total) return 3;
    if (s.done * 2 >= s.total) return 2;
    return 1;
  }

  function renderChecklist() {
    var box = $("checklist");
    box.textContent = "";
    var set = checkedSet(selDate), we = isWeekend(selDate);
    GROUPS.forEach(function (g) {
      if (g.weekend && !we) return;
      var card = el("section", "card group");
      var h = el("h2", "", g.title);
      if (g.time) h.appendChild(el("small", "", g.time));
      card.appendChild(h);
      if (g.intro) card.appendChild(el("p", "note", g.intro));
      function addItems(list) {
        list.forEach(function (it) {
          var lab = el("label", "item");
          var cb = document.createElement("input");
          cb.type = "checkbox"; cb.dataset.id = it[0]; cb.checked = set.has(it[0]);
          cb.addEventListener("change", onToggle);
          lab.appendChild(cb); lab.appendChild(el("span", "", it[1]));
          card.appendChild(lab);
        });
      }
      if (g.items) addItems(g.items);
      (g.subs || []).forEach(function (s) { card.appendChild(el("h3", "", s.title)); addItems(s.items); });
      if (g.outro) card.appendChild(el("p", "note", g.outro));
      box.appendChild(card);
    });
  }

  function onToggle(ev) {
    var id = ev.target.dataset.id, cur = new Set(data.checks[selDate] || []);
    if (ev.target.checked) cur.add(id); else cur.delete(id);
    if (cur.size) data.checks[selDate] = Array.from(cur); else delete data.checks[selDate];
    save();
    renderSummary();
  }

  function streaks() {
    var days = Object.keys(data.checks).filter(function (d) { return dayStats(d).any; }).sort();
    var set = new Set(days), best = 0, run = 0, prev = null;
    days.forEach(function (d) {
      run = prev && addDays(prev, 1) === d ? run + 1 : 1;
      if (run > best) best = run;
      prev = d;
    });
    var t = today(), cur = 0, d = set.has(t) ? t : addDays(t, -1);
    while (set.has(d)) { cur++; d = addDays(d, -1); }
    var ym = t.slice(0, 7), m = days.filter(function (x) { return x.slice(0, 7) === ym; }).length;
    return { cur: cur, best: best, month: m };
  }

  function renderSummary() {
    var s = dayStats(selDate);
    $("day-label").textContent = labelOf(selDate) + (selDate === today() ? "・今天" : "");
    $("day-count").textContent = "已完成 " + s.done + " / " + s.total + " 項";
    $("day-bar").style.width = (s.total ? Math.round(s.done / s.total * 100) : 0) + "%";
    $("day-today").hidden = selDate === today();
    var st = streaks();
    $("streak").textContent = st.cur; $("best").textContent = st.best; $("month-days").textContent = st.month;
    renderCalendar();
  }

  function renderCalendar() {
    var first = parse(calMonth + "-01");
    $("cal-title").textContent = first.getFullYear() + " 年 " + (first.getMonth() + 1) + " 月";
    var cal = $("calendar");
    cal.textContent = "";
    DOW.forEach(function (d) { cal.appendChild(el("div", "dow", d)); });
    for (var i = 0; i < first.getDay(); i++) cal.appendChild(el("div", "cell blank"));
    var n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), t = today();
    for (var day = 1; day <= n; day++) {
      var ds = calMonth + "-" + pad(day), s = dayStats(ds);
      var b = el("button", "cell s" + levelOf(ds), String(day));
      b.type = "button";
      if (ds === t) b.classList.add("today");
      if (ds === selDate) b.classList.add("sel");
      b.setAttribute("aria-label", labelOf(ds) + "，完成 " + s.done + " / " + s.total + " 項");
      b.dataset.date = ds;
      b.addEventListener("click", function (e) { goDate(e.currentTarget.dataset.date); });
      cal.appendChild(b);
    }
  }

  function goDate(ds) {
    selDate = ds;
    calMonth = ds.slice(0, 7);
    renderChecklist(); renderSummary();
  }
  $("day-prev").addEventListener("click", function () { goDate(addDays(selDate, -1)); });
  $("day-next").addEventListener("click", function () { goDate(addDays(selDate, 1)); });
  $("day-today").addEventListener("click", function () { goDate(today()); });
  function shiftMonth(n) {
    var d = parse(calMonth + "-01"); d.setMonth(d.getMonth() + n);
    calMonth = toStr(d).slice(0, 7); renderCalendar();
  }
  $("cal-prev").addEventListener("click", function () { shiftMonth(-1); });
  $("cal-next").addEventListener("click", function () { shiftMonth(1); });

  // ---------- 視力紀錄 ----------
  var editingId = null;
  function fmtN(n, d) { return n.toFixed(d); }
  function fmtSigned(n) { return (n > 0 ? "+" : "") + n.toFixed(2); }
  function sortedEntries() {
    return data.entries.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  function rxText(r) {
    var p = [];
    if (r.sph !== undefined) p.push("球面 " + fmtSigned(r.sph));
    if (r.cyl !== undefined) p.push("散光 " + fmtSigned(r.cyl));
    if (r.axis !== undefined) p.push("軸度 " + r.axis);
    return p.join("、");
  }

  function renderEntries() {
    var box = $("entries");
    box.textContent = "";
    var list = sortedEntries().reverse();
    if (!list.length) { box.appendChild(el("div", "empty", "還沒有紀錄。填寫上方表單新增第一筆。")); return; }
    list.forEach(function (e) {
      var row = el("div", "entry");
      var head = el("div", "head"); head.appendChild(el("span", "", e.date)); row.appendChild(head);
      var vals = el("div", "vals");
      vals.appendChild(el("span", "tag-r", "右眼 " + fmtN(e.r, 2).replace(/0$/, "")));
      vals.appendChild(el("span", "tag-l", "左眼 " + fmtN(e.l, 2).replace(/0$/, "")));
      row.appendChild(vals);
      var rr = rxText(e.rx.r), ll = rxText(e.rx.l);
      if (rr) row.appendChild(el("div", "rxline", "右眼眼鏡：" + rr));
      if (ll) row.appendChild(el("div", "rxline", "左眼眼鏡：" + ll));
      if (e.note) row.appendChild(el("div", "enote", e.note));
      var acts = el("div", "acts");
      var be = el("button", "", "編輯"), bd = el("button", "danger", "刪除");
      be.type = "button"; bd.type = "button";
      be.addEventListener("click", function () { startEdit(e.id); });
      bd.addEventListener("click", function () {
        if (confirm("刪除 " + e.date + " 這筆紀錄？")) {
          data.entries = data.entries.filter(function (x) { return x.id !== e.id; });
          if (data.deleted.indexOf(e.id) < 0) data.deleted.push(e.id);
          if (editingId === e.id) resetForm();
          save(); renderEntries(); renderChart();
        }
      });
      acts.appendChild(be); acts.appendChild(bd); row.appendChild(acts);
      box.appendChild(row);
    });
  }

  var SVGNS = "http://www.w3.org/2000/svg";
  function s(tag, attrs, text) {
    var e = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function renderChart() {
    var wrap = $("chart-wrap");
    wrap.textContent = "";
    var list = sortedEntries();
    if (!list.length) { wrap.appendChild(el("div", "empty", "新增紀錄後，這裡會顯示右眼與左眼的視力折線圖。")); return; }
    var leg = el("div", "chart-legend");
    var a = el("span", "tag-r", "● 右眼（實線）"), b = el("span", "tag-l", "■ 左眼（虛線）");
    leg.appendChild(a); leg.appendChild(b); wrap.appendChild(leg);

    var W = 360, H = 240, L = 36, R = 14, T = 12, B = 34;
    var maxV = 1;
    list.forEach(function (e) { maxV = Math.max(maxV, e.r, e.l); });
    maxV = Math.ceil(maxV * 5) / 5;
    var t0 = parse(list[0].date).getTime(), t1 = parse(list[list.length - 1].date).getTime();
    function X(d) {
      if (t1 === t0) return L + (W - L - R) / 2;
      return L + (parse(d).getTime() - t0) / (t1 - t0) * (W - L - R);
    }
    function Y(v) { return T + (1 - v / maxV) * (H - T - B); }
    var svg = s("svg", { "class": "chart", viewBox: "0 0 " + W + " " + H, role: "img",
      "aria-label": "右眼與左眼裸視視力隨時間變化的折線圖，共 " + list.length + " 筆紀錄" });
    var step = maxV > 1.6 ? 0.4 : 0.2;
    for (var v = 0; v <= maxV + 1e-9; v += step) {
      svg.appendChild(s("line", { "class": "grid", x1: L, x2: W - R, y1: Y(v), y2: Y(v) }));
      svg.appendChild(s("text", { x: L - 6, y: Y(v) + 4, "text-anchor": "end" }, v.toFixed(1)));
    }
    svg.appendChild(s("line", { "class": "axis", x1: L, x2: L, y1: T, y2: H - B }));
    svg.appendChild(s("line", { "class": "axis", x1: L, x2: W - R, y1: H - B, y2: H - B }));
    // x 軸標籤：頭、尾（與中間）
    var labs = list.length === 1 ? [list[0].date] : [list[0].date, list[list.length - 1].date];
    labs.forEach(function (d, i) {
      var anchor = labs.length === 1 ? "middle" : (i === 0 ? "start" : "end");
      svg.appendChild(s("text", { x: labs.length === 1 ? X(d) : (i === 0 ? L : W - R), y: H - B + 16, "text-anchor": anchor }, d.slice(2)));
    });
    function draw(key, cls, dotShape) {
      var pts = list.map(function (e) { return X(e.date).toFixed(1) + "," + Y(e[key]).toFixed(1); });
      if (list.length > 1) svg.appendChild(s("polyline", { "class": cls, points: pts.join(" ") }));
      list.forEach(function (e) {
        var x = X(e.date), y = Y(e[key]), dot;
        if (dotShape === "c") dot = s("circle", { "class": "dot-r", cx: x, cy: y, r: 4.5 });
        else dot = s("rect", { "class": "dot-l", x: x - 4, y: y - 4, width: 8, height: 8 });
        var t = s("title", {}, e.date + " " + (key === "r" ? "右眼 " : "左眼 ") + e[key]);
        dot.appendChild(t); svg.appendChild(dot);
      });
    }
    draw("l", "line-l", "s");
    draw("r", "line-r", "c");
    wrap.appendChild(svg);
  }

  function setErr(msg) { var e = $("form-error"); e.hidden = !msg; e.textContent = msg || ""; }
  function parseNum(str) {
    str = String(str).trim().replace(",", ".");
    if (str === "") return null;
    return /^[+-]?\d*\.?\d+$/.test(str) ? Number(str) : NaN;
  }
  function readRx(prefix, name) {
    var sph = parseNum($(prefix + "-sph").value), cyl = parseNum($(prefix + "-cyl").value), ax = parseNum($(prefix + "-axis").value);
    var o = {};
    if (Number.isNaN(sph) || (sph !== null && Math.abs(sph) > 30)) throw new Error(name + "球面請填數字（-30 到 +30）");
    if (Number.isNaN(cyl) || (cyl !== null && Math.abs(cyl) > 10)) throw new Error(name + "散光請填數字（-10 到 +10）");
    if (Number.isNaN(ax) || (ax !== null && (ax < 0 || ax > 180 || Math.floor(ax) !== ax))) throw new Error(name + "軸度請填 0 到 180 的整數");
    if (cyl !== null && cyl !== 0 && ax === null) throw new Error(name + "有散光度數時，請一併填軸度");
    if (sph !== null) o.sph = sph; if (cyl !== null) o.cyl = cyl; if (ax !== null) o.axis = ax;
    return o;
  }
  function resetForm() {
    $("eye-form").reset();
    $("f-date").value = today();
    editingId = null;
    $("f-submit").textContent = "儲存紀錄"; $("f-cancel").hidden = true; setErr("");
  }
  function startEdit(id) {
    var e = data.entries.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    editingId = id;
    $("f-date").value = e.date; $("f-r").value = e.r; $("f-l").value = e.l;
    ["r", "l"].forEach(function (k) {
      var rx = e.rx[k];
      $("f-" + k + "-sph").value = rx.sph !== undefined ? rx.sph : "";
      $("f-" + k + "-cyl").value = rx.cyl !== undefined ? rx.cyl : "";
      $("f-" + k + "-axis").value = rx.axis !== undefined ? rx.axis : "";
    });
    $("f-note").value = e.note;
    $("f-submit").textContent = "更新紀錄"; $("f-cancel").hidden = false; setErr("");
    $("eye-form").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("f-cancel").addEventListener("click", resetForm);
  $("eye-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    try {
      var date = $("f-date").value;
      if (!validDate(date)) throw new Error("請選擇日期");
      var r = parseNum($("f-r").value), l = parseNum($("f-l").value);
      if (r === null || l === null) throw new Error("請填寫右眼和左眼的視力");
      if (Number.isNaN(r) || r <= 0 || r > 3) throw new Error("右眼視力請填 0.01 到 3 之間的小數，例如 0.2");
      if (Number.isNaN(l) || l <= 0 || l > 3) throw new Error("左眼視力請填 0.01 到 3 之間的小數，例如 0.9");
      var entry = { id: editingId || newId(), date: date, r: r, l: l,
        rx: { r: readRx("f-r", "右眼"), l: readRx("f-l", "左眼") }, note: $("f-note").value.trim() };
      if (editingId) data.entries = data.entries.map(function (x) { return x.id === editingId ? entry : x; });
      else data.entries.push(entry);
      save(); resetForm(); renderEntries(); renderChart();
    } catch (e) { setErr(e.message); }
  });

  // ---------- 匯出／匯入／清除 ----------
  function msg(text, bad) { var m = $("data-msg"); m.hidden = false; m.className = "msg" + (bad ? " bad" : ""); m.textContent = text; }

  $("btn-export").addEventListener("click", function () {
    var payload = { app: "eye-yoga-tracker", version: 1, exportedAt: new Date().toISOString(), checks: data.checks, entries: data.entries, deleted: data.deleted };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "eye-yoga-tracker-" + today() + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    msg("已匯出 " + a.download + "（" + Object.keys(data.checks).length + " 天打卡、" + data.entries.length + " 筆視力紀錄）。");
  });

  $("btn-import").addEventListener("click", function () { $("file-import").click(); });
  function importText(text) {
    var parsed;
    try { parsed = JSON.parse(text); } catch (e) { throw new Error("這不是有效的 JSON 檔"); }
    if (!parsed || typeof parsed !== "object" || (parsed.checks === undefined && parsed.entries === undefined)) throw new Error("檔案格式不符，找不到打卡或視力紀錄");
    var inc = sanitize(parsed);
    var days0 = Object.keys(data.checks).length, ent0 = data.entries.length;
    data = mergeData(data, inc);
    var addedDays = Object.keys(data.checks).length - days0, addedEntries = data.entries.length - ent0;
    save();
    return "匯入完成：新增 " + addedDays + " 天打卡、" + addedEntries + " 筆視力紀錄。";
  }
  $("file-import").addEventListener("change", function (ev) {
    var f = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try { msg(importText(String(rd.result))); refreshAll(); }
      catch (e) { msg(e.message, true); }
    };
    rd.onerror = function () { msg("讀取檔案失敗", true); };
    rd.readAsText(f);
  });
  window.__eyeImportText = importText; // 供自動測試使用

  $("btn-clear").addEventListener("click", function () {
    if (confirm("確定要清除全部打卡與視力紀錄嗎？無法復原。" + (getToken() ? "已連線 GitHub，雲端的資料也會一併被清空。" : "") + "建議先匯出備份。")) {
      data = emptyData(); save(); resetForm(); refreshAll(); msg("已清除全部資料。");
    }
  });

  function refreshAll() { renderChecklist(); renderSummary(); renderEntries(); renderChart(); }


  // ---------- GitHub 同步（Contents API） ----------
  var SYNC_REPO = "kelvin30708/eye-yoga-data", SYNC_FILE = "data.json";
  var TOKEN_KEY = "eyeyoga.token.v1", META_KEY = "eyeyoga.sync.v1";
  // GitHub 登入（GitHub App + Cloudflare Worker）。AUTH_WORKER 設為空字串就會完全停用登入按鈕。
  var AUTH_WORKER = "https://eye-yoga-auth.kelvin30708.workers.dev";
  var AUTH_KEY = "eyeyoga.auth.v1", AUTH_STATE_KEY = "eyeyoga.authstate.v1";
  var DEBOUNCE_MS = 3000, MAX_TRIES = 4;
  var meta = { sha: null, dirty: false, last: null };
  var localVersion = 0, busy = false, again = false, timer = null;

  try { var m0 = JSON.parse(localStorage.getItem(META_KEY) || "null"); if (m0 && typeof m0 === "object") meta = { sha: m0.sha || null, dirty: !!m0.dirty, last: m0.last || null }; } catch (e) {}
  function saveMeta() { try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {} }
  // 登入資料：{ access_token, expires_at, refresh_token, refresh_expires_at, login }（只存在這個瀏覽器的 localStorage）
  function getAuth() {
    try { var a = JSON.parse(localStorage.getItem(AUTH_KEY) || "null"); return a && typeof a.access_token === "string" ? a : null; } catch (e) { return null; }
  }
  function setAuth(a) { try { if (a) localStorage.setItem(AUTH_KEY, JSON.stringify(a)); else localStorage.removeItem(AUTH_KEY); } catch (e) {} }
  function getPat() { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; } }
  // 同步用的 token：有 GitHub 登入就用登入的，否則用手動貼的 Token
  function getToken() { var a = getAuth(); return a ? a.access_token : getPat(); }

  var refreshing = null;
  function authExpired(a, slackMs) { return !!(a && a.expires_at && Date.now() > a.expires_at - (slackMs || 0)); }
  // 登入的 access token 快過期時，透過 Worker 換新的；失敗時只有「確定被拒絕」才清除登入
  function refreshAuth() {
    var a = getAuth();
    if (!a || !a.refresh_token) return Promise.resolve(false);
    if (refreshing) return refreshing;
    refreshing = fetch(AUTH_WORKER + "/refresh", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: a.refresh_token }) }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (j) {
        if (res.status === 200 && j.access_token) {
          var now = Date.now(), n = parseInt(j.expires_in, 10), rn = parseInt(j.refresh_token_expires_in, 10);
          setAuth({ access_token: j.access_token, expires_at: n ? now + n * 1000 : null,
            refresh_token: j.refresh_token || a.refresh_token, refresh_expires_at: rn ? now + rn * 1000 : a.refresh_expires_at || null, login: a.login });
          return true;
        }
        if (res.status === 400 || res.status === 401) { setAuth(null); throw new SyncError("GitHub 登入已過期，請重新按「用 GitHub 登入」（401）", 401); }
        throw new SyncError("登入服務暫時無法使用（" + res.status + "），稍後再試", res.status);
      });
    }, function () { throw new SyncError("網路無法連線，恢復連線後會再試", 0); }).then(function (v) { refreshing = null; return v; }, function (e) { refreshing = null; throw e; });
    return refreshing;
  }
  function ensureFresh() { return authExpired(getAuth(), 60000) ? refreshAuth() : Promise.resolve(false); }

  function canonical(d) {
    var checks = {};
    Object.keys(d.checks).sort().forEach(function (k) { checks[k] = d.checks[k].slice().sort(); });
    var entries = d.entries.slice().sort(function (a, b) {
      return a.date === b.date ? (a.id < b.id ? -1 : 1) : (a.date < b.date ? -1 : 1);
    });
    return { app: "eye-yoga-tracker", version: 1, checks: checks, entries: entries, deleted: (d.deleted || []).slice().sort() };
  }
  function sameData(a, b) { return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b)); }
  function payloadOf(d) {
    var c = canonical(d);
    return JSON.stringify({ app: c.app, version: c.version, exportedAt: new Date().toISOString(), checks: c.checks, entries: c.entries, deleted: c.deleted }, null, 2) + "\n";
  }
  function encodeB64(str) {
    var bytes = new TextEncoder().encode(str), bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function decodeB64(b64) {
    var bin = atob(b64.replace(/\s/g, "")), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function SyncError(msg, status) { this.message = msg; this.status = status; }
  function explain(status, json) {
    var m = json && json.message ? String(json.message) : "";
    var viaLogin = !!getAuth();
    if (status === 401) return viaLogin ? "GitHub 登入已失效，請重新登入（401）" : "Token 無效、已過期或已被撤銷（401）";
    if (status === 403) return /rate limit/i.test(m) ? "超過 GitHub API 次數限制，請稍後再試（403）" : viaLogin ? "沒有權限：請確認 GitHub App 已安裝在 eye-yoga-data 並有 Contents 讀寫權限（403）" : "沒有權限：請確認 Token 的 Contents 權限是 Read and write（403）";
    if (status === 404) return "找不到 " + SYNC_REPO + "/" + SYNC_FILE + "，或" + (viaLogin ? "這個 GitHub App 沒有安裝在這個 repo" : " Token 沒有這個 repo 的權限") + "（404）";
    return "GitHub 回應 " + status + (m ? "：" + m : "");
  }
  function api(method, body, retried) {
    return ensureFresh().then(function () {
      var url = "https://api.github.com/repos/" + SYNC_REPO + "/contents/" + SYNC_FILE;
      var opt = { method: method, cache: "no-store", headers: {
        "Authorization": "Bearer " + getToken(), "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" } };
      if (body) { opt.body = JSON.stringify(body); opt.headers["Content-Type"] = "application/json"; }
      return fetch(url, opt).then(function (res) {
        return res.json().catch(function () { return null; }).then(function (json) { return { status: res.status, json: json }; });
      }, function () { throw new SyncError("網路無法連線，恢復連線後會再試", 0); });
    }).then(function (r) {
      // 登入的 token 被 GitHub 回 401：先試著換新的再重送一次
      if (r.status === 401 && !retried && getAuth() && getAuth().refresh_token) return refreshAuth().then(function () { return api(method, body, true); });
      return r;
    });
  }
  // 讀取雲端：回傳 { sha, data }；檔案不存在時 data 為 null
  function fetchRemote() {
    return api("GET").then(function (r) {
      if (r.status === 200 && r.json && typeof r.json.content === "string") {
        var parsed;
        try { parsed = sanitize(JSON.parse(decodeB64(r.json.content))); } catch (e) { parsed = null; }
        if (!parsed) throw new SyncError("雲端的 data.json 格式無法解析，為避免覆蓋已停止同步", 200);
        return { sha: r.json.sha, data: parsed };
      }
      if (r.status === 404) return { sha: null, data: null };
      throw new SyncError(explain(r.status, r.json), r.status);
    });
  }
  function putRemote(sha) {
    var body = { message: "Update tracker data " + new Date().toISOString(), content: encodeB64(payloadOf(data)) };
    if (sha) body.sha = sha;
    return api("PUT", body);
  }

  // 狀態顯示
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function timeStr(ts) { var d = new Date(ts); return pad2(d.getHours()) + ":" + pad2(d.getMinutes()); }
  function setStatus(kind, text) {
    var label = { off: "未連線", syncing: "同步中", ok: "已同步", error: "同步失敗" }[kind];
    var full = kind === "off" ? "未連線 GitHub，資料只存在這台裝置" : label + (text ? "：" + text : "");
    var b = $("sync-badge"), s = $("sync-status");
    b.textContent = kind === "off" ? "僅存本機" : label; b.className = "badge st-" + kind; b.title = full;
    s.textContent = full; s.className = "msg st-" + kind;
    $("btn-sync-now").disabled = !getToken() || busy;
    $("btn-token-forget").disabled = !getPat();
    var au = getAuth();
    $("token-state").textContent = au ? "已用 GitHub 登入" + (au.login ? "（" + au.login + "）" : "") + "，登入資料只存在這個瀏覽器的 localStorage。"
      : getPat() ? "這台裝置已儲存 Token（只存在這個瀏覽器的 localStorage）。" : "這台裝置還沒有登入或 Token。";
    renderLogin();
  }
  function setOkStatus() { setStatus("ok", meta.last ? "最後同步 " + timeStr(meta.last) : ""); }

  function markDirty() {
    localVersion++; meta.dirty = true; saveMeta();
    if (getToken()) { setStatus("syncing", "等待上傳變更…"); schedulePush(); }
  }
  function schedulePush() { clearTimeout(timer); timer = setTimeout(syncNow, DEBOUNCE_MS); }

  // 完整同步：先讀雲端，需要時合併，必要時上傳；上傳遇到 sha 衝突就重讀、合併、重試
  function syncNow() {
    clearTimeout(timer);
    if (!getToken()) { setStatus("off", ""); return Promise.resolve(); }
    if (busy) { again = true; return Promise.resolve(); }
    busy = true; setStatus("syncing", "正在與 GitHub 同步…");
    var tries = 0;
    function applyMerged(merged) {
      if (!sameData(merged, data)) { data = merged; saveLocal(); refreshAll(); }
    }
    function cycle(remote) {
      var v0 = localVersion;
      if (remote.data) {
        if (!meta.dirty) {
          applyMerged(remote.data);                          // 本機沒有未上傳的修改：以雲端為準
        } else if (remote.sha !== meta.sha) {
          applyMerged(mergeData(remote.data, data));         // 雲端被別處更新過：合併（本機修改優先）
        }                                                    // 否則雲端沒人動過：本機修改直接覆蓋（才能正確取消打勾、刪除）
        if (sameData(data, remote.data)) {
          meta.sha = remote.sha; if (localVersion === v0) meta.dirty = false; saveMeta(); return Promise.resolve();
        }
      }
      return putRemote(remote.sha).then(function (r) {
        if (r.status === 200 || r.status === 201) {
          meta.sha = r.json.content.sha;
          if (localVersion === v0) meta.dirty = false; else again = true;
          saveMeta(); return;
        }
        if ((r.status === 409 || r.status === 422) && ++tries < MAX_TRIES) {
          meta.dirty = true; meta.sha = null; saveMeta();    // 強制下一輪走合併
          return fetchRemote().then(cycle);
        }
        if (r.status === 409 || r.status === 422) throw new SyncError("同步衝突，重試 " + MAX_TRIES + " 次仍失敗，請稍後再試", r.status);
        throw new SyncError(explain(r.status, r.json), r.status);
      });
    }
    return fetchRemote().then(cycle).then(function () {
      meta.last = Date.now(); saveMeta(); busy = false; setOkStatus();
    }).catch(function (e) {
      busy = false; setStatus("error", e && e.message ? e.message : String(e));
    }).then(function () {
      if (again) { again = false; schedulePush(); }
    });
  }
  window.__eyeSyncNow = syncNow; // 供自動測試使用

  $("btn-token-save").addEventListener("click", function () {
    var v = $("token-input").value.trim();
    if (!v) { setStatus("error", "請先貼上 Token"); return; }
    try { localStorage.setItem(TOKEN_KEY, v); } catch (e) { setStatus("error", "無法儲存 Token（瀏覽器不允許 localStorage）"); return; }
    $("token-input").value = "";
    setAuth(null);                                    // 手動貼 Token 時，改用 Token（登入資料清掉，避免誰優先造成混淆）
    meta.sha = null; meta.dirty = true; saveMeta();   // 第一次連線：把本機資料和雲端合併
    syncNow();
  });
  $("btn-token-forget").addEventListener("click", function () {
    if (!confirm("忘記這台裝置上的 Token？本機資料會保留，之後不會再同步，直到重新貼上 Token。")) return;
    try { localStorage.removeItem(TOKEN_KEY); } catch (e) {}
    clearTimeout(timer); meta.sha = null; saveMeta();
    if (getToken()) setStatus("ok", ""); else setStatus("off", "");
  });

  // ---------- 用 GitHub 登入 ----------
  var loginAvailable = false, loginChecked = false;
  function renderLogin() {
    var au = getAuth();
    $("login-box").hidden = !(loginAvailable || au);   // 登入功能尚未啟用（或查不到）時不顯示按鈕
    $("btn-login").hidden = !!au;
    $("btn-logout").hidden = !au;
    $("login-user").textContent = au ? "已登入" + (au.login ? "：" + au.login : "") : "";
    if (loginChecked && !loginAvailable && !au) $("pat-details").open = true;   // 登入功能沒啟用時，直接展開手動貼 Token
  }
  function randState() {
    var b = new Uint8Array(24); crypto.getRandomValues(b);
    return Array.prototype.map.call(b, function (x) { return (x < 16 ? "0" : "") + x.toString(16); }).join("");
  }
  $("btn-login").addEventListener("click", function () {
    var s = randState();
    try { localStorage.setItem(AUTH_STATE_KEY, s); } catch (e) { setStatus("error", "無法登入（瀏覽器不允許 localStorage）"); return; }
    location.href = AUTH_WORKER + "/login?state=" + s;
  });
  $("btn-logout").addEventListener("click", function () {
    if (!confirm("登出 GitHub？本機資料會保留，之後不會再同步，直到重新登入。")) return;
    setAuth(null); clearTimeout(timer); meta.sha = null; saveMeta();
    if (getToken()) setStatus("ok", ""); else setStatus("off", "");
  });
  function fetchLogin(token) {
    return fetch("https://api.github.com/user", { headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github+json" } })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return j && j.login ? String(j.login) : ""; }, function () { return ""; });
  }
  // 從 GitHub 回來：Worker 把登入資料放在網址的 # 後面（不會送到任何伺服器）
  function handleAuthReturn() {
    var h = location.hash ? location.hash.replace(/^#/, "") : "";
    if (!/(^|&)(access_token|error)=/.test(h)) return Promise.resolve(false);
    var p = new URLSearchParams(h);
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    var expect = ""; try { expect = localStorage.getItem(AUTH_STATE_KEY) || ""; localStorage.removeItem(AUTH_STATE_KEY); } catch (e) {}
    showTab("settings");
    if (!expect || p.get("state") !== expect) { setStatus("error", "登入驗證碼不符，請重新按「用 GitHub 登入」"); return Promise.resolve("error"); }
    if (p.get("error") || !p.get("access_token")) {
      setStatus("error", p.get("error") === "access_denied" ? "你取消了 GitHub 登入" : "GitHub 登入失敗（" + (p.get("error") || "unknown") + "）");
      return Promise.resolve("error");
    }
    var now = Date.now(), n = parseInt(p.get("expires_in"), 10), rn = parseInt(p.get("refresh_token_expires_in"), 10), tok = p.get("access_token");
    return fetchLogin(tok).then(function (login) {
      setAuth({ access_token: tok, expires_at: n ? now + n * 1000 : null, refresh_token: p.get("refresh_token") || "",
        refresh_expires_at: rn ? now + rn * 1000 : null, login: login });
      meta.sha = null; meta.dirty = true; saveMeta();    // 第一次登入：把本機資料和雲端合併
      return true;
    });
  }
  // 登入功能是否已啟用：Worker 回報 GitHub App 設定完成才顯示按鈕
  function checkLoginAvailable() {
    if (!AUTH_WORKER) return Promise.resolve();
    return fetch(AUTH_WORKER + "/status", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { loginAvailable = !!(j && j.configured); }, function () { loginAvailable = false; })
      .then(function () { loginChecked = true; })
      .then(function () { renderLogin(); });
  }
  $("btn-sync-now").addEventListener("click", function () { syncNow(); });
  $("sync-badge").addEventListener("click", function () { showTab("settings"); });
  window.addEventListener("online", function () { if (getToken() && meta.dirty) syncNow(); });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && getToken() && !meta.dirty && !busy) syncNow();
  });

  // ---------- 啟動 ----------
  data = load();
  selDate = today(); calMonth = selDate.slice(0, 7);
  $("f-date").value = today();
  refreshAll();
  setStatus("off", "");
  handleAuthReturn().then(function (res) {
    if (getToken()) { setStatus("syncing", "正在與 GitHub 同步…"); syncNow(); } else if (res !== "error") setStatus("off", "");
  });
  checkLoginAvailable();
})();
