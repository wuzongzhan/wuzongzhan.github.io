/* 國小基礎練功房：七種計算、每種五關。每回合 10 題，答對 8 題過關（8 題一顆星、9 題兩顆、10 題三顆），過關才開下一關。
   紀錄只存在這台裝置的瀏覽器（localStorage），不用登入。 */
(function () {
  var root = document.getElementById('zz-dojo');
  if (!root) return;
  var KEY = 'zz-dojo';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  var data = load(); data.stars = data.stars || {}; data.badges = data.badges || {};

  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[ri(0, a.length - 1)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function F(n, d) { var g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }
  function fadd(x, y) { return F(x.n * y.d + y.n * x.d, x.d * y.d); }
  function fsub(x, y) { return F(x.n * y.d - y.n * x.d, x.d * y.d); }
  function fmul(x, y) { return F(x.n * y.n, x.d * y.d); }
  function fdiv(x, y) { return F(x.n * y.d, x.d * y.n); }
  function fr(n, d) { return '<span class="zz-fr"><span>' + n + '</span><span>' + d + '</span></span>'; }
  function showF(x, mixed) {
    if (x.d === 1) return String(x.n);
    if (mixed && x.n > x.d) return Math.floor(x.n / x.d) + fr(x.n % x.d, x.d);
    return fr(x.n, x.d);
  }
  function ansText(x) {
    if (x.d === 1) return String(x.n);
    if (x.n > x.d) return x.n + '/' + x.d + '（或 ' + Math.floor(x.n / x.d) + '又' + (x.n % x.d) + '/' + x.d + '）';
    return x.n + '/' + x.d;
  }
  /* 小數用整數算：v 是乘上 10^p 之後的整數 */
  function D(v, p) { return { v: v, p: p }; }
  function dstr(x) {
    var s = String(Math.abs(x.v)), p = x.p;
    while (s.length <= p) s = '0' + s;
    var r = p ? s.slice(0, s.length - p) + '.' + s.slice(s.length - p) : s;
    if (p) r = r.replace(/0+$/, '').replace(/\.$/, '');
    return (x.v < 0 ? '-' : '') + r;
  }
  function I(v) { return { t: 'num', v: v, text: String(v) }; }
  function N(x) { var s = dstr(x); return { t: 'num', v: parseFloat(s), text: s }; }
  function Q(html, ans) { return { html: html, ans: ans }; }
  var X = ' × ', DV = ' ÷ ';
  function noCarry(dig) { var a = 0, b = 0, m = 1; for (var i = 0; i < dig; i++) { var x = ri(i === dig - 1 ? 1 : 0, 8), y = ri(i === dig - 1 ? 1 : 0, 9 - x); a += x * m; b += y * m; m *= 10; } return [a, b]; }

  var SKILLS = [
    { id: 'add', name: '加法', icon: '＋', levels: [
      function () { var a = ri(1, 9), b = ri(1, 9); return Q(a + ' + ' + b, I(a + b)); },
      function () { var p = noCarry(2); return Q(p[0] + ' + ' + p[1], I(p[0] + p[1])); },
      function () { var a = ri(1, 7) * 10 + ri(2, 9), b = ri(1, 8 - Math.floor(a / 10)) * 10 + ri(11 - a % 10, 9); return Q(a + ' + ' + b, I(a + b)); },
      function () { var a = ri(100, 899), b = ri(100, 899); return Q(a + ' + ' + b, I(a + b)); },
      function () { var a = ri(1000, 8999), b = ri(150, 8999 - a + 999); return Q(a + ' + ' + b, I(a + b)); }
    ] },
    { id: 'sub', name: '減法', icon: '−', levels: [
      function () { var a = ri(10, 18), b = ri(a - 9, 9); return Q(a + ' − ' + b, I(a - b)); },
      function () { var p = noCarry(2), s = p[0] + p[1]; return Q(s + ' − ' + p[1], I(p[0])); },
      function () { var t1 = ri(3, 9), t2 = ri(1, t1 - 1), o1 = ri(0, 8), o2 = ri(o1 + 1, 9), a = t1 * 10 + o1, b = t2 * 10 + o2; return Q(a + ' − ' + b, I(a - b)); },
      function () { var a = ri(200, 999), b = ri(100, a - 1); return Q(a + ' − ' + b, I(a - b)); },
      function () { var a = Math.random() < 0.5 ? ri(2, 9) * 1000 + ri(0, 9) : ri(1500, 9999), b = ri(150, a - 1); return Q(a + ' − ' + b, I(a - b)); }
    ] },
    { id: 'mul', name: '乘法', icon: '×', levels: [
      function () { var a = ri(2, 9), b = ri(2, 9); return Q(a + X + b, I(a * b)); },
      function () { var a = ri(12, 99), b = ri(2, 9); return Q(a + X + b, I(a * b)); },
      function () { var a = ri(102, 999), b = ri(2, 9); return Q(a + X + b, I(a * b)); },
      function () { var a = ri(12, 99), b = ri(12, 99); return Q(a + X + b, I(a * b)); },
      function () { var a = ri(102, 999), b = ri(12, 99); return Q(a + X + b, I(a * b)); }
    ] },
    { id: 'div', name: '除法', icon: '÷', levels: [
      function () { var b = ri(2, 9), q = ri(2, 9); return Q(b * q + DV + b, I(q)); },
      function () { var b = ri(2, 6), q = ri(11, Math.floor(99 / b)); return Q(b * q + DV + b, I(q)); },
      function () { var b = ri(2, 9), q = ri(Math.ceil(100 / b), Math.floor(999 / b)); return Q(b * q + DV + b, I(q)); },
      function () { var b = ri(11, 40), q = ri(Math.max(2, Math.ceil(100 / b)), Math.floor(999 / b)); return Q(b * q + DV + b, I(q)); },
      function () { var b = ri(12, 60), q = ri(Math.ceil(1000 / b), Math.floor(9999 / b)); return Q(b * q + DV + b, I(q)); }
    ] },
    { id: 'mix', name: '四則運算', icon: '混', levels: [
      function () { var a = ri(2, 40), b = ri(2, 9), c = ri(2, 9); return Math.random() < 0.5 ? Q(a + ' + ' + b + X + c, I(a + b * c)) : Q(b * c + a + ' − ' + b + X + c, I(a)); },
      function () { var a = ri(2, 9), b = ri(2, 9), d = ri(2, 9), q = ri(1, a * b > 2 ? Math.min(9, a * b - 1) : 1); return Q(a + X + b + ' − ' + d * q + DV + d, I(a * b - q)); },
      function () { var a = ri(2, 30), b = ri(2, 30), c = ri(2, 9); var k = ri(0, 2);
        if (k === 0) return Q('(' + a + ' + ' + b + ')' + X + c, I((a + b) * c));
        if (k === 1) { var m = Math.max(a, b) + 1, n = Math.min(a, b); return Q('(' + m + ' − ' + n + ')' + X + c, I((m - n) * c)); }
        var s = c * ri(2, 9), x = ri(1, s - 1); return Q('(' + x + ' + ' + (s - x) + ')' + DV + c, I(s / c)); },
      function () { var a = ri(2, 9), c = ri(1, 20), b = c + ri(1, 9), d = ri(1, 50); return Q(a + X + '(' + b + ' − ' + c + ') + ' + d, I(a * (b - c) + d)); },
      function () { var b = ri(2, 9), c = ri(2, 9), e = ri(2, 9), q = ri(2, 9), a = ri(q, 60); return Q(a + ' + ' + b + X + c + ' − ' + e * q + DV + e, I(a + b * c - q)); }
    ] },
    { id: 'frac', name: '分數', icon: '½', frac: true, levels: [
      function () { var d = ri(3, 12), a = ri(1, d - 1), b = ri(1, d - 1), x = F(a, d), y = F(b, d);
        if (Math.random() < 0.5 && a !== b) { var hi = Math.max(a, b), lo = Math.min(a, b); return Q(fr(hi, d) + ' − ' + fr(lo, d), fsub(F(hi, d), F(lo, d))); }
        return Q(fr(a, d) + ' + ' + fr(b, d), fadd(F(a, d), F(b, d))); },
      function () { var pr = pick([[2, 3], [2, 5], [3, 4], [4, 6], [3, 5], [2, 7], [4, 5], [6, 8], [5, 10], [3, 8], [4, 10], [6, 9], [2, 9], [3, 6]]);
        var d1 = pr[0], d2 = pr[1], x = F(ri(1, d1 - 1), d1), y = F(ri(1, d2 - 1), d2);
        if (Math.random() < 0.5) return Q(fr(x.n, x.d) + ' + ' + fr(y.n, y.d), fadd(x, y));
        var big = x.n * y.d >= y.n * x.d ? x : y, sm = big === x ? y : x; if (big.n * sm.d === sm.n * big.d) return Q(fr(x.n, x.d) + ' + ' + fr(y.n, y.d), fadd(x, y));
        return Q(fr(big.n, big.d) + ' − ' + fr(sm.n, sm.d), fsub(big, sm)); },
      function () { var pr = pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 6], [2, 4], [5, 10]]), d1 = pr[0], d2 = pr[1];
        var x = F(ri(1, d1 - 1) + d1 * ri(1, 4), d1), y = F(ri(1, d2 - 1) + d2 * ri(1, 3), d2);
        if (Math.random() < 0.5) return Q(showF(x, true) + ' + ' + showF(y, true), fadd(x, y));
        var big = x.n * y.d >= y.n * x.d ? x : y, sm = big === x ? y : x; if (big.n * sm.d === sm.n * big.d) return Q(showF(x, true) + ' + ' + showF(y, true), fadd(x, y));
        return Q(showF(big, true) + ' − ' + showF(sm, true), fsub(big, sm)); },
      function () { var d1 = ri(2, 9), x = F(ri(1, d1 - 1), d1);
        if (Math.random() < 0.5) { var k = ri(2, 12); return Q(fr(x.n, x.d) + X + k, fmul(x, F(k, 1))); }
        var d2 = ri(2, 9), y = F(ri(1, d2 - 1), d2); return Q(fr(x.n, x.d) + X + fr(y.n, y.d), fmul(x, y)); },
      function () { var d2 = ri(2, 9), y = F(ri(1, d2 - 1), d2);
        if (Math.random() < 0.4) { var k = ri(1, 9); return Q(k + DV + fr(y.n, y.d), fdiv(F(k, 1), y)); }
        var d1 = ri(2, 9), x = F(ri(1, d1 - 1), d1); return Q(fr(x.n, x.d) + DV + fr(y.n, y.d), fdiv(x, y)); }
    ] },
    { id: 'dec', name: '小數', icon: '.5', levels: [
      function () { var a = ri(11, 999), b = ri(11, 999); if (Math.random() < 0.5) return Q(dstr(D(a, 1)) + ' + ' + dstr(D(b, 1)), N(D(a + b, 1))); var h = Math.max(a, b), l = Math.min(a, b); return Q(dstr(D(h, 1)) + ' − ' + dstr(D(l, 1)), N(D(h - l, 1))); },
      function () { var a = ri(101, 9999), b = Math.random() < 0.5 ? ri(11, 999) * 10 : ri(101, 9999); if (Math.random() < 0.5) return Q(dstr(D(a, 2)) + ' + ' + dstr(D(b, 2)), N(D(a + b, 2))); var h = Math.max(a, b), l = Math.min(a, b); if (h === l) h += 7; return Q(dstr(D(h, 2)) + ' − ' + dstr(D(l, 2)), N(D(h - l, 2))); },
      function () { var p = ri(1, 2), a = p === 1 ? ri(11, 999) : ri(101, 999), k = Math.random() < 0.6 ? ri(2, 9) : ri(12, 30); return Q(dstr(D(a, p)) + X + k, N(D(a * k, p))); },
      function () { var a = ri(11, 99), b = ri(11, 99); if (Math.random() < 0.5) return Q(dstr(D(a, 1)) + X + dstr(D(b, 1)), N(D(a * b, 2))); var c = ri(101, 999); return Q(dstr(D(c, 2)) + X + dstr(D(b, 1)), N(D(c * b, 3))); },
      function () { if (Math.random() < 0.4) { var pr = pick([[7, 4], [9, 4], [3, 8], [5, 8], [7, 5], [9, 20], [13, 4], [11, 8], [3, 4], [21, 25]]); return Q(pr[0] + DV + pr[1], N(D(pr[0] * 1000 / pr[1], 3))); }
        var b = ri(2, 9), q = ri(11, 999), p = q % 10 ? 2 : 1; if (p === 1) q = q / 10; return Q(dstr(D(b * q, p)) + DV + b, N(D(q, p))); }
    ] }
  ];
  var LEVEL_TIPS = {
    add: ['一位數加一位數', '二位數加法（不進位）', '二位數加法（要進位）', '三位數加法', '四位數加法'],
    sub: ['20 以內的減法', '二位數減法（不借位）', '二位數減法（要借位）', '三位數減法', '四位數減法（連續借位）'],
    mul: ['九九乘法', '二位數乘一位數', '三位數乘一位數', '二位數乘二位數', '三位數乘二位數'],
    div: ['九九除法', '二位數除以一位數', '三位數除以一位數', '三位數除以二位數', '四位數除以二位數'],
    mix: ['先乘除後加減', '乘、除、加減一起來', '有括號先算括號', '括號＋乘法＋加法', '四種運算一起來'],
    frac: ['同分母加減', '異分母加減', '帶分數加減', '分數乘法', '分數除法'],
    dec: ['一位小數加減', '二位小數加減', '小數乘整數', '小數乘小數', '小數除以整數']
  };
  var BADGES = [
    { id: 'first', name: '初次練功', how: '完成第一回合' },
    { id: 'perfect', name: '十全十美', how: '一回合 10 題全對' },
    { id: 'fast', name: '快手', how: '60 秒內 10 題全對' },
    { id: 'all', name: '全能高手', how: '七種計算全部五關都過關' }
  ];
  SKILLS.forEach(function (s) { BADGES.splice(BADGES.length - 1, 0, { id: 'skill-' + s.id, name: s.name + '達人', how: s.name + '五關全部過關' }); });
  var TITLES = [[0, '練功新手'], [10, '見習弟子'], [30, '小俠'], [60, '大俠'], [90, '掌門'], [105, '一代宗師']];

  function stars(sid, lv) { return (data.stars[sid] || [])[lv] || 0; }
  function unlocked(sid, lv) { return lv === 0 || stars(sid, lv - 1) > 0; }
  function total() { var t = 0; SKILLS.forEach(function (s) { for (var i = 0; i < 5; i++) t += stars(s.id, i); }); return t; }
  function title() { var t = total(), r = TITLES[0][1]; TITLES.forEach(function (x) { if (t >= x[0]) r = x[1]; }); return r; }
  function starStr(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function norm(s) {
    s = String(s || ''); if (s.normalize) s = s.normalize('NFKC');
    return s.replace(/\s+/g, ' ').trim().replace(/[−–—]/g, '-');
  }
  /* 回傳 {ok, msg} */
  function grade(input, ans) {
    var s = norm(input);
    if (!s) return { ok: false, empty: true };
    if (ans.t === 'num') {
      var t = s.replace(/,/g, '').replace(/ /g, '');
      if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return { ok: false, msg: '請只寫數字。' };
      return { ok: Math.abs(parseFloat(t) - ans.v) < 1e-9 };
    }
    var m, w = 0, n, d;
    var t2 = s.replace(/\s*又\s*/, '又').replace(/\s*\/\s*/g, '/');
    if ((m = /^(\d+)$/.exec(t2))) { n = +m[1]; d = 1; }
    else if ((m = /^(\d+)\/(\d+)$/.exec(t2))) { n = +m[1]; d = +m[2]; }
    else if ((m = /^(\d+)(?:又| |\+)(\d+)\/(\d+)$/.exec(t2))) { w = +m[1]; n = +m[2]; d = +m[3]; if (n >= d) return { ok: false, msg: '帶分數後面的分數要比 1 小。' }; }
    else return { ok: false, msg: '分數打成 3/4，帶分數打成 2又1/3。' };
    if (!d) return { ok: false, msg: '分母不能是 0。' };
    var val = F(w * d + n, d);
    var same = val.n === ans.n && val.d === ans.d;
    if (!same) return { ok: false };
    if (gcd(n, d) !== 1 && !(d === 1)) return { ok: false, msg: '數值對了，但還要約成最簡分數。' };
    if (d === 1 && w) return { ok: false };
    return { ok: true };
  }

  var view = document.createElement('div');
  root.appendChild(view);

  function home(newBadges) {
    var t = total();
    var h = '<div class="zz-dj__hero"><div><p class="zz-dj__title">' + title() + '</p><p class="zz-dj__sub">星星 <strong>' + t + '</strong> / 105　徽章 <strong>' +
      BADGES.filter(function (b) { return data.badges[b.id]; }).length + '</strong> / ' + BADGES.length + '</p></div>' +
      '<div class="zz-dj__bar"><span style="width:' + Math.round(t / 105 * 100) + '%"></span></div></div>';
    h += '<div class="zz-dj__grid">';
    SKILLS.forEach(function (s) {
      var passed = 0; for (var i = 0; i < 5; i++) if (stars(s.id, i)) passed++;
      h += '<section class="zz-dj__skill" id="dj-' + s.id + '"><div class="zz-dj__skhead"><span class="zz-dj__icon">' + s.icon + '</span><div><h3>' + s.name + '</h3><p>' + passed + ' / 5 關' + (passed === 5 ? '・已得徽章' : '') + '</p></div></div><div class="zz-dj__lvs">';
      for (var j = 0; j < 5; j++) {
        var u = unlocked(s.id, j);
        h += '<button type="button" class="zz-dj__lv' + (u ? '' : ' is-locked') + (stars(s.id, j) ? ' is-passed' : '') + '" data-s="' + s.id + '" data-l="' + j + '"' + (u ? '' : ' disabled') +
          ' title="' + LEVEL_TIPS[s.id][j] + '"><b>第 ' + (j + 1) + ' 關</b><span>' + (u ? starStr(stars(s.id, j)) : '未解鎖') + '</span><small>' + LEVEL_TIPS[s.id][j] + '</small></button>';
      }
      h += '</div></section>';
    });
    h += '</div><h3 class="zz-dj__h">徽章牆</h3><div class="zz-dj__badges">';
    BADGES.forEach(function (b) {
      var got = data.badges[b.id];
      h += '<div class="zz-dj__badge' + (got ? ' is-got' : '') + (newBadges && newBadges.indexOf(b.id) >= 0 ? ' is-new' : '') + '"><span class="zz-dj__medal">' + (got ? '★' : '?') + '</span><b>' + b.name + '</b><small>' + (got ? '得到於 ' + got : b.how) + '</small></div>';
    });
    h += '</div><p class="zz-dj__note">紀錄只存在這台裝置的瀏覽器，換手機或清除瀏覽紀錄就會重來。</p>';
    view.innerHTML = h;
    view.querySelectorAll('.zz-dj__lv:not([disabled])').forEach(function (b) {
      b.addEventListener('click', function () { play(b.getAttribute('data-s'), +b.getAttribute('data-l')); });
    });
  }

  function play(sid, lv) {
    var skill = SKILLS.filter(function (s) { return s.id === sid; })[0];
    var qs = [], seen = {};
    for (var tries = 0; qs.length < 10 && tries < 200; tries++) { var q = skill.levels[lv](); if (!seen[q.html]) { seen[q.html] = 1; qs.push(q); } }
    var k = 0, right = 0, t0 = Date.now(), waiting = false, timer;
    view.innerHTML = '<div class="zz-dj__play"><div class="zz-dj__top"><button type="button" class="zz-btn zz-btn--sm zz-dj__quit">‹ 回練功房</button><span class="zz-dj__lvname">' + skill.name + '・第 ' + (lv + 1) + ' 關</span><span class="zz-dj__time">0 秒</span></div>' +
      '<div class="zz-dj__prog"><span></span></div><p class="zz-dj__count"></p><div class="zz-dj__q"></div>' +
      '<form class="zz-dj__form" novalidate><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="答案"' + (skill.frac ? '' : ' inputmode="decimal"') + '><button type="submit" class="zz-btn zz-btn--primary">送出</button></form>' +
      (skill.frac ? '<p class="zz-dj__tip">分數打成 3/4，帶分數打成 2又1/3，答案要約成最簡分數。</p>' : '') +
      '<p class="zz-dj__fb" aria-live="polite"></p></div>';
    var qEl = view.querySelector('.zz-dj__q'), inp = view.querySelector('input'), fb = view.querySelector('.zz-dj__fb'), form = view.querySelector('form'), btn = form.querySelector('button');
    var cnt = view.querySelector('.zz-dj__count'), prog = view.querySelector('.zz-dj__prog span'), tEl = view.querySelector('.zz-dj__time');
    timer = setInterval(function () { tEl.textContent = Math.round((Date.now() - t0) / 1000) + ' 秒'; }, 500);
    view.querySelector('.zz-dj__quit').addEventListener('click', function () { clearInterval(timer); home(); });
    function render() {
      waiting = false; qEl.innerHTML = qs[k].html + ' = '; inp.value = ''; fb.textContent = ''; fb.className = 'zz-dj__fb'; btn.textContent = '送出';
      cnt.textContent = '第 ' + (k + 1) + '／10 題　答對 ' + right + ' 題'; prog.style.width = (k * 10) + '%';
      inp.focus();
    }
    function next() { k++; if (k >= qs.length) finish(); else render(); }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (waiting) { next(); return; }
      var r = grade(inp.value, qs[k].ans);
      if (r.empty) { fb.textContent = '先寫下答案。'; return; }
      if (r.ok) { right++; fb.className = 'zz-dj__fb is-right'; fb.textContent = '答對了！'; waiting = true; setTimeout(function () { if (waiting) next(); }, 550); }
      else { fb.className = 'zz-dj__fb is-wrong'; fb.innerHTML = (r.msg ? esc(r.msg) + ' ' : '') + '正確答案是 <b>' + esc(qs[k].ans.t === 'num' ? qs[k].ans.text : ansText(qs[k].ans)) + '</b>'; btn.textContent = '下一題'; waiting = true; }
    });
    function finish() {
      clearInterval(timer);
      var sec = Math.round((Date.now() - t0) / 1000), st = right >= 10 ? 3 : right >= 9 ? 2 : right >= 8 ? 1 : 0, today = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
      var arr = data.stars[sid] || [0, 0, 0, 0, 0], before = arr[lv] || 0; arr[lv] = Math.max(before, st); data.stars[sid] = arr;
      var got = [];
      function give(id) { if (!data.badges[id]) { data.badges[id] = today; got.push(id); } }
      give('first');
      if (right === 10) give('perfect');
      if (right === 10 && sec <= 60) give('fast');
      if (arr.every(function (x) { return x > 0; })) give('skill-' + sid);
      if (SKILLS.every(function (s) { return data.badges['skill-' + s.id]; })) give('all');
      save(data);
      var names = got.map(function (id) { return BADGES.filter(function (b) { return b.id === id; })[0].name; });
      var h = '<div class="zz-dj__result"><p class="zz-dj__big">' + (st ? '過關！' : '再練一次') + '</p><p class="zz-dj__stars">' + starStr(st) + '</p>' +
        '<p>答對 <strong>' + right + '</strong> / 10 題，用了 ' + sec + ' 秒。' + (st ? '' : '答對 8 題就能過關。') + (st > before && before ? '刷新了這關的星星！' : '') + '</p>' +
        (names.length ? '<p class="zz-dj__newb">得到新徽章：' + names.join('、') + '</p>' : '') + '<div class="zz-dj__acts">' +
        '<button type="button" class="zz-btn zz-dj__again">再練一次</button>' +
        (st && lv < 4 ? '<button type="button" class="zz-btn zz-btn--primary zz-dj__next">下一關 ›</button>' : '') +
        '<button type="button" class="zz-btn zz-dj__home">回練功房</button></div></div>';
      view.innerHTML = h;
      view.querySelector('.zz-dj__again').addEventListener('click', function () { play(sid, lv); });
      var nb = view.querySelector('.zz-dj__next'); if (nb) nb.addEventListener('click', function () { play(sid, lv + 1); });
      view.querySelector('.zz-dj__home').addEventListener('click', function () { home(got); });
    }
    render();
  }
  window.ZZDojo = { SKILLS: SKILLS, grade: grade, F: F };
  home();
  var hs = (location.hash || '').slice(1), tgt = hs && document.getElementById('dj-' + hs);
  if (tgt) { tgt.classList.add('is-flash'); setTimeout(function () { tgt.scrollIntoView({ block: 'center' }); }, 60); }
})();
