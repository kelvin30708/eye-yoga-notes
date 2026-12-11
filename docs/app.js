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
  function emptyData() { return { version: 1, checks: {}, entries: [] }; }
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
  function save() {
    if (memoryOnly) { memoryData = data; return; }
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { memoryOnly = true; memoryData = data; showStorageWarning(); }
  }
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
    return out;
  }
  function newId() { return "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  // ---------- 小工具 ----------
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // ---------- 分頁 ----------
  var TABS = ["today", "vision", "data"];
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
    var payload = { app: "eye-yoga-tracker", version: 1, exportedAt: new Date().toISOString(), checks: data.checks, entries: data.entries };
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
    var inc = sanitize(parsed), addedDays = 0, addedEntries = 0;
    Object.keys(inc.checks).forEach(function (d) {
      var merged = new Set((data.checks[d] || []).concat(inc.checks[d]));
      if (!data.checks[d]) addedDays++;
      data.checks[d] = Array.from(merged);
    });
    inc.entries.forEach(function (e) {
      var idx = data.entries.findIndex(function (x) { return x.id === e.id; });
      if (idx >= 0) data.entries[idx] = e; else { data.entries.push(e); addedEntries++; }
    });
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
    if (confirm("確定要清除這個瀏覽器裡的全部打卡與視力紀錄嗎？無法復原。建議先匯出備份。")) {
      data = emptyData(); save(); resetForm(); refreshAll(); msg("已清除全部資料。");
    }
  });

  function refreshAll() { renderChecklist(); renderSummary(); renderEntries(); renderChart(); }

  // ---------- 啟動 ----------
  data = load();
  selDate = today(); calMonth = selDate.slice(0, 7);
  $("f-date").value = today();
  refreshAll();
})();
