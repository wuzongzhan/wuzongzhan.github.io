/* 糰糰和點點：練功房和闖關章節共用的學習夥伴。
   夥伴資料存在練功房的紀錄裡（localStorage 'zz-dojo' 的 xp 和 pet），所以在章節答對題目，練功房的夥伴也會長大。
   圖檔在 static/media/characters/，路徑由頁面上的 window.ZZ_CHARS 提供。 */
(function () {
  if (window.ZZBuddy) return;
  var KEY = 'zz-dojo';
  var BASE = window.ZZ_CHARS || '/media/characters/';
  var BUDDIES = {
    tuan: { name: '糰糰', who: '藍色小松鼠', trait: '勇敢、愛衝第一',
      poses: { wave: 'tuantuan-wave', cheer: 'tuantuan-cheer', calc: 'tuantuan-calc', ruler: 'tuantuan-ruler', write: 'tuantuan-write', jump: 'tuantuan-jump', think: 'tuantuan-think', hi: 'tuantuan-wave2' } },
    dian: { name: '點點', who: '桃色小兔子', trait: '細心、有耐心',
      poses: { wave: 'diandian-wave', cheer: 'diandian-cheer', calc: 'diandian-calc', ruler: 'diandian-ruler', write: 'diandian-write', jump: 'diandian-cheer', think: 'diandian-write', hi: 'diandian-wave' } }
  };
  /* 升級解鎖的動作（取代原本晶片夥伴的配件） */
  var POSES = [
    { id: 'cheer', name: '歡呼', lv: 2 },
    { id: 'calc', name: '拿計算機', lv: 4 },
    { id: 'ruler', name: '拿尺', lv: 7 },
    { id: 'write', name: '寫作業', lv: 10 },
    { id: 'duo', name: '兩個一起', lv: 13 }
  ];
  var STAGES = [[1, '新手探險家'], [3, '見習探險家'], [6, '森林嚮導'], [10, '島嶼勇者'], [15, '數學腦傳說']];
  /* 有字的貼圖只用在固定的時機（見設計文件） */
  var SAY = {
    right: ['tuantuan-say-right', 'tuantuan-cheer', 'tuantuan-jump', 'diandian-cheer'],
    combo: ['tuantuan-say-brain', 'tuantuan-jump'],
    wrong: ['diandian-say-again', 'tuantuan-say-again'],
    wrong2: ['tuantuan-say-step', 'diandian-say-with'],
    slow: ['tuantuan-say-slow', 'diandian-say-slow'],
    close: ['tuantuan-say-close'],
    start: ['tuantuan-say-start'],
    hard: ['tuantuan-say-hard'],
    draw: ['tuantuan-say-draw'],
    brain: ['tuantuan-say-brain'],
    think: ['diandian-say-with']
  };
  var ALT = {
    'tuantuan-say-right': '糰糰：算對了，超棒！', 'tuantuan-say-brain': '糰糰：你很有數學腦！', 'diandian-say-again': '點點：再想一下，就懂了！',
    'tuantuan-say-again': '糰糰：再想一下，就懂了！', 'tuantuan-say-step': '糰糰：一步一步來！', 'diandian-say-with': '點點：別急，我陪你算！',
    'tuantuan-say-slow': '糰糰：慢慢算，會更準！', 'diandian-say-slow': '點點：慢慢，會更準！', 'tuantuan-say-close': '糰糰：你快算出來了！',
    'tuantuan-say-start': '糰糰：今天也要加油算！', 'tuantuan-say-hard': '糰糰：不怕難題！', 'tuantuan-say-draw': '糰糰：先畫圖看看！'
  };

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* 舊紀錄（晶片夥伴）轉成糰糰：經驗、等級都保留；名字還是預設的「小晶」就換成糰糰，配件改回基本動作 */
  function fix(d) {
    d.pet = d.pet || {};
    if (!BUDDIES[d.pet.who]) {
      d.pet.who = 'tuan';
      if (!d.pet.name || d.pet.name === '小晶') d.pet.name = '糰糰';
      if (!POSES.some(function (p) { return p.id === d.pet.acc; })) d.pet.acc = '';
    }
    if (!d.pet.name) d.pet.name = BUDDIES[d.pet.who].name;
    d.xp = d.xp || 0;
    return d;
  }
  function need(L) { return 25 * (L - 1) * L; }
  function lvOf(xp) { var L = 1; while (xp >= need(L + 1)) L++; return L; }
  function stageOf(L) { var s = 0; STAGES.forEach(function (x, i) { if (L >= x[0]) s = i; }); return s; }
  function src(file) { return BASE + file + '.webp'; }
  function img(file, cls, alt) { return '<img class="' + (cls || '') + '" src="' + src(file) + '" alt="' + esc(alt == null ? (ALT[file] || '') : alt) + '" width="256" height="256" loading="lazy" decoding="async">'; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* 夥伴的圖：L 等級、pose 動作、cls 額外 class */
  function petHTML(pet, L, cls) {
    var b = BUDDIES[pet.who] || BUDDIES.tuan, s = stageOf(L), p = pet.acc || '';
    var unlocked = POSES.filter(function (x) { return x.id === p && L >= x.lv; })[0];
    var label = esc(pet.name) + '（' + b.name + '・' + STAGES[s][1] + '）';
    var inner;
    if (unlocked && p === 'duo') {
      var other = pet.who === 'tuan' ? BUDDIES.dian : BUDDIES.tuan;
      inner = img(b.poses.cheer, 'zz-buddy__img', '') + img(other.poses.wave, 'zz-buddy__img zz-buddy__img--2', '');
    } else {
      inner = img(b.poses[unlocked ? p : 'wave'], 'zz-buddy__img', '');
    }
    return '<span class="zz-pet zz-buddy zz-buddy--s' + s + (p === 'duo' && unlocked ? ' zz-buddy--duo' : '') + ' ' + (cls || '') + '" role="img" aria-label="' + label + '">' + inner + (s >= 4 ? '<span class="zz-buddy__crown" aria-hidden="true">✦</span>' : '') + '</span>';
  }
  /* 答題反應：kind 是 SAY 的鍵 */
  function react(kind) { var f = pick(SAY[kind] || SAY.right); return img(f, 'zz-say', ALT[f] || ''); }
  function addXP(n) {
    var d = fix(load()), b = lvOf(d.xp); d.xp += n; save(d);
    var a = lvOf(d.xp);
    return { before: b, after: a, evolved: stageOf(a) > stageOf(b), name: d.pet.name, stage: STAGES[stageOf(a)][1] };
  }
  function current() { var d = fix(load()); return { pet: d.pet, xp: d.xp, L: lvOf(d.xp), buddy: BUDDIES[d.pet.who] }; }

  window.ZZBuddy = {
    BUDDIES: BUDDIES, POSES: POSES, STAGES: STAGES, fix: fix, need: need, lvOf: lvOf, stageOf: stageOf,
    img: img, src: src, petHTML: petHTML, react: react, addXP: addXP, current: current, load: load, save: save
  };
})();
