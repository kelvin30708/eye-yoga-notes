(function () {
  "use strict";

  // ---------- 清單內容（取自 每日練習.md） ----------
  var LEGACY_GROUPS = [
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
        ["g2h", "看模糊的目標：找一個有一點模糊的東西當目標，簡單、輕鬆地看；慢慢找到你可以看到的角度，之後順時針、逆時針轉（2 分）"],
        ["g2l", "動態視力：上 U 拋球、下 V 丟球"],
        ["g2m", "單眼訓練：重訓時遮單眼練習，強化弱勢眼（有眼罩的話）"]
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
  ];

  function groupItems(g) {
    var out = [];
    (g.items || []).forEach(function (i) { out.push(i); });
    (g.subs || []).forEach(function (s) { s.items.forEach(function (i) { out.push(i); }); });
    return out;
  }
  function legacyItemsForDate(ds) {
    var we = isWeekend(ds), ids = [];
    LEGACY_GROUPS.forEach(function (g) {
      if (g.weekend && !we) return;
      groupItems(g).forEach(function (i) { ids.push(i[0]); });
    });
    return ids;
  }
  // 舊版清單（LEGACY_GROUPS）只用來保留歷史：舊 id 仍可被辨認、計入統計與日曆。
  var LEGACY_IDS = {}, LEGACY_LABEL = {}, LEGACY_ORDER = [];
  LEGACY_GROUPS.forEach(function (g) {
    groupItems(g).forEach(function (i) { LEGACY_IDS[i[0]] = true; LEGACY_LABEL[i[0]] = i[1]; LEGACY_ORDER.push(i[0]); });
  });

  // ---------- 新版每日流程（早安／午安／晚安） ----------
  // tm：計時器清單。T(秒或[最短,最長], 標籤)；Q([[秒,段名],…], 標籤) 是依序進行、每段結束敲一聲的連續計時。
  function T(v, l) { return { v: v, l: l || "" }; }
  function Q(a, l) { return { seq: a, l: l || "" }; }
  var DEFAULT_ROUTINE = [
    { id: "morning", title: "早安～身心醒過來", gloss: "喚醒、盥洗與禪定（約 40–45 分鐘）", subs: [
      { title: "床上喚醒（約 3 分鐘）", items: [
        { id: "r2wake1", t: "今天是美好的一天 × 3" },
        { id: "r2wake2", t: "伸懶腰，喚醒身體" },
        // r7：拆成三個各自可勾的子項（Kelvin 決定）。父項沿用 g1a；子項 id 固定為 g1a1／g1a2／g1a3。
        // 舊紀錄裡只勾了 g1a 的那一天 → 視為三個子項都做過（expandSet 的既有父項規則）。
        { id: "g1a", t: "閉眼眼球暖身", kids: [
          { id: "g1a1", t: "順時針轉 × 20" },
          { id: "g1a2", t: "逆時針轉 × 20" },
          { id: "g1a3", t: "無限符號 ∞ × 20" }
        ] }
      ]},
      { title: "下床與盥洗（約 8 分鐘）", items: [
        { id: "r2curtain", t: "拉開窗簾、鋪好被子" },
        { id: "r2brush", t: "刷牙洗臉，同時看著鏡子微笑" },
        { id: "g2b", t: "洗眼睛（1–2 分鐘）", tm: [T([60, 120])], note: "500cc 溫水加約 1 布丁匙粉色玫瑰岩鹽" },
        { id: "r2water", t: "喝水 300cc" }
      ]},
      { title: "身體放鬆與禪定（約 30–35 分鐘）", items: [
        { id: "g2a", t: "全身暖身（2–3 分鐘）",
          tm: [Q([[30, "轉頭"], [30, "轉肩膀"], [30, "開胸"], [15, "伸展：往上拉長脊椎"], [15, "伸展：往左側彎"], [15, "伸展：往右側彎"], [15, "伸展：放下、放鬆背部"]], "全程")],
          steps: [
            { t: "轉頭（30 秒）", d: "上下點頭、左右轉頭各 5 次，再順／逆時針慢轉各 3 圈", tm: [T(30)] },
            { t: "轉肩膀（30 秒）", d: "雙手自然垂放或輕搭肩膀，向前、向後繞大圈各 10 次", tm: [T(30)] },
            { t: "開胸（30 秒）", d: "雙手在背後十指交扣往後拉，挺胸、肩胛骨夾緊，深呼吸 3 次", tm: [T(30)] },
            { t: "上下左右側面伸展（60 秒）", d: "雙手十指交扣往上伸直拉長脊椎（15 秒）→ 往左、右側彎各停留 15 秒 → 雙手放下、微彎腰垂手放鬆背部（15 秒）",
              tm: [Q([[15, "往上拉長脊椎"], [15, "往左側彎"], [15, "往右側彎"], [15, "放下、放鬆背部"]], "")] }
          ] },
        { id: "r2sit", t: "靜坐（15 分鐘）", tm: [T(900)] },
        { id: "r2up", t: "上犬式（5 分鐘）", tm: [T(300)] },
        { id: "r2down", t: "下犬式（5 分鐘）", tm: [T(300)] },
        { id: "r2lie", t: "躺姿雙腳伸直放鬆（5 分鐘）", tm: [T(300)] },
        { id: "r2sutraAM", t: "讀誦《金剛經》", note: "時間充裕時進行，否則移至晚上", pair: "sutra", hint: "早上或晚上擇一，算一次" }
      ]}
    ]},
    { id: "noon", title: "午安～眼睛做體操", gloss: "眼球重訓與修復（約 15–18 分鐘）", intro: "建議在吃飯前，或飯後休息 15 分鐘再執行。", subs: [
      { title: "", items: [
        { id: "g2c", t: "頭部、眼周穴道按摩；輕敲／按摩頭部（1–2 分鐘）", tm: [T([60, 120])] },
        { id: "g2d", t: "掌敷休息（2 分鐘）", tm: [T(120)] },
        { id: "g2e", t: "眼外肌訓練（3 分鐘）", tm: [Q([[90, "米字移動"], [90, "繞螺旋"]], "全程")], kids: [
          { id: "g2e1", t: "米字移動（1.5 分鐘）", tm: [T(90)] },
          { id: "g2e2", t: "繞螺旋（1.5 分鐘）", tm: [T(90)] }
        ] },
        { id: "g2f", t: "眼內肌訓練：遠近焦點移動（1 分鐘）", tm: [T(60)] },
        { id: "g2g", t: "蝴蝶追視", kids: [
          { id: "g2g1", t: "上下左右 N 字移動（1.5 分鐘）", tm: [T(90)] },
          { id: "g2g2", t: "遠近繞圈（2 分鐘）", tm: [T(120)] }
        ] },
        { id: "g2h", t: "看模糊目標：找微模糊目標輕鬆看，找到能看清的角度後順、逆時針轉動（2 分鐘）", tm: [T(120)] },
        { id: "g2m", t: "單眼訓練：上述重訓搭配眼罩遮單眼練習，強化弱勢眼（選配）", opt: true },
        { id: "g2i", t: "冷敷來幫助眼睛修復（2 分鐘）", tm: [T(120)] }
      ]}
    ]},
    { id: "night", title: "晚安～睡前小整理", gloss: "彈性補強與家務", subs: [
      // r6 mock：Kelvin 要保留的舊清單項目（舊 id 沿用）。文字逐字照舊清單，只有計時器與「選配」是新加的。
      { title: "下班後・黃昏（10–15 分）", note: "晚上少做眼球重訓，多做暖身和放鬆", items: [
        { id: "g5a", t: "黃昏時，如果看得到太陽：用太陽光（紅光）看眼球 5 分鐘，用打 pulse 的方式，遮開、遮開", opt: true, tm: [T(300)], note: "頭要左右轉" },
        { id: "g5b", t: "暖身：轉頭、轉肩膀、開胸、伸展" },
        { id: "g5c", t: "穴位：肝經太衝穴、大椎穴、睛明穴、膻中穴", opt: true },
        { id: "g5d", t: "手指：Finger yoga；大拇指換手指訓練" },
        { id: "g5e", t: "赤足踩草地——放電、接地氣" },
        { id: "g5f", t: "洗眼睛（晚上）" }
      ]},
      { title: "視覺與靜心", items: [
        { id: "g2l", t: "動態視力訓練", kids: [
          { id: "g2l1", t: "上 U 拋球（35 次）" },
          { id: "g2l2", t: "下 V 丟球（35 次）" }
        ] },
        { id: "r2sutraPM", t: "讀誦《金剛經》（若早上未完成）", pair: "sutra", hint: "早上或晚上擇一，算一次" }
      ]},
      { title: "家務清潔（依省時動線排列，實際動手約 35–55 分鐘）", items: [
        { id: "r2wash", t: "洗衣服（操作 5 分鐘，洗衣機運轉約 40–50 分鐘）", tm: [T(300, "操作"), T([2400, 3000], "洗衣機運轉")],
          note: "步驟：貼身或易勾紗衣物裝洗衣袋 → 放入洗衣機並倒入洗衣精 → 啟動標準洗程（建議回家先按，利用運轉時間做其他清潔）" },
        { id: "r2sweep", t: "掃地（5–10 分鐘）", tm: [T([300, 600])],
          note: "步驟：先收起地上雜物與電線 → 由房間最內側往門口掃，加強牆角與床底 → 集中灰塵毛髮倒入垃圾桶" },
        { id: "r2mop", t: "拖地（10–15 分鐘）", tm: [T([600, 900])],
          note: "步驟：準備清水或稀釋地板清潔劑 → 拖把擰至微濕不滴水 → 由內往外以「Z 字形」拖過 → 開窗或開電風扇通風吹乾" },
        { id: "r2toilet", t: "洗廁所（10–15 分鐘）", tm: [T([600, 900]), T(120, "馬桶靜置")],
          note: "步驟：馬桶內緣倒清潔劑靜置 2 分鐘 → 刷洗洗手台與鏡面 → 刷洗馬桶內外 → 清理排水孔毛髮並刷洗地板 → 清水沖淨、用刮刀刮乾積水" },
        { id: "r2hang", t: "曬衣服（5–10 分鐘）", tm: [T([300, 600])],
          note: "步驟：洗完盡快取出避免悶臭 → 甩平衣物減少皺摺 → 上衣架（厚重衣物留間距加速晾乾）→ 掛至通風處" }
      ]},
      { title: "睡前（5–10 分）", note: "老師課堂提到：不要用枕頭，對頸椎不好", items: [
        { id: "g6a", t: "熱敷：眼睛疲勞、睡前可以蒸臉、毛巾熱敷眼睛（3 分）", tm: [T(180)] },
        { id: "g6b", t: "掌敷" },
        { id: "g6c", t: "躺著擺頭／擺腿" },
        { id: "g6d", t: "光皂修復：瑜珈大休息式躺平時，閉眼將光皂放在眼睛上方（有的話）", opt: true }
      ]}
    ]}
  ];
  // r6 mock：「每日飲食小勾選」——獨立小卡，另外計數 x/4，不列入 ROUTINE 的計分單位（完成慶祝不算它）
  var DEFAULT_DIET = { title: "每日飲食小勾選", items: [
    { id: "g8a", t: "一份深綠色蔬菜（菠菜、地瓜葉、空心菜…）" },
    { id: "g8b", t: "一份水果（芭樂、奇異果、藍莓…）" },
    { id: "g8c", t: "一份堅果或全穀（核桃、糙米…）" },
    { id: "g8d", t: "少吃油炸、高糖、加工食品" }
  ] };

  // 索引（r6：依「目前的清單」重建。沒編輯過 → 預設清單；編輯過 → data.routine）：新 id、父子關係、計分單位（選配不計；金剛經早晚同一單位）
  var ROUTINE, DIET, DIET_IDS, NEW_IDS, PARENTS, PARENT_OF, UNITS, LEGACY_ONLY, REMOVED;
  function buildIndex(r) {
    ROUTINE = r.sections; DIET = { id: "diet", title: r.diet.title, items: r.diet.items };
    NEW_IDS = {}; PARENTS = []; PARENT_OF = {}; UNITS = []; DIET_IDS = {}; LEGACY_ONLY = {}; REMOVED = {};
    DIET.items.forEach(function (i) { DIET_IDS[i.id] = true; });
    var unitMap = {};
    function walk(list) {
      list.forEach(function (it) {
        NEW_IDS[it.id] = true;
        if (it.kids) { PARENTS.push(it); PARENT_OF[it.id] = it; walk(it.kids); return; }
        if (it.opt) return;
        var k = it.pair || it.id;
        if (!unitMap[k]) { unitMap[k] = []; UNITS.push(unitMap[k]); }
        unitMap[k].push(it.id);
      });
    }
    ROUTINE.forEach(function (g) { g.subs.forEach(function (s) { walk(s.items); }); });
    DIET.items.forEach(function (i) { NEW_IDS[i.id] = true; });   // 飲食勾選是新清單的一部分（但不計分）
    (r.removed || []).forEach(function (x) { if (!NEW_IDS[x.id]) REMOVED[x.id] = x.t; });   // 使用者自己移掉的項目：歷史打勾保留、顯示原本的名字
    // 舊紀錄裡只存在於舊清單的 id（新清單沒有），會以「舊版清單的打卡」保留顯示
    Object.keys(LEGACY_IDS).forEach(function (k) { if (!NEW_IDS[k] && !REMOVED[k]) LEGACY_ONLY[k] = true; });
  }
  function applyRoutine() { buildIndex(data.routine || defaultRoutineObj()); }

  // ---------- r6：使用者可編輯的清單（data.routine）與變更紀錄（data.routineLog） ----------
  // data.routine = { version:1, updatedAt:<ms>, sections:[{id,title,gloss,intro?,subs:[{id,title,note?,items:[item]}]}], diet:{title,items:[{id,t}]}, removed:[{id,t,at}] }
  // item = { id, t, opt?, tm?, note?, hint?, pair?, lines?, steps?, kids? }（id 一旦建立就永遠不變；打勾紀錄只認 id，不認文字）
  // 沒有 data.routine（從沒編輯過）→ 用程式裡的預設清單 DEFAULT_ROUTINE。
  var ID_RE = /^[A-Za-z0-9_-]{1,20}$/;      // 20 = 雲端 practice_checks.item_id 的長度上限
  var LIM = { sections: 6, subs: 12, items: 40, total: 300, kids: 12, tms: 4, segs: 12, lines: 12, steps: 12, diet: 12, removed: 300, log: 200, ops: 40, json: 60000 };
  function cloneJ(x) { return JSON.parse(JSON.stringify(x)); }
  function str(v, n) { return typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, n) : ""; }
  function secOk(n) { return typeof n === "number" && isFinite(n) && n >= 1 && n <= 21600 && Math.floor(n) === n; }
  function msOk(n) { return typeof n === "number" && isFinite(n) && n >= 0 && n < 8.64e15; }

  function defaultRoutineObj() {
    var secs = cloneJ(DEFAULT_ROUTINE);
    secs.forEach(function (g) { g.subs.forEach(function (s, i) { s.id = g.id + "-" + (i + 1); }); });
    return { version: 1, updatedAt: 0, sections: secs, diet: cloneJ(DEFAULT_DIET), removed: [] };
  }
  function cleanTm(list) {
    if (!Array.isArray(list)) return undefined;
    var out = [];
    list.slice(0, LIM.tms).forEach(function (t) {
      if (!t || typeof t !== "object") return;
      var o = { l: str(t.l, 20) };
      if (Array.isArray(t.seq)) {
        var seq = [];
        t.seq.slice(0, LIM.segs).forEach(function (s) { if (Array.isArray(s) && secOk(s[0])) seq.push([s[0], str(s[1], 24)]); });
        if (!seq.length) return; o.seq = seq;
      } else if (Array.isArray(t.v)) {
        if (secOk(t.v[0]) && secOk(t.v[1]) && t.v[0] <= t.v[1]) o.v = [t.v[0], t.v[1]]; else return;
      } else if (secOk(t.v)) o.v = t.v; else return;
      out.push(o);
    });
    return out.length ? out : undefined;
  }
  var G1A_KIDS = [{ id: "g1a1", t: "順時針轉 × 20" }, { id: "g1a2", t: "逆時針轉 × 20" }, { id: "g1a3", t: "無限符號 ∞ × 20" }];
  function cleanItem(it, used, isKid, cnt) {
    if (!it || typeof it !== "object" || typeof it.id !== "string" || !ID_RE.test(it.id) || used[it.id]) return null;
    var t = str(it.t, 200); if (!t || ++cnt.n > LIM.total) return null;
    used[it.id] = 1;
    var o = { id: it.id, t: t }, v;
    if (it.opt) o.opt = true;
    if ((v = cleanTm(it.tm))) o.tm = v;
    if ((v = str(it.note, 300))) o.note = v;
    if (!isKid && it.id === "g1a" && !(Array.isArray(it.kids) && it.kids.length)) {
      // r7 遷移：第 2 輪存下的自訂清單裡，g1a 還是「一個勾＋三行小標」→ 換成三個子項（小標行拿掉，避免重複顯示）
      it = Object.assign({}, it, { kids: G1A_KIDS.map(function (k) { return { id: k.id, t: k.t }; }) });
      delete it.lines;
    }
    if ((v = str(it.hint, 100))) o.hint = v;
    if (typeof it.pair === "string" && ID_RE.test(it.pair)) o.pair = it.pair;
    if (Array.isArray(it.lines)) { v = it.lines.map(function (x) { return str(x, 120); }).filter(Boolean).slice(0, LIM.lines); if (v.length) o.lines = v; }
    if (!isKid && Array.isArray(it.steps)) {   // 內建的分段步驟（全身暖身）：編輯器不能改，但要原樣保留
      v = [];
      it.steps.slice(0, LIM.steps).forEach(function (s) {
        if (!s || typeof s !== "object" || !str(s.t, 120)) return;
        var so = { t: str(s.t, 120) }, d = str(s.d, 300), stm = cleanTm(s.tm);
        if (d) so.d = d; if (stm) so.tm = stm; v.push(so);
      });
      if (v.length) o.steps = v;
    }
    if (!isKid && Array.isArray(it.kids)) {
      v = it.kids.slice(0, LIM.kids).map(function (k) { return cleanItem(k, used, true, cnt); }).filter(Boolean);
      if (v.length) o.kids = v;
    }
    return o;
  }
  function cleanRoutine(r) {
    if (!r || typeof r !== "object" || !Array.isArray(r.sections)) return null;
    var used = {}, cnt = { n: 0 };
    var out = { version: 1, updatedAt: msOk(r.updatedAt) ? Math.floor(r.updatedAt) : 0, sections: [], diet: null, removed: [] };
    r.sections.slice(0, LIM.sections).forEach(function (g) {
      if (!g || typeof g.id !== "string" || !ID_RE.test(g.id) || used[g.id] || !str(g.title, 60)) return;
      used[g.id] = 1;
      var og = { id: g.id, title: str(g.title, 60), gloss: str(g.gloss, 100), subs: [] }, intro = str(g.intro, 200);
      if (intro) og.intro = intro;
      (Array.isArray(g.subs) ? g.subs : []).slice(0, LIM.subs).forEach(function (s) {
        if (!s || typeof s.id !== "string" || !ID_RE.test(s.id) || used[s.id]) return;
        used[s.id] = 1;
        var os = { id: s.id, title: str(s.title, 80), items: [] }, n = str(s.note, 200);
        if (n) os.note = n;
        (Array.isArray(s.items) ? s.items : []).slice(0, LIM.items).forEach(function (it) { var c = cleanItem(it, used, false, cnt); if (c) os.items.push(c); });
        og.subs.push(os);
      });
      if (og.subs.length) out.sections.push(og);
    });
    if (!out.sections.length) return null;
    var dd = r.diet && typeof r.diet === "object" ? r.diet : DEFAULT_DIET;
    out.diet = { title: str(dd.title, 40) || DEFAULT_DIET.title, items: [] };
    (Array.isArray(dd.items) ? dd.items : []).slice(0, LIM.diet).forEach(function (it) {
      if (!it || typeof it.id !== "string" || !ID_RE.test(it.id) || used[it.id] || !str(it.t, 200)) return;
      used[it.id] = 1; out.diet.items.push({ id: it.id, t: str(it.t, 200) });
    });
    (Array.isArray(r.removed) ? r.removed : []).slice(-LIM.removed).forEach(function (x) {
      if (x && typeof x.id === "string" && ID_RE.test(x.id) && !used[x.id] && str(x.t, 200)) out.removed.push({ id: x.id, t: str(x.t, 200), at: msOk(x.at) ? x.at : 0 });
    });
    return JSON.stringify(out).length > LIM.json ? null : out;
  }
  function cleanLog(list) {
    if (!Array.isArray(list)) return [];
    var seen = {}, out = [];
    list.forEach(function (e) {
      if (!e || typeof e !== "object" || typeof e.id !== "string" || !ID_RE.test(e.id) || seen[e.id] || !msOk(e.at)) return;
      seen[e.id] = 1;
      var diff = [];
      (Array.isArray(e.diff) ? e.diff : []).slice(0, LIM.ops).forEach(function (o) {
        if (!o || typeof o !== "object") return;
        var c = {};
        Object.keys(o).slice(0, 8).forEach(function (k) {
          var v = o[k];
          if (k.length > 12) return;
          if (typeof v === "string") c[k] = str(v, 120);
          else if (typeof v === "boolean" || (typeof v === "number" && isFinite(v))) c[k] = v;
          else if (Array.isArray(v)) c[k] = v.slice(0, 12).map(function (x) { return str(String(x), 120); });
        });
        if (c.op) diff.push(c);
      });
      out.push({ id: e.id, at: Math.floor(e.at), summary: str(e.summary, 200), diff: diff });
    });
    out.sort(function (a, b) { return a.at - b.at || (a.id < b.id ? -1 : 1); });
    return out.slice(-LIM.log);
  }
  // 合併：清單取 updatedAt 較新的整份（一樣新 → incoming）。輸的那份裡有、贏的那份沒有的項目 id → 記進 removed，歷史打勾還看得到。
  function routineLabels(r) {
    var m = {};
    r.sections.forEach(function (g) { g.subs.forEach(function (s) { s.items.forEach(function (it) { m[it.id] = it.t; (it.kids || []).forEach(function (k) { m[k.id] = k.t; }); }); }); });
    r.diet.items.forEach(function (i) { m[i.id] = i.t; });
    return m;
  }
  function carryRemoved(prev, next) {
    var gone = routineLabels(prev), keep = routineLabels(next), out = [], seen = {};
    (next.removed || []).concat(prev.removed || []).forEach(function (x) { if (!keep[x.id] && !seen[x.id]) { seen[x.id] = 1; out.push(x); } });
    Object.keys(gone).forEach(function (id) { if (!keep[id] && !seen[id]) { seen[id] = 1; out.push({ id: id, t: gone[id], at: Date.now() }); } });
    return out.slice(-LIM.removed);
  }
  function mergeRoutine(a, b) {
    if (!a) return b || undefined;
    if (!b) return a;
    var win = b.updatedAt >= a.updatedAt ? b : a, lose = win === b ? a : b;
    var out = cloneJ(win); out.removed = carryRemoved(lose, win);
    return out;
  }
  function mergeLog(a, b) { return cleanLog((a || []).concat(b || [])); }

  // 變更內容：前後兩份清單 → 一串 {op, …}。op：secname / subadd / subdel / subname / subnote / add / del / rename / opt / timer / note / lines / move / reorder / reset
  function fmtSec(s) { return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  function tmStr(list) {
    if (!list || !list.length) return "無";
    return list.map(function (t) {
      var v = t.seq ? "連續 " + fmtSec(t.seq.reduce(function (a, s) { return a + s[0]; }, 0)) : Array.isArray(t.v) ? fmtSec(t.v[0]) + "–" + fmtSec(t.v[1]) : fmtSec(t.v);
      return (t.l ? t.l + " " : "") + v;
    }).join("、");
  }
  function flatten(r) {
    var m = { items: {}, subs: {}, secs: {}, order: {} };
    function add(it, subId, subTitle, parent) {
      m.items[it.id] = { t: it.t, opt: !!it.opt, tm: tmStr(it.tm), note: it.note || "", lines: (it.lines || []).join(" / "), sub: subId, subTitle: subTitle, parent: parent || "" };
      (m.order[subId] = m.order[subId] || []).push(it.id);
      (it.kids || []).forEach(function (k) { add(k, subId, subTitle, it.id); });
    }
    r.sections.forEach(function (g) {
      m.secs[g.id] = g.title;
      g.subs.forEach(function (s) { m.subs[s.id] = { title: s.title, note: s.note || "", sec: g.title }; m.order[s.id] = m.order[s.id] || []; s.items.forEach(function (it) { add(it, s.id, s.title || g.title); }); });
    });
    r.diet.items.forEach(function (i) { add(i, "diet", r.diet.title); });
    return m;
  }
  function diffRoutine(prev, next) {
    var a = flatten(prev), b = flatten(next), ops = [];
    Object.keys(b.secs).forEach(function (id) { if (a.secs[id] !== undefined && a.secs[id] !== b.secs[id]) ops.push({ op: "secname", id: id, from: a.secs[id], to: b.secs[id] }); });
    Object.keys(b.subs).forEach(function (id) {
      if (!a.subs[id]) ops.push({ op: "subadd", id: id, to: b.subs[id].title, in: b.subs[id].sec });
      else {
        if (a.subs[id].title !== b.subs[id].title) ops.push({ op: "subname", id: id, from: a.subs[id].title, to: b.subs[id].title });
        if (a.subs[id].note !== b.subs[id].note) ops.push({ op: "subnote", id: id, t: b.subs[id].title, from: a.subs[id].note, to: b.subs[id].note });
      }
    });
    Object.keys(a.subs).forEach(function (id) { if (!b.subs[id]) ops.push({ op: "subdel", id: id, from: a.subs[id].title }); });
    Object.keys(b.items).forEach(function (id) {
      var x = a.items[id], y = b.items[id];
      if (!x) { ops.push({ op: "add", id: id, t: y.t, in: y.subTitle }); return; }
      if (x.t !== y.t) ops.push({ op: "rename", id: id, from: x.t, to: y.t });
      if (x.opt !== y.opt) ops.push({ op: "opt", id: id, t: y.t, to: y.opt });
      if (x.tm !== y.tm) ops.push({ op: "timer", id: id, t: y.t, from: x.tm, to: y.tm });
      if (x.note !== y.note) ops.push({ op: "note", id: id, t: y.t, from: x.note, to: y.note });
      if (x.lines !== y.lines) ops.push({ op: "lines", id: id, t: y.t, from: x.lines, to: y.lines });
      if (x.sub !== y.sub) ops.push({ op: "move", id: id, t: y.t, from: x.subTitle, to: y.subTitle });
    });
    Object.keys(a.items).forEach(function (id) { if (!b.items[id]) ops.push({ op: "del", id: id, t: a.items[id].t }); });
    Object.keys(b.order).forEach(function (sid) {
      var pa = (a.order[sid] || []).filter(function (id) { return b.items[id] && b.items[id].sub === sid && a.items[id] && a.items[id].sub === sid; });
      var pb = b.order[sid].filter(function (id) { return pa.indexOf(id) >= 0; });
      if (pa.join() !== pb.join()) ops.push({ op: "reorder", id: sid, t: b.subs[sid] ? (b.subs[sid].title || b.subs[sid].sec) : "每日飲食" });
    });
    return ops;
  }
  function clip(s, n) { s = String(s == null ? "" : s); return s.length > n ? s.slice(0, n) + "…" : s; }
  function subName(x) { return clip(String(x || "").replace(/[（(].*$/, "").trim(), 10); }   // 「睡前（5–10 分）」→「睡前」
  function opText(o) {
    switch (o.op) {
      case "reset": return "還原成預設清單";
      case "secname": return "區段改名：" + clip(o.from, 14) + " → " + clip(o.to, 14);
      case "subadd": return "新增小節：" + subName(o.to);
      case "subdel": return "刪除小節：" + subName(o.from);
      case "subname": return "小節改名：" + subName(o.from) + " → " + subName(o.to);
      case "subnote": return "小節註：" + subName(o.t) + " → " + clip(o.to || "（無）", 16);
      case "add": return "新增：" + clip(o.t, 20) + "（放在「" + subName(o.in) + "」）";
      case "del": return "刪除：" + clip(o.t, 20);
      case "rename": return "改名：" + clip(o.from, 16) + " → " + clip(o.to, 24);
      case "opt": return (o.to ? "改成選配：" : "取消選配：") + clip(o.t, 20);
      case "timer": return "計時 " + clip(o.t, 10) + "：" + o.from + " → " + o.to;
      case "note": return "註 " + clip(o.t, 10) + "：" + clip(o.to || "（刪除）", 20);
      case "lines": return "小標 " + clip(o.t, 12) + "：已修改";
      case "move": return "移動：" + clip(o.t, 14) + " → 「" + subName(o.to) + "」";
      case "reorder": return "調整順序：「" + subName(o.t) + "」";
    }
    return o.op;
  }
  function summarize(ops) { var s = ops.slice(0, 3).map(opText).join("；"); if (ops.length > 3) s += "…等 " + ops.length + " 項"; return s.slice(0, 200); }

  function currentRoutine() { return data.routine || defaultRoutineObj(); }
  function newToken(p) { return p + Date.now().toString(36).slice(-6) + Math.random().toString(36).slice(2, 5); }
  function saveRoutine(next, kind) {
    var prev = currentRoutine(), cl = cleanRoutine(next);
    if (!cl) return { ok: false, error: "清單內容不正確，沒有儲存" };
    var ops = kind === "reset" ? [{ op: "reset" }] : diffRoutine(prev, cl);
    if (!ops.length) return { ok: true, changed: false };
    cl.removed = carryRemoved(prev, cl);
    cl.updatedAt = Math.max(Date.now(), (prev.updatedAt || 0) + 1);
    data.routine = cl;
    data.routineLog = cleanLog((data.routineLog || []).concat([{ id: newToken("l"), at: cl.updatedAt, summary: summarize(ops), diff: ops.slice(0, LIM.ops) }]));
    save(); refreshAll();
    return { ok: true, changed: true, summary: summarize(ops), count: ops.length };
  }
  window.eyeRoutine = {
    get: function () { return cloneJ(currentRoutine()); },
    defaults: defaultRoutineObj,
    isCustom: function () { return !!data.routine; },
    log: function () { return cloneJ(data.routineLog || []); },
    newId: newToken,
    clean: cleanRoutine,
    save: function (next) { return saveRoutine(next, null); },
    reset: function () { return saveRoutine(defaultRoutineObj(), "reset"); }
  };

  // 舊的「父項」(g2e 眼外肌、g2g 蝴蝶追視、g2l 動態視力) 打勾 → 視為子項全部做過
  function expandSet(raw) {
    var s = new Set(raw);
    PARENTS.forEach(function (p) {
      if (s.has(p.id) && !p.kids.some(function (k) { return s.has(k.id); })) p.kids.forEach(function (k) { s.add(k.id); });
    });
    return s;
  }
  function normalizeSet(s) {
    PARENTS.forEach(function (p) {
      if (p.kids.every(function (k) { return s.has(k.id); })) s.add(p.id); else s.delete(p.id);
    });
    return s;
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
  function emptyData() { return { version: 1, checks: {}, entries: [], deleted: [] }; }   // r9：駝背覺察 slouch = { "YYYY-MM-DD": 次數 }（有紀錄才有這個欄位）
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
  // 使用者每次修改資料都走這裡：存本機，登入時排程同步到雲端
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
    var rt = cleanRoutine(d.routine); if (rt) out.routine = rt;                       // r6：自訂清單與變更紀錄（格式與長度限制見 cleanRoutine / cleanLog）
    var lg = cleanLog(d.routineLog); if (lg.length) out.routineLog = lg;
    var sl = cleanSlouch(d.slouch); if (Object.keys(sl).length) out.slouch = sl;   // r9
    return out;
  }
  function cleanSlouch(o) {
    var out = {};
    if (!o || typeof o !== "object" || Array.isArray(o)) return out;
    Object.keys(o).forEach(function (k) {
      var n = num(o[k]);
      if (!validDate(k) || n === null || n <= 0) return;
      out[k] = Math.min(9999, Math.floor(n));
    });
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
    var mr = mergeRoutine(base.routine, incoming.routine); if (mr) out.routine = mr;           // r6：清單取較新的整份，變更紀錄取聯集（最多 200 筆）
    var ml = mergeLog(base.routineLog, incoming.routineLog); if (ml.length) out.routineLog = ml;
    var ms = {};   // r9：駝背覺察，每天取兩邊較大的次數（重複匯入同一份備份不會加倍）
    [cleanSlouch(base.slouch), cleanSlouch(incoming.slouch)].forEach(function (m) { Object.keys(m).forEach(function (d) { ms[d] = Math.max(ms[d] || 0, m[d]); }); });
    if (Object.keys(ms).length) out.slouch = ms;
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
  var TABS = ["today", "vision", "data", "course", "settings"];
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
    var raw = checkedSet(ds), set = expandSet(raw), n = 0, any = false, legacyOnly = 0, newOnly = 0;
    UNITS.forEach(function (u) { if (u.some(function (i) { return set.has(i); })) n++; });
    raw.forEach(function (i) {
      if (NEW_IDS[i] || LEGACY_IDS[i] || REMOVED[i]) any = true;
      if (LEGACY_ONLY[i]) legacyOnly++;
      else if (!LEGACY_IDS[i] && NEW_IDS[i]) newOnly++;
    });
    if (legacyOnly && !newOnly) { // 換新清單前的舊紀錄：用舊清單的項目數算進度
      var ids = legacyItemsForDate(ds), d = 0;
      ids.forEach(function (i) { if (raw.has(i)) d++; });
      return { done: d, total: ids.length, any: true, legacy: true };
    }
    return { done: n, total: UNITS.length, any: any };
  }
  function levelOf(ds) {
    var s = dayStats(ds);
    if (!s.any) return 0;
    if (s.done === s.total) return 3;
    if (s.done * 2 >= s.total) return 2;
    return 1;
  }

  function addTimers(host, list, base) {
    if (!list || !window.EYTimer) return;
    var wrap = el("div", "tms");
    list.forEach(function (tm, i) {
      wrap.appendChild(window.EYTimer.make({ key: base + ":" + i, l: tm.l, v: tm.v, seq: tm.seq }));
    });
    host.appendChild(wrap);
  }
  function renderRow(it, set, nested) {
    var row = el("div", "row" + (nested ? " nest" : "")); row.dataset.id = it.id;
    var lab = el("label", "item"), cb = document.createElement("input");
    cb.type = "checkbox"; cb.dataset.id = it.id; cb.checked = set.has(it.id);
    if (it.opt) cb.dataset.opt = "1";
    cb.addEventListener("change", onToggle);
    lab.appendChild(cb); lab.appendChild(el("span", "", it.t));
    if (it.opt) { var oc = el("span", "optchip", "選配"); lab.appendChild(oc); row.classList.add("opt"); }
    row.appendChild(lab);
    var body = el("div", "rbody");
    addTimers(body, it.tm, it.id);
    if (it.lines && it.lines.length) {            // 小標行：一行一段，永遠顯示（短的、不收進「步驟 ▾」）
      var ul = el("ul", "steps-sh vis");
      it.lines.forEach(function (x) { var li = el("li", "sh-step"); li.appendChild(el("span", "sh-tx", x)); ul.appendChild(li); });
      body.appendChild(ul);
    }
    if (it.note) body.appendChild(el("p", "note", /^步驟：/.test(it.note) ? it.note : "註：" + it.note));
    if (it.hint) body.appendChild(el("p", "note hint", it.hint));
    if (it.steps) {
      var st = el("div", "rsteps");
      it.steps.forEach(function (s, si) {
        var d = el("div", "step");
        d.appendChild(el("div", "st", s.t));
        addTimers(d, s.tm, it.id + ".s" + si);
        if (s.d) d.appendChild(el("p", "note", s.d));
        st.appendChild(d);
      });
      body.appendChild(st);
    }
    if (body.childNodes.length) row.appendChild(body);
    if (it.kids) {
      var kids = el("div", "kids");
      it.kids.forEach(function (k) { kids.appendChild(renderRow(k, set, true)); });
      row.appendChild(kids);
    }
    return row;
  }

  function renderDiet(set) {
    var card = el("section", "card group diet"); card.dataset.g = "diet";
    var h = el("h2", "", DIET.title), c = el("small", "diet-count"); h.appendChild(c); card.appendChild(h);
    DIET.items.forEach(function (it) {
      var lab = el("label", "item"), cb = document.createElement("input");
      cb.type = "checkbox"; cb.dataset.id = it.id; cb.checked = set.has(it.id);
      cb.addEventListener("change", onToggle);
      lab.appendChild(cb); lab.appendChild(el("span", "", it.t)); card.appendChild(lab);
    });
    return card;
  }

  function renderChecklist() {
    var box = $("checklist");
    box.textContent = "";
    var raw = checkedSet(selDate), set = normalizeSet(expandSet(raw));
    ROUTINE.forEach(function (g) {
      var card = el("section", "card group"); card.dataset.g = g.id;
      card.appendChild(el("h2", "", g.title));
      card.appendChild(el("p", "gloss", g.gloss));
      if (g.intro) card.appendChild(el("p", "note", g.intro));
      g.subs.forEach(function (s) {
        if (s.title) card.appendChild(el("h3", "", s.title));
        if (s.note) card.appendChild(el("p", "note subnote", s.note));
        s.items.forEach(function (it) { card.appendChild(renderRow(it, set, false)); });
      });
      box.appendChild(card);
    });
    box.appendChild(renderDiet(set));
    var old = LEGACY_ORDER.filter(function (i) { return LEGACY_ONLY[i] && raw.has(i); }).concat(Object.keys(REMOVED).filter(function (i) { return raw.has(i); }));
    if (old.length) {
      var card = el("section", "card group legacy"); card.dataset.g = "legacy";
      card.appendChild(el("h3", "", "舊版清單的打卡"));
      card.appendChild(el("p", "note", "不在現在清單裡的項目（換清單之前的，或你自己移掉的），已保留在你的紀錄裡。"));
      old.forEach(function (id) {
        var lab = el("label", "item"), cb = document.createElement("input");
        cb.type = "checkbox"; cb.dataset.id = id; cb.checked = true; cb.dataset.legacy = "1";
        cb.addEventListener("change", onToggle);
        lab.appendChild(cb); lab.appendChild(el("span", "", REMOVED[id] || LEGACY_LABEL[id]));
        card.appendChild(lab);
      });
      box.appendChild(card);
    }
  }

  function onToggle(ev) {
    var id = ev.target.dataset.id, on = ev.target.checked, set = expandSet(checkedSet(selDate));
    var p = PARENT_OF[id];
    if (p) p.kids.forEach(function (k) { if (on) set.add(k.id); else set.delete(k.id); });
    if (on) set.add(id); else set.delete(id);
    normalizeSet(set);
    if (set.size) data.checks[selDate] = Array.from(set); else delete data.checks[selDate];
    save();
    document.querySelectorAll("#checklist input[data-id]").forEach(function (i) { if (!i.dataset.legacy) i.checked = set.has(i.dataset.id); });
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
    (function () { // 「日（週一）・今天」包成 .dow，不在括號中間斷行
      var t = labelOf(selDate) + (selDate === today() ? "・今天" : ""), i = t.lastIndexOf("日（"), L = $("day-label");
      L.textContent = ""; L.appendChild(document.createTextNode(t.slice(0, i)));
      var sp = document.createElement("span"); sp.className = "dow"; sp.textContent = t.slice(i); L.appendChild(sp);
    })();
    $("view-today").dataset.complete = (!s.legacy && s.total && s.done === s.total) ? "1" : "";
    $("day-count").textContent = "已完成 " + s.done + " / " + s.total + " 項" + (s.legacy ? "（舊版清單）" : "");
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
      b.addEventListener("click", function (e) { goDate(e.currentTarget.dataset.date); var tt = $("tab-today"); if (tt && tt.getAttribute("aria-selected") !== "true") { tt.click(); window.scrollTo(0, 0); } });   // r10：日曆在「紀錄」分頁，點日期回到打卡那一天
      cal.appendChild(b);
    }
  }

  function goDate(ds) {
    selDate = ds;
    calMonth = ds.slice(0, 7);
    renderChecklist(); renderSummary(); renderSlouch();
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

  // ---------- 駝背覺察次數（r9）----------
  // 每天一個次數，存在 data.slouch（和打卡同一份資料、同一條匯出／匯入路徑）。不計入完成度。顯示的日期跟著上方日期列。
  function slouchGet(ds) { return (data.slouch && data.slouch[ds]) || 0; }
  function slouchAdd(ds, n) {
    var v = Math.max(0, Math.min(9999, slouchGet(ds) + n));
    if (!data.slouch) data.slouch = {};
    if (v) data.slouch[ds] = v; else delete data.slouch[ds];
    if (!Object.keys(data.slouch).length) delete data.slouch;
    save(); renderSlouch(true);
  }
  function renderSlouch(bump) {
    var box = $("slouch"); if (!box || !selDate) return;
    var n = slouchGet(selDate), isT = selDate === today();
    var num = $("slouch-num"); num.textContent = String(n);
    if (bump) { num.classList.remove("bump"); void num.offsetWidth; num.classList.add("bump"); }
    $("slouch-when").textContent = isT ? "今天" : labelOf(selDate).replace(/^\d+ 年 /, "");
    $("slouch-minus").disabled = n <= 0;
    $("slouch-plus").setAttribute("aria-label", "駝背覺察加一次，目前 " + n + " 次");
    var hist = $("slouch-hist"); hist.textContent = "";
    var vals = [], days = [];
    for (var i = 6; i >= 0; i--) { var d = addDays(selDate, -i); days.push(d); vals.push(slouchGet(d)); }
    var mx = Math.max.apply(null, vals.concat([1]));
    days.forEach(function (d, i) {
      var c = el("div", "sl-day" + (d === selDate ? " sel" : "") + (vals[i] ? "" : " zero"));
      var bar = el("div", "sl-bar"); var fill = el("i"); fill.style.height = Math.round(vals[i] / mx * 100) + "%"; bar.appendChild(fill);
      c.appendChild(el("b", "", String(vals[i])));
      c.appendChild(bar);
      var dd = parse(d); c.appendChild(el("span", "", (d === today() ? "今天" : (dd.getMonth() + 1) + "/" + dd.getDate())));
      c.setAttribute("aria-label", labelOf(d) + "，" + vals[i] + " 次");
      hist.appendChild(c);
    });
    var sum = vals.reduce(function (a, b) { return a + b; }, 0);
    $("slouch-sum").textContent = "共 " + sum + " 次";
  }
  $("slouch-plus").addEventListener("click", function () { slouchAdd(selDate, 1); });
  $("slouch-minus").addEventListener("click", function () { if (slouchGet(selDate) > 0) slouchAdd(selDate, -1); });

  // r12：按 ＋1 時女孩哭一下（約 1 秒）再笑回來；−1 不觸發
  (function () {
    var girl = $("slouch-girl"), plus = $("slouch-plus"), tm;
    if (!girl || !plus) return;
    plus.addEventListener("click", function () {
      clearTimeout(tm);
      girl.classList.remove("cry"); void girl.getBoundingClientRect();
      girl.classList.add("cry");
      tm = setTimeout(function () { girl.classList.remove("cry"); }, 1000);
    });
  })();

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
    if (data.slouch && Object.keys(data.slouch).length) payload.slouch = data.slouch;
    if (data.routine) payload.routine = data.routine;
    if (data.routineLog && data.routineLog.length) payload.routineLog = data.routineLog;
    if (window.eyeHighlights) payload.highlights = window.eyeHighlights.all();
    /* r34：飲食紀錄（每餐份數、吃了／沒吃、備註）一起備份 */
    var dietBk = {};
    ["zen.diet.servings.v1", "r25-meals", "r28-meals"].forEach(function (k) {
      try { var v = JSON.parse(localStorage.getItem(k) || "null"); if (v && typeof v === "object") dietBk[k] = v; } catch (e) {}
    });
    if (Object.keys(dietBk).length) payload.diet = dietBk;
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = "eye-yoga-tracker-" + today() + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    try { localStorage.setItem("eyeyoga.lastExport", String(Date.now())); } catch (e) {}
    showLastExport();
    msg("已匯出 " + a.download + "（" + Object.keys(data.checks).length + " 天打卡、" + data.entries.length + " 筆視力紀錄）。");
  });

  $("btn-import").addEventListener("click", function () { $("file-import").click(); });
  function importText(text) {
    var parsed;
    try { parsed = JSON.parse(text); } catch (e) { throw new Error("這不是有效的 JSON 檔"); }
    if (!parsed || typeof parsed !== "object" || (parsed.checks === undefined && parsed.entries === undefined && parsed.routine === undefined && parsed.slouch === undefined)) throw new Error("檔案格式不符，找不到打卡或視力紀錄");
    var inc = sanitize(parsed);
    var days0 = Object.keys(data.checks).length, ent0 = data.entries.length, rt0 = data.routine ? data.routine.updatedAt : -1;
    data = mergeData(data, inc);
    var addedDays = Object.keys(data.checks).length - days0, addedEntries = data.entries.length - ent0;
    save();
    var hlMsg = "";
    if (Array.isArray(parsed.highlights) && window.eyeHighlights) {
      var before = window.eyeHighlights.all().length;
      window.eyeHighlights.merge(parsed.highlights);
      hlMsg = "，螢光筆標記 " + window.eyeHighlights.all().length + " 處（原本 " + before + " 處）";
    }
    var rtMsg = (data.routine ? data.routine.updatedAt : -1) !== rt0 ? "，自訂清單已換成備份檔裡較新的版本" : "";
    var dietMsg = "";
    if (parsed.diet && typeof parsed.diet === "object") {
      var nDiet = 0;
      ["zen.diet.servings.v1", "r25-meals", "r28-meals"].forEach(function (k) {
        var inc = parsed.diet[k];
        if (!inc || typeof inc !== "object" || Array.isArray(inc)) return;
        var cur = {};
        try { cur = JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { cur = {}; }
        Object.keys(inc).forEach(function (ds) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(ds) || !inc[ds] || typeof inc[ds] !== "object") return;
          if (k === "r25-meals") {
            var cd = cur[ds] && typeof cur[ds] === "object" ? cur[ds] : { checks: {}, notes: {} };
            cd.checks = Object.assign({}, cd.checks || {}, inc[ds].checks || {});
            cd.notes = Object.assign({}, inc[ds].notes || {}, cd.notes || {});
            cur[ds] = cd;
          } else {
            cur[ds] = Object.assign({}, inc[ds], cur[ds] && typeof cur[ds] === "object" ? cur[ds] : {});
          }
          nDiet++;
        });
        try { localStorage.setItem(k, JSON.stringify(cur)); } catch (e) {}
      });
      if (nDiet) dietMsg = "，飲食紀錄已合併";
      if (window.ZenDietHistory) try { window.ZenDietHistory.render(); } catch (e) {}
    }
    return "匯入完成：新增 " + addedDays + " 天打卡、" + addedEntries + " 筆視力紀錄" + hlMsg + rtMsg + dietMsg + "。";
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

  function refreshAll() { applyRoutine(); renderChecklist(); renderSummary(); renderEntries(); renderChart(); renderSlouch(); }


  // ---------- 雲端同步（Supabase + Google 登入） ----------
  // 架構：localStorage 是主要儲存（離線也能用）；登入後才和 Supabase 同步。
  // 每個人只能讀寫自己的資料列，由資料庫的 Row Level Security 保證（user_id = auth.uid()）。
  // 下面的 publishable key 本來就是給瀏覽器用的公開金鑰，放在公開網頁是安全的；絕不放 service_role / secret key。
  var SUPABASE_URL = "https://ohjeblfjyqxkpbllmcys.supabase.co";
  var SUPABASE_KEY = "sb_publishable_iwbB5gHzemLpvn5ESfMQ3g_OZ1DEi7r";
  var CLOUD_KEY = "eyeyoga.cloud.v1";        // { uid, base, last }：上次和雲端對齊時的資料快照
  var DEBOUNCE_MS = 2000, PAGE = 1000;
  var sb = null, user = null, busy = false, again = false, timer = null, cloudReady = false;
  var cloud = { uid: null, base: null, last: null };
  try { var c0 = JSON.parse(localStorage.getItem(CLOUD_KEY) || "null"); if (c0 && typeof c0 === "object") cloud = { uid: c0.uid || null, base: c0.base || null, last: c0.last || null }; } catch (e) {}
  function saveCloud() { try { localStorage.setItem(CLOUD_KEY, JSON.stringify(cloud)); } catch (e) {} }

  function canonical(d) {
    var checks = {};
    Object.keys(d.checks).sort().forEach(function (k) { checks[k] = d.checks[k].slice().sort(); });
    var entries = d.entries.slice().sort(function (a, b) {
      return a.date === b.date ? (a.id < b.id ? -1 : 1) : (a.date < b.date ? -1 : 1);
    });
    return { app: "eye-yoga-tracker", version: 1, checks: checks, entries: entries, deleted: (d.deleted || []).slice().sort(), routine: d.routine || null, routineLog: (d.routineLog || []).map(function (e) { return e.id; }) };
  }
  function sameData(a, b) { return JSON.stringify(canonical(a)) === JSON.stringify(canonical(b)); }
  function clone(d) { return JSON.parse(JSON.stringify(d)); }

  // 兩份資料的差異 → 要送到雲端的操作
  function checkPairs(d) {
    var s = new Set();
    Object.keys(d.checks).forEach(function (day) { d.checks[day].forEach(function (id) { s.add(day + "|" + id); }); });
    return s;
  }
  function entryKey(e) { return JSON.stringify([e.date, e.r, e.l, e.rx.r, e.rx.l, e.note]); }
  function diffOps(base, cur) {
    var b = checkPairs(base), c = checkPairs(cur), ops = { addChecks: [], delChecks: [], upEntries: [], delEntries: [] };
    c.forEach(function (k) { if (!b.has(k)) ops.addChecks.push(k); });
    b.forEach(function (k) { if (!c.has(k)) ops.delChecks.push(k); });
    var bm = {}, cm = {};
    base.entries.forEach(function (e) { bm[e.id] = e; });
    cur.entries.forEach(function (e) { cm[e.id] = e; });
    Object.keys(cm).forEach(function (id) { if (!bm[id] || entryKey(bm[id]) !== entryKey(cm[id])) ops.upEntries.push(cm[id]); });
    Object.keys(bm).forEach(function (id) { if (!cm[id]) ops.delEntries.push(id); });
    return ops;
  }
  function opsEmpty(o) { return !(o.addChecks.length || o.delChecks.length || o.upEntries.length || o.delEntries.length); }
  function applyOps(d, o) {
    var out = clone(d), sets = {};
    Object.keys(out.checks).forEach(function (k) { sets[k] = new Set(out.checks[k]); });
    o.addChecks.forEach(function (p) { var i = p.indexOf("|"), day = p.slice(0, i); (sets[day] = sets[day] || new Set()).add(p.slice(i + 1)); });
    o.delChecks.forEach(function (p) { var i = p.indexOf("|"), day = p.slice(0, i); if (sets[day]) sets[day].delete(p.slice(i + 1)); });
    out.checks = {};
    Object.keys(sets).forEach(function (k) { if (sets[k].size) out.checks[k] = Array.from(sets[k]); });
    var del = new Set(o.delEntries), up = {};
    o.upEntries.forEach(function (e) { up[e.id] = e; });
    out.entries = out.entries.filter(function (e) { return !del.has(e.id) && !up[e.id]; });
    Object.keys(up).forEach(function (id) { out.entries.push(clone(up[id])); });
    return out;
  }

  // 資料列 ↔ 網頁資料
  function rxCols(rx, side, row) {
    row[side + "_sph"] = rx.sph !== undefined ? Math.round(rx.sph * 100) / 100 : null;
    row[side + "_cyl"] = rx.cyl !== undefined ? Math.round(rx.cyl * 100) / 100 : null;
    row[side + "_axis"] = rx.axis !== undefined ? rx.axis : null;
  }
  function entryToRow(e) {
    var row = { user_id: user.id, client_id: e.id, measured_on: e.date,
      right_va: Math.round(e.r * 1000) / 1000, left_va: Math.round(e.l * 1000) / 1000, note: e.note || "" };
    rxCols(e.rx.r || {}, "right", row); rxCols(e.rx.l || {}, "left", row);
    return row;
  }
  function rowRx(row, side) {
    return cleanRx({ sph: row[side + "_sph"] === null ? undefined : row[side + "_sph"],
      cyl: row[side + "_cyl"] === null ? undefined : row[side + "_cyl"], axis: row[side + "_axis"] === null ? undefined : row[side + "_axis"] });
  }
  function rowToEntry(row) {
    return cleanEntry({ id: row.client_id, date: row.measured_on, r: row.right_va, l: row.left_va,
      rx: { r: rowRx(row, "right"), l: rowRx(row, "left") }, note: row.note || "" });
  }

  function CloudError(msg) { this.message = msg; }
  function check(res) {
    if (res.error) {
      var m = res.error.message || String(res.error);
      if (/fetch|network/i.test(m)) throw new CloudError("網路無法連線，恢復連線後會再試");
      if (res.error.code === "PGRST301" || /jwt/i.test(m)) throw new CloudError("登入已失效，請重新登入");
      throw new CloudError("雲端回應錯誤：" + m);
    }
    return res.data;
  }
  function chunks(arr, n) { var out = []; for (var i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n)); return out; }

  // 把操作送到雲端（每一步都只會動到自己的資料列；RLS 會擋掉其他人的）
  function pushOps(o) {
    var steps = [];
    chunks(o.addChecks, 500).forEach(function (part) {
      steps.push(function () {
        return sb.from("practice_checks").upsert(part.map(function (p) {
          var i = p.indexOf("|"); return { user_id: user.id, practice_date: p.slice(0, i), item_id: p.slice(i + 1) };
        }), { onConflict: "user_id,practice_date,item_id", ignoreDuplicates: true }).then(check);
      });
    });
    var byDay = {};
    o.delChecks.forEach(function (p) { var i = p.indexOf("|"), day = p.slice(0, i); (byDay[day] = byDay[day] || []).push(p.slice(i + 1)); });
    Object.keys(byDay).forEach(function (day) {
      steps.push(function () { return sb.from("practice_checks").delete().eq("user_id", user.id).eq("practice_date", day).in("item_id", byDay[day]).then(check); });
    });
    chunks(o.upEntries, 200).forEach(function (part) {
      steps.push(function () { return sb.from("vision_entries").upsert(part.map(entryToRow), { onConflict: "user_id,client_id" }).then(check); });
    });
    chunks(o.delEntries, 100).forEach(function (part) {
      steps.push(function () { return sb.from("vision_entries").delete().eq("user_id", user.id).in("client_id", part).then(check); });
    });
    return steps.reduce(function (p, f) { return p.then(f); }, Promise.resolve());
  }
  function fetchAll(table, cols, order) {
    var rows = [];
    function page(from) {
      var q = sb.from(table).select(cols);
      order.forEach(function (c) { q = q.order(c, { ascending: true }); });
      return q.range(from, from + PAGE - 1).then(check).then(function (part) {
        rows = rows.concat(part || []);
        return part && part.length === PAGE ? page(from + PAGE) : rows;
      });
    }
    return page(0);
  }
  function pullRemote() {
    return Promise.all([
      fetchAll("practice_checks", "practice_date,item_id", ["practice_date", "item_id"]),
      fetchAll("vision_entries", "client_id,measured_on,right_va,left_va,right_sph,right_cyl,right_axis,left_sph,left_cyl,left_axis,note", ["measured_on", "client_id"])
    ]).then(function (r) {
      var d = emptyData();
      r[0].forEach(function (row) { (d.checks[row.practice_date] = d.checks[row.practice_date] || []).push(row.item_id); });
      r[1].forEach(function (row) { var e = rowToEntry(row); if (e) d.entries.push(e); });
      return d;
    });
  }

  // 同步：本機和「上次對齊的快照」比較出變更 → 上傳 → 讀回雲端全部資料（以雲端為準）→ 疊上同步期間的新修改
  function syncNow() {
    clearTimeout(timer);
    if (!user) { setStatus("off", ""); return Promise.resolve(); }
    if (busy) { again = true; return Promise.resolve(); }
    busy = true; setStatus("syncing", "正在同步…");
    var base = cloud.uid === user.id && cloud.base ? (sanitize(cloud.base) || emptyData()) : emptyData();
    var snap = clone(data), uid = user.id;
    return pushOps(diffOps(base, snap)).then(pullRemote).then(function (remote) {
      if (!user || user.id !== uid) return;                     // 同步途中登出或換帳號：放棄這次結果
      var later = diffOps(snap, data);                          // 同步期間又有新修改
      var merged = applyOps(remote, later);
      merged.deleted = data.deleted.slice();
      if (data.slouch) merged.slouch = clone(data.slouch);   // r9：駝背覺察只存在本機（不同步雲端），同步後保留
      cloud = { uid: uid, base: remote, last: Date.now() }; saveCloud();
      if (!sameData(merged, data)) { data = merged; saveLocal(); refreshAll(); }
      if (!opsEmpty(later)) again = true;
      busy = false; setOkStatus();
    }).catch(function (e) {
      busy = false; setStatus("error", e && e.message ? e.message : String(e));
    }).then(function () {
      if (again) { again = false; schedulePush(); }
    });
  }
  window.__eyeSyncNow = syncNow; // 供自動測試使用

  function markDirty() { if (user) { setStatus("syncing", "等待上傳變更…"); schedulePush(); } }
  function schedulePush() { clearTimeout(timer); timer = setTimeout(syncNow, DEBOUNCE_MS); }

  // 刪除雲端上自己的全部資料（資料庫函式 delete_my_data，只會刪呼叫者自己的資料列）
  function deleteMyCloudData() {
    return sb.rpc("delete_my_data").then(check).then(function () {
      cloud = { uid: user.id, base: emptyData(), last: Date.now() }; saveCloud();
    });
  }

  // ---------- 狀態顯示 ----------
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function timeStr(ts) { var d = new Date(ts); return pad2(d.getHours()) + ":" + pad2(d.getMinutes()); }
  function setStatus(kind, text) {
    var label = { off: "未登入", syncing: "同步中", ok: "已同步", error: "同步失敗" }[kind];
    var full = kind === "off" ? (text || "還沒登入，資料只存在這台裝置") : label + (text ? "：" + text : "");
    var b = $("sync-badge"), st = $("sync-status");
    b.textContent = kind === "off" ? "僅存本機" : label; b.className = "badge st-" + kind; b.title = full;
    st.textContent = full; st.className = "msg st-" + kind;
    $("btn-login").hidden = !!user; $("btn-login").disabled = !cloudReady;
    $("btn-logout").hidden = !user;
    $("btn-sync-now").hidden = !user; $("btn-sync-now").disabled = busy;
    $("account-state").textContent = user ? "已登入：" + (user.email || "Google 帳號") : "";
    $("btn-clear").textContent = user ? "清除全部資料（含雲端）" : "清除全部資料";
  }
  function setOkStatus() { setStatus("ok", cloud.last ? "最後同步 " + timeStr(cloud.last) : ""); }

  // ---------- 清除資料 ----------
  $("btn-clear").addEventListener("click", function () {
    var withCloud = !!user;
    if (!confirm("確定要清除全部打卡與視力紀錄嗎？無法復原。" + (withCloud ? "你已登入，雲端上你的所有紀錄也會一起刪除。" : "") + "建議先匯出備份。")) return;
    clearTimeout(timer);
    var p = withCloud ? deleteMyCloudData() : Promise.resolve();
    p.then(function () {
      data = emptyData(); saveLocal(); resetForm(); refreshAll();
      if (window.eyeHighlights) window.eyeHighlights.clear();
      msg(withCloud ? "已清除這台裝置和雲端上的全部資料。" : "已清除這台裝置上的全部資料。");
      if (withCloud) setOkStatus();
    }, function (e) { msg("雲端資料刪除失敗，本機資料沒有動：" + (e && e.message ? e.message : e), true); });
  });

  // ---------- Google 登入 ----------
  function redirectUrl() { return location.origin + location.pathname; }
  $("btn-login").addEventListener("click", function () {
    if (!sb) return;
    sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectUrl() } }).then(function (res) {
      if (res.error) setStatus("error", "無法開始 Google 登入：" + res.error.message);
    });
  });
  $("btn-logout").addEventListener("click", function () {
    if (!sb || !confirm("登出？之後不會再同步，直到重新登入。")) return;
    var wipe = confirm("要一併清除這台裝置上的紀錄嗎？\n共用的電腦建議按「確定」；自己的手機或電腦可以按「取消」保留。（雲端上的資料不受影響）");
    clearTimeout(timer);
    sb.auth.signOut({ scope: "local" }).then(function () {
      if (wipe) { data = emptyData(); saveLocal(); cloud = { uid: null, base: null, last: null }; saveCloud(); resetForm(); refreshAll(); }
    });
  });
  // Google／Supabase 登入失敗時，會把錯誤放在網址上帶回來
  function readAuthError() {
    var q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.replace(/^#/, ""));
    var err = q.get("error_description") || h.get("error_description") || q.get("error") || h.get("error");
    if (!err) return "";
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    return err.replace(/\+/g, " ");
  }
  function onSession(session) {
    var nu = session && session.user ? session.user : null;
    if ((nu && nu.id) === (user && user.id)) { setStatus(user ? (busy ? "syncing" : "ok") : "off", user && !busy && cloud.last ? "最後同步 " + timeStr(cloud.last) : ""); return; }
    user = nu;
    if (!user) { clearTimeout(timer); setStatus("off", ""); return; }
    // 這台裝置上次同步的是別的帳號：問要不要把目前本機資料併入新帳號
    if (cloud.uid && cloud.uid !== user.id && (Object.keys(data.checks).length || data.entries.length)) {
      if (!confirm("這台裝置上的紀錄原本屬於另一個帳號。要把它們併入目前登入的帳號嗎？\n按「取消」會改成只顯示目前帳號的雲端資料。")) {
        data = emptyData(); saveLocal(); refreshAll();
      }
    }
    if (cloud.uid !== user.id) { cloud = { uid: user.id, base: null, last: null }; saveCloud(); }
    syncNow();
  }
  function initCloud() {
    var authErr = readAuthError();
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      setStatus("off", "雲端同步元件載入失敗（可能沒有網路），資料先存在這台裝置");
      return;
    }
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "eyeyoga.auth.supabase" }
    });
    cloudReady = true;
    setStatus("off", "");
    if (authErr) { showTab("settings"); setStatus("error", "Google 登入失敗：" + authErr); }
    // 回呼裡不要直接 await Supabase 的其他呼叫（官方建議），改用 setTimeout 排到下一輪
    sb.auth.onAuthStateChange(function (event, session) { setTimeout(function () { onSession(session); }, 0); });
  }

  $("btn-sync-now").addEventListener("click", function () { syncNow(); });
  $("sync-badge").addEventListener("click", function () { showTab("settings"); });
  window.addEventListener("online", function () { if (user) syncNow(); });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && user && !busy) syncNow();
  });

  // ---------- 外觀（主題） ----------
  (function () {
    var TKEY = "eyeyoga.theme";
    var radios = document.querySelectorAll('input[name="theme"]');
    if (!radios.length) return;
    var cur = "system";
    try {
      var t = localStorage.getItem(TKEY);
      if (/^dark-[abc]$/.test(t || "")) { t = "dark"; localStorage.setItem(TKEY, "dark"); }   // r10：試用過的深色 A／B／C → 深色（現在的深色就是 A 藍墨）
      if (t === "light" || t === "dark") cur = t;
    } catch (e) {}
    function apply(v) {
      var root = document.documentElement;
      if (v === "light" || v === "dark") root.setAttribute("data-theme", v);
      else root.removeAttribute("data-theme");
      root.removeAttribute("data-dark");
    }
    radios.forEach(function (r) {
      r.checked = r.value === cur;
      r.addEventListener("change", function () {
        if (!r.checked) return;
        apply(r.value);
        try { if (r.value === "system") localStorage.removeItem(TKEY); else localStorage.setItem(TKEY, r.value); } catch (e) {}
      });
    });
    apply(cur);
  })();

  // ---------- 備份：上次匯出時間（只存在這台裝置） ----------
  function showLastExport() {
    var p = $("last-export"); if (!p) return;
    var t = 0; try { t = Number(localStorage.getItem("eyeyoga.lastExport")) || 0; } catch (e) {}
    var v = $("view-data");
    if (t > 0) { var d = new Date(t); p.textContent = "上次匯出：" + d.getFullYear() + " 年 " + (d.getMonth() + 1) + " 月 " + d.getDate() + " 日"; v.classList.remove("no-backup"); }
    else { p.textContent = "還沒有匯出過備份"; v.classList.add("no-backup"); }
  }
  showLastExport();

  // ---------- 啟動 ----------
  data = load();
  selDate = today(); calMonth = selDate.slice(0, 7);
  $("f-date").value = today();
  refreshAll();
  setStatus("off", "");
  initCloud();
  // ---------- 課程重點（展開／收合；不依賴登入） ----------
  (function () {
    var ds = document.querySelectorAll("#view-course details.kp");
    var o = $("course-open"), c = $("course-close");
    if (o) o.addEventListener("click", function () { ds.forEach(function (d) { d.open = true; }); });
    if (c) c.addEventListener("click", function () { ds.forEach(function (d) { d.open = false; }); });
  })();
})();

