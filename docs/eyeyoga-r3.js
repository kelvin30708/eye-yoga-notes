/* eyeyoga-r3.js — 放在 app.js、highlights.js 之後（或併入 app.js 最後）。約 1.3 KB，不改 app.js 的任何函式。
   做五件事：① 標題含 Klee One 沒有的字 → 加 .h-fallback　② 日期標籤包 .dow　③ 內文 emoji 包 .emo（只包、不改文字）　④ 提醒條分句　⑤ 全部打勾 → #view-today.day-done ＋ 吉祥物跳一下 */
(function () {
  // 與 <link> 的 text= 完全同一份（klee-has.txt，301 字；已排除 檔 躺）。改了 <link> 的 text= 就要同步改這裡。
  var KLEE_HAS = "是好 !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~–—、・一三上下中事二五享亮人今他以份位作例修做備光入六其具出分列則前劃力動勾化午卡原古句可台同吠吸呼員問單四回圖在填增士外大天如學定實寸小工師常幕平年床度後復心忌意慣懶手打指擇數料新方日早明昏時暖月末本步每決況法注活流清源潤營物狀珈班瑜生用畫登的皮目看眼睛睡禁私程種穴空端筆答紀紅素練群習老肯育與色茶螢行表裸見規視觀訓記設說課護變貼資赤起足身車週選還部重錄鏡鐘門開間阿陀除陳陽隱雲面項題顏類食飲養驟黃點（），：";
  var HEAD = "h1,h2,h3,legend,details.kp>summary,.daylabel";
  var EMOJI = /\p{Extended_Pictographic}|[\uFE0F\u200D\s]/u;
  function needsFallback(el) {
    var t = el.textContent;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (EMOJI.test(c)) continue;                 // emoji／空白不算（emoji 本來就走 emoji 字體）
      if (KLEE_HAS.indexOf(c) < 0) return true;    // 只要有一個字 Klee 沒有 → 整個標題改走 Huninn
    }
    return false;
  }
  function headings(root) {
    root.querySelectorAll(HEAD).forEach(function (el) { var f = needsFallback(el); if (el.classList.contains("h-fallback") !== f) el.classList.toggle("h-fallback", f); });
  }
  function dow() {                                  // 「2026 年 12 月 14 日（週一）・今天」→ 「日（週一）・今天」不可斷行
    var el = document.getElementById("day-label"); if (!el || el.querySelector(".dow")) return;
    var m = /^(.*?)(\d+ 日（週.）(?:・今天)?)$/.exec(el.textContent); if (!m) return;
    el.textContent = ""; el.append(m[1]); var s = document.createElement("span"); s.className = "dow"; s.textContent = m[2]; el.append(s);
  }
  function emoji(root) {                            // 只把開頭的 emoji 用 <span class="emo"> 包起來；splitText 不會改變 textContent → 螢光筆位置安全
    root.querySelectorAll(".kp-table td:first-child").forEach(function (td) {
      var n = td.firstChild; if (!n || n.nodeType !== 3) return;
      var m = /^(\p{Extended_Pictographic}\uFE0F?)/u.exec(n.data); if (!m) return;
      var rest = n.splitText(m[1].length), s = document.createElement("span"); s.className = "emo"; s.setAttribute("aria-hidden", "true");
      s.textContent = m[1]; td.insertBefore(s, rest); n.remove();
    });
  }
  function clauses() {                              // 打卡頁的提醒條：以「，。」分成不可拆的片語（.nb），窄螢幕只會在逗號處換行；文字內容不變
    document.querySelectorAll("#view-today .warn").forEach(function (el) {
      if (el.querySelector(".wt") || el.children.length) return;
      var parts = el.textContent.match(/[^，、。；：！？]+[，、。；：！？]?/g); if (!parts || parts.length < 2) return;
      var w = document.createElement("span"); w.className = "wt"; el.textContent = ""; el.append(w);
      parts.forEach(function (p) { var s = document.createElement("span"); s.className = "nb"; s.textContent = p; w.append(s); });
    });
  }
  var wasDone = false, first = true;
  function done() {
    var v = document.getElementById("view-today"), all = v.querySelectorAll(".item input"), ok = all.length > 0 && v.querySelectorAll(".item input:checked").length === all.length;
    v.classList.toggle("day-done", ok);
    if (ok && !wasDone && !first) { var m = document.querySelector(".mascot"); if (m) { m.classList.add("happy"); m.addEventListener("animationend", function () { m.classList.remove("happy"); }, { once: true }); } }
    wasDone = ok; first = false;
  }
  var raf = 0;
  function run() { raf = 0; headings(document); dow(); emoji(document); clauses(); done(); }
  function schedule() { if (!raf) raf = requestAnimationFrame(run); }
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
  document.addEventListener("change", schedule);
  schedule();
})();
