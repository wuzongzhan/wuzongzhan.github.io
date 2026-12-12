/* 國小基礎練功房：九種計算、每種五關。每回合 10 題，答對 8 題過關（8 題一顆星、9 題兩顆、10 題三顆），過關才開下一關。
   另外有每日任務（3 題，算連續天數）、計時賽（跟自己的紀錄比）、復仇關（答錯的題目），答對得經驗值，養大夥伴糰糰或點點。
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
    ] },
    { id: 'conv', name: '單位換算', icon: '換', levels: [
      function () { var k = ri(0, 3), a = ri(11, 99);
        if (k === 0) return Q(dstr(D(a, 1)) + ' 公里 = ？ 公尺', I(a * 100));
        if (k === 1) return Q(dstr(D(a, 1)) + ' 公斤 = ？ 公克', I(a * 100));
        if (k === 2) return Q(a * 100 + ' 公尺 = ？ 公里', N(D(a, 1)));
        return Q(dstr(D(a, 1)) + ' 公尺 = ？ 公分', I(a * 10)); },
      function () { var k = ri(0, 3), h = ri(1, 5), m = ri(5, 55);
        if (k === 0) return Q(h + ' 時 ' + m + ' 分 = ？ 分', I(h * 60 + m));
        if (k === 1) { var t = ri(2, 9) * 60 + ri(1, 59); return Q(t + ' 秒 = ' + Math.floor(t / 60) + ' 分 ？ 秒', I(t % 60)); }
        if (k === 2) { var x = ri(2, 6) * 60 + ri(1, 11) * 5; return Q(x + ' 分 = ' + Math.floor(x / 60) + ' 時 ？ 分', I(x % 60)); }
        var d = ri(2, 6), hh = ri(1, 23); return Q(d + ' 天 ' + hh + ' 時 = ？ 時', I(d * 24 + hh)); },
      function () { var k = ri(0, 3), a = ri(11, 99);
        if (k === 0) return Q(dstr(D(a, 1)) + ' 公升 = ？ 毫升', I(a * 100));
        if (k === 1) return Q(a * 100 + ' 立方公分 = ？ 公升', N(D(a, 1)));
        if (k === 2) return Q(dstr(D(a, 1)) + ' 公升 = ？ 立方公分', I(a * 100));
        return Q(dstr(D(a, 1)) + ' 立方公尺 = ？ 公升', I(a * 100)); },
      function () { var k = ri(0, 3), a = ri(2, 99);
        if (k === 0) return Q(a + ' 公頃 = ？ 平方公尺', I(a * 10000));
        if (k === 1) return Q(dstr(D(a, 1)) + ' 平方公里 = ？ 公頃', I(a * 10));
        if (k === 2) return Q(a + ' 公畝 = ？ 平方公尺', I(a * 100));
        return Q(a * 100 + ' 公畝 = ？ 公頃', I(a)); },
      function () { var k = ri(0, 3), a = ri(11, 99);
        if (k === 0) return Q(dstr(D(a, 1)) + ' 億 = ？ 萬', I(a * 1000));
        if (k === 1) return Q(a * 100 + ' 萬 = ？ 億', N(D(a, 2)));
        if (k === 2) return Q(dstr(D(a, 1)) + ' 公噸 = ？ 公斤', I(a * 100));
        return Q(a * 100 + ' 公斤 = ？ 公噸', N(D(a, 1))); }
    ] },
    { id: 'geo', name: '圖形公式', icon: '形', levels: [
      function () { var a = ri(3, 15), b = ri(2, a - 1); if (Math.random() < 0.5) return Q('長 ' + a + ' 公分、寬 ' + b + ' 公分的長方形，面積 = ？ 平方公分', I(a * b));
        return Q('長 ' + a + ' 公分、寬 ' + b + ' 公分的長方形，周長 = ？ 公分', I(2 * (a + b))); },
      function () { var b = ri(3, 16), h = ri(2, 12); if (Math.random() < 0.5) return Q('底 ' + b + ' 公分、高 ' + h + ' 公分的平行四邊形，面積 = ？ 平方公分', I(b * h));
        if (b * h % 2) b += 1; return Q('底 ' + b + ' 公分、高 ' + h + ' 公分的三角形，面積 = ？ 平方公分', I(b * h / 2)); },
      function () { var u = ri(2, 10), d = u + ri(1, 8), h = ri(2, 10); if ((u + d) * h % 2) h += 1; return Q('上底 ' + u + ' 公分、下底 ' + d + ' 公分、高 ' + h + ' 公分的梯形，面積 = ？ 平方公分', I((u + d) * h / 2)); },
      function () { if (Math.random() < 0.4) { var c = ri(2, 12); return Q('邊長 ' + c + ' 公分的正方體，體積 = ？ 立方公分', I(c * c * c)); }
        var l = ri(3, 15), w = ri(2, 10), h = ri(2, 10); return Q('長 ' + l + '、寬 ' + w + '、高 ' + h + ' 公分的長方體，體積 = ？ 立方公分', I(l * w * h)); },
      function () { var r = ri(1, 12); if (Math.random() < 0.5) return Q('半徑 ' + r + ' 公分的圓，周長 = ？ 公分（圓周率用 3.14）', N(D(628 * r, 2)));
        return Q('半徑 ' + r + ' 公分的圓，面積 = ？ 平方公分（圓周率用 3.14）', N(D(314 * r * r, 2))); }
    ] }

  ];
  var LEVEL_TIPS = {
    add: ['一位數加一位數', '二位數加法（不進位）', '二位數加法（要進位）', '三位數加法', '四位數加法'],
    sub: ['20 以內的減法', '二位數減法（不借位）', '二位數減法（要借位）', '三位數減法', '四位數減法（連續借位）'],
    mul: ['九九乘法', '二位數乘一位數', '三位數乘一位數', '二位數乘二位數', '三位數乘二位數'],
    div: ['九九除法', '二位數除以一位數', '三位數除以一位數', '三位數除以二位數', '四位數除以二位數'],
    mix: ['先乘除後加減', '乘、除、加減一起來', '有括號先算括號', '括號＋乘法＋加法', '四種運算一起來'],
    frac: ['同分母加減', '異分母加減', '帶分數加減', '分數乘法', '分數除法'],
    dec: ['一位小數加減', '二位小數加減', '小數乘整數', '小數乘小數', '小數除以整數'],
    conv: ['公里、公尺、公斤', '時、分、秒', '公升、毫升、立方公分', '公畝、公頃、平方公里', '億、萬、公噸'],
    geo: ['長方形面積和周長', '平行四邊形、三角形面積', '梯形面積', '長方體、正方體體積', '圓周長和圓面積']
  };
  var BADGES = [
    { id: 'first', name: '初次練功', how: '完成第一回合' },
    { id: 'perfect', name: '十全十美', how: '一回合 10 題全對' },
    { id: 'fast', name: '快手', how: '60 秒內 10 題全對' },
    { id: 'streak3', name: '三天不間斷', how: '每日任務連續 3 天' },
    { id: 'streak7', name: '一週不間斷', how: '每日任務連續 7 天' },
    { id: 'record', name: '超越自己', how: '計時賽打破自己的紀錄' },
    { id: 'combo10', name: '十連擊', how: '連續答對 10 題' },
    { id: 'revenge', name: '復仇成功', how: '在復仇關答對 5 題' },
    { id: 'all', name: '全能高手', how: '九種計算全部五關都過關' }
  ];
  SKILLS.forEach(function (s) { BADGES.splice(BADGES.length - 1, 0, { id: 'skill-' + s.id, name: s.name + '達人', how: s.name + '五關全部過關' }); });
  var TITLES = [[0, '練功新手'], [10, '見習弟子'], [30, '小俠'], [60, '大俠'], [100, '掌門'], [135, '一代宗師']];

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

  /* ===== 日期（台灣時間）===== */
  function isoAt(ms) { return new Date(ms + 8 * 3600000).toISOString().slice(0, 10); }
  function today() { return isoAt(Date.now()); }
  function shiftDay(iso, k) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); }

  /* ===== 舊紀錄升級：星星、徽章都保留，已經拿到的星星換成起始經驗值 ===== */
  if (!data.v) { data.xp = (data.xp || 0) + total() * 10; data.v = 2; }
  data.xp = data.xp || 0;
  window.ZZBuddy.fix(data);
  data.streak = data.streak || { n: 0, last: '', best: 0 };
  data.mission = data.mission || { date: '', done: false };
  data.best = data.best || {};
  data.wrong = data.wrong || [];
  data.revengeWins = data.revengeWins || 0;
  data.comboBest = data.comboBest || 0;
  save(data);

  /* ===== 音效（瀏覽器內建合成，不用下載檔案），可以關掉 ===== */
  var AC = null;
  function tone(freqs, opt) {
    if (data.mute) return;
    opt = opt || {};
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      var t = AC.currentTime, step = opt.step || 0.09, dur = opt.dur || 0.14;
      freqs.forEach(function (f, i) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = opt.type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + i * step);
        g.gain.exponentialRampToValueAtTime(opt.vol || 0.18, t + i * step + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * step + dur);
        o.connect(g); g.connect(AC.destination); o.start(t + i * step); o.stop(t + i * step + dur + 0.02);
      });
    } catch (e) {}
  }
  var SND = {
    right: function () { tone([660, 990]); },
    gold: function () { tone([784, 988, 1319], { step: 0.07 }); },
    wrong: function () { tone([247, 196], { type: 'triangle', vol: 0.12, step: 0.12, dur: 0.18 }); },
    win: function () { tone([523, 659, 784, 1047], { step: 0.11, dur: 0.22 }); }
  };
  function soundBtn() { return '<button type="button" class="zz-dj__snd" aria-pressed="' + (data.mute ? 'false' : 'true') + '" title="音效開關">' + (data.mute ? '🔇 音效關' : '🔊 音效開') + '</button>'; }
  function bindSound(scope) {
    scope.querySelectorAll('.zz-dj__snd').forEach(function (b) {
      b.addEventListener('click', function () {
        data.mute = !data.mute; save(data);
        scope.querySelectorAll('.zz-dj__snd').forEach(function (x) { x.outerHTML = soundBtn(); });
        bindSound(scope); if (!data.mute) SND.right();
      });
    });
  }

  /* ===== Google Analytics（網站有裝、訪客沒拒絕才送，跟作答紀錄同一套同意設定）===== */
  function track(name, params) {
    var c = null; try { c = localStorage.getItem('zz-consent'); } catch (e) {}
    if (c === 'denied' || typeof window.gtag !== 'function') return;
    try { window.gtag('event', name, params || {}); } catch (e) {}
  }

  /* ===== 夥伴：糰糰或點點（圖和等級規則在 zz-buddy.js），答對一題 +10 經驗，升級解鎖新動作 ===== */
  var B = window.ZZBuddy;
  var need = B.need, lvOf = B.lvOf, stageOf = B.stageOf, STAGES = B.STAGES, ACCS = B.POSES;
  function petSVG(L, acc, cls) { return B.petHTML({ who: data.pet.who, name: data.pet.name, acc: acc }, L, cls); }
  function addXP(n) {
    var b = lvOf(data.xp); data.xp += n; var a = lvOf(data.xp);
    if (a > b) track('dojo_level_up', { level: a });
    return { before: b, after: a, evolved: stageOf(a) > stageOf(b) };
  }

  /* ===== 連續天數 ===== */
  function streakNow() { var l = data.streak.last, t = today(); return (l === t || l === shiftDay(t, -1)) ? data.streak.n : 0; }
  function missionDone() { return data.mission.date === today() && data.mission.done; }

  /* ===== 復仇關：答錯的題目收進來，答對才消掉（最多 30 題）===== */
  function cleanHTML(s) { return String(s).replace(/<(?!\/?span(?: class="zz-fr")?>)[^>]*>/g, ''); }
  function addWrong(q) {
    if (data.wrong.some(function (w) { return w.html === q.html; })) return;
    data.wrong.push({ html: q.html, ans: q.ans, sid: q.sid, lv: q.lv, d: today() });
    if (data.wrong.length > 30) data.wrong.shift();
  }
  function removeWrong(q) { data.wrong = data.wrong.filter(function (w) { return w.html !== q.html; }); }

  /* ===== 煙火（減少動態效果的裝置就不放）===== */
  function fireworks() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.createElement('canvas'); cv.className = 'zz-dj__fx'; document.body.appendChild(cv);
    var W = cv.width = innerWidth, H = cv.height = innerHeight, cx = cv.getContext && cv.getContext('2d'), ps = [], cols = ['#f59e0b', '#14b8a6', '#ef4444', '#8b5cf6', '#fde047', '#22c55e', '#ec4899'];
    function burst(x, y) { for (var i = 0; i < 48; i++) { var a = Math.random() * 6.283, v = 2 + Math.random() * 4.5; ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: cols[i % cols.length] }); } }
    if (!cx) { cv.remove(); return; }
    var shots = [[0.25, 0.35, 0], [0.75, 0.3, 250], [0.5, 0.2, 500], [0.3, 0.45, 800], [0.7, 0.5, 1050]];
    shots.forEach(function (s) { setTimeout(function () { burst(W * s[0], H * s[1]); }, s[2]); });
    var t0 = Date.now();
    (function frame() {
      cx.clearRect(0, 0, W, H);
      ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.07; p.vx *= 0.985; p.life -= 0.012; if (p.life > 0) { cx.globalAlpha = p.life; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, 3, 0, 6.283); cx.fill(); } });
      ps = ps.filter(function (p) { return p.life > 0; });
      if (Date.now() - t0 < 3200) requestAnimationFrame(frame); else cv.remove();
    })();
  }

  var view = document.createElement('div');
  root.appendChild(view);
  function scrollUp() { var r = root.getBoundingClientRect(); if (r.top < 0) window.scrollTo(0, window.pageYOffset + r.top - 80); }

  /* ===== 首頁 ===== */
  function petPanel() {
    var L = lvOf(data.xp), s = stageOf(L), lo = need(L), hi = need(L + 1), pct = Math.round((data.xp - lo) / (hi - lo) * 100);
    var h = '<div class="zz-dj__pet"><div class="zz-dj__petpic">' + petSVG(L, data.pet.acc) + '</div><div class="zz-dj__petinfo">' +
      '<p class="zz-dj__petname"><button type="button" class="zz-dj__rename" title="幫夥伴取名字">' + esc(data.pet.name) + ' ✎</button></p>' +
      '<p class="zz-dj__petlv">Lv ' + L + '・' + STAGES[s][1] + '</p>' +
      '<div class="zz-dj__xp" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>' +
      '<p class="zz-dj__xpt">經驗 ' + data.xp + '，再 ' + (hi - data.xp) + ' 升級' + (s < 4 && L + 1 >= STAGES[s + 1][0] ? '，下一級會換新稱號！' : '') + '</p>' +
      '<div class="zz-dj__accs"><button type="button" class="zz-dj__acc' + (!data.pet.acc ? ' is-on' : '') + '" data-acc="">揮手</button>';
    ACCS.forEach(function (a) {
      var ok = L >= a.lv;
      h += '<button type="button" class="zz-dj__acc' + (data.pet.acc === a.id ? ' is-on' : '') + '" data-acc="' + a.id + '"' + (ok ? '' : ' disabled') + '>' + (ok ? a.name : 'Lv' + a.lv + ' 解鎖') + '</button>';
    });
    var other = data.pet.who === 'tuan' ? 'dian' : 'tuan';
    h += '</div><button type="button" class="zz-dj__swap" data-who="' + other + '">換成' + B.BUDDIES[other].name + '（' + B.BUDDIES[other].who + '）</button>';
    return h + '</div></div>';
  }
  function home(newBadges) {
    var t = total(), sn = streakNow(), md = missionDone();
    var h = '<div class="zz-dj__hero"><div class="zz-dj__herotxt"><p class="zz-dj__title">' + title() + '</p><p class="zz-dj__sub">星星 <strong>' + t + '</strong> / 105　徽章 <strong>' +
      BADGES.filter(function (b) { return data.badges[b.id]; }).length + '</strong> / ' + BADGES.length + '</p>' +
      '<div class="zz-dj__bar"><span style="width:' + Math.round(t / 105 * 100) + '%"></span></div>' + soundBtn() + '</div>' + petPanel() + '</div>';
    h += '<div class="zz-dj__modes">';
    h += '<section class="zz-dj__mode zz-dj__mode--mission' + (md ? ' is-done' : '') + '"><div class="zz-dj__flame' + (sn ? '' : ' is-out') + '" aria-label="連續 ' + sn + ' 天"><span>🔥</span><b>' + sn + '</b></div>' +
      '<h3>每日任務</h3><p>' + (md ? '今天完成了！明天再來，火才不會熄。' : sn ? '今天做完 3 題，連續天數變 ' + (sn + 1) + ' 天。' : '每天 3 題，大約 2 分鐘，天天做火就越燒越旺。') + '</p>' +
      '<button type="button" class="zz-btn ' + (md ? '' : 'zz-btn--primary ') + 'zz-dj__go" data-go="mission">' + (md ? '再練 3 題' : '開始今天的任務') + '</button>' +
      (data.streak.best > 1 ? '<small>最長連續 ' + data.streak.best + ' 天</small>' : '') + '</section>';
    var bests = Object.keys(data.best).length;
    h += '<section class="zz-dj__mode zz-dj__mode--timed"><div class="zz-dj__modeic">⏱️</div><h3>計時賽</h3><p>10 題計時，跟自己的紀錄比。答錯一題加 5 秒。</p>' +
      '<button type="button" class="zz-btn zz-btn--primary zz-dj__go" data-go="timed">選題目開始</button>' + (bests ? '<small>已經有 ' + bests + ' 個個人紀錄</small>' : '') + '</section>';
    var wn = data.wrong.length;
    h += '<section class="zz-dj__mode zz-dj__mode--revenge' + (wn ? '' : ' is-empty') + '"><div class="zz-dj__modeic">⚔️</div><h3>復仇關</h3><p>' + (wn ? '有 <b>' + wn + '</b> 題答錯的在等你，答對才會消掉。' : '答錯的題目會收到這裡，現在一題都沒有！') + '</p>' +
      '<button type="button" class="zz-btn ' + (wn ? 'zz-btn--primary ' : '') + 'zz-dj__go" data-go="revenge"' + (wn ? '' : ' disabled') + '>' + (wn ? '去復仇' : '沒有要復仇的') + '</button></section>';
    h += '</div>';
    h += '<h3 class="zz-dj__h">闖關</h3><div class="zz-dj__grid">';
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
    bindSound(view);
    view.querySelectorAll('.zz-dj__lv:not([disabled])').forEach(function (b) {
      b.addEventListener('click', function () { practice(b.getAttribute('data-s'), +b.getAttribute('data-l')); });
    });
    view.querySelectorAll('.zz-dj__go:not([disabled])').forEach(function (b) {
      b.addEventListener('click', function () { var g = b.getAttribute('data-go'); if (g === 'mission') mission(); else if (g === 'timed') timedPick(); else revenge(); });
    });
    view.querySelectorAll('.zz-dj__acc:not([disabled])').forEach(function (b) {
      b.addEventListener('click', function () { data.pet.acc = b.getAttribute('data-acc'); save(data); home(); });
    });
    var sw = view.querySelector('.zz-dj__swap');
    if (sw) sw.addEventListener('click', function () {
      var to = sw.getAttribute('data-who'), was = B.BUDDIES[data.pet.who].name;
      if (data.pet.name === was) data.pet.name = B.BUDDIES[to].name;
      data.pet.who = to; save(data); home();
    });
    var rn = view.querySelector('.zz-dj__rename');
    rn.addEventListener('click', function () {
      var p = rn.parentNode;
      p.innerHTML = '<form class="zz-dj__nameform"><input type="text" maxlength="8" aria-label="夥伴的名字" value="' + esc(data.pet.name) + '"><button type="submit" class="zz-btn zz-btn--sm">好了</button></form>';
      var f = p.querySelector('form'), i = f.querySelector('input'); i.focus(); i.select();
      f.addEventListener('submit', function (ev) { ev.preventDefault(); var v = norm(i.value).slice(0, 8); data.pet.name = v || B.BUDDIES[data.pet.who].name; save(data); home(); });
    });
  }

  /* ===== 出題 ===== */
  function skillOf(sid) { return SKILLS.filter(function (s) { return s.id === sid; })[0]; }
  function gen(sid, lv) { var q = skillOf(sid).levels[lv](); q.sid = sid; q.lv = lv; return q; }
  function make(n, sid, lv) {
    var qs = [], seen = {};
    for (var tries = 0; qs.length < n && tries < 200; tries++) { var q = gen(sid, lv); if (!seen[q.html]) { seen[q.html] = 1; qs.push(q); } }
    return qs;
  }
  function frontier(sid) { var lv = 0; for (var i = 0; i < 5; i++) if (unlocked(sid, i)) lv = i; return lv; }

  /* ===== 共用的作答畫面 =====
     o: { kind: practice / mission / timed / revenge, label, qs, done(result) } */
  function run(o) {
    var qs = o.qs, k = 0, right = 0, wrongN = 0, combo = 0, maxCombo = 0, xp = 0, t0 = Date.now(), waiting = false, timer;
    view.innerHTML = '<div class="zz-dj__play zz-dj__play--' + o.kind + '"><div class="zz-dj__top"><button type="button" class="zz-btn zz-btn--sm zz-dj__quit">‹ 回練功房</button><span class="zz-dj__lvname">' + o.label + '</span>' + soundBtn() + '<span class="zz-dj__time">0 秒</span></div>' +
      '<div class="zz-dj__prog"><span></span></div><div class="zz-dj__status"><p class="zz-dj__count"></p><span class="zz-dj__combo" aria-live="polite"></span></div><div class="zz-dj__q"></div>' +
      '<form class="zz-dj__form" novalidate><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="答案"><button type="submit" class="zz-btn zz-btn--primary">送出</button></form>' +
      '<p class="zz-dj__tip" hidden>分數打成 3/4，帶分數打成 2又1/3，答案要約成最簡分數。</p>' +
      '<p class="zz-dj__fb" aria-live="polite"></p></div>';
    bindSound(view);
    var qEl = view.querySelector('.zz-dj__q'), inp = view.querySelector('input'), fb = view.querySelector('.zz-dj__fb'), form = view.querySelector('form'), btn = form.querySelector('button');
    var cnt = view.querySelector('.zz-dj__count'), prog = view.querySelector('.zz-dj__prog span'), tEl = view.querySelector('.zz-dj__time'), cEl = view.querySelector('.zz-dj__combo');
    function secs() { return (Date.now() - t0) / 1000; }
    timer = setInterval(function () { tEl.textContent = (o.kind === 'timed' ? secs().toFixed(1) : Math.round(secs())) + ' 秒' + (o.kind === 'timed' && wrongN ? '＋' + wrongN * 5 : ''); }, o.kind === 'timed' ? 100 : 500);
    view.querySelector('.zz-dj__quit').addEventListener('click', function () { clearInterval(timer); save(data); home(); });
    function showCombo(pop) {
      cEl.className = 'zz-dj__combo' + (combo >= 5 ? ' is-gold' : '') + (pop && combo >= 2 ? ' is-pop' : '');
      cEl.textContent = combo >= 2 ? '連對 ' + combo + (combo >= 5 ? '！' : '') : '';
    }
    var tip = view.querySelector('.zz-dj__tip');
    function render() {
      var isF = qs[k].ans.t !== 'num';
      tip.hidden = !isF; if (isF) inp.removeAttribute('inputmode'); else inp.setAttribute('inputmode', 'decimal');
      waiting = false; qEl.innerHTML = cleanHTML(qs[k].html) + (String(qs[k].html).indexOf('？') >= 0 ? '' : ' = '); inp.value = ''; fb.textContent = ''; fb.className = 'zz-dj__fb'; btn.textContent = '送出';
      cnt.textContent = '第 ' + (k + 1) + '／' + qs.length + ' 題　答對 ' + right + ' 題'; prog.style.width = (k / qs.length * 100) + '%';
      inp.focus();
    }
    function next() { k++; if (k >= qs.length) end(); else render(); }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (waiting) { next(); return; }
      var q = qs[k], r = grade(inp.value, q.ans);
      if (r.empty) { fb.textContent = '先寫下答案。'; return; }
      if (r.ok) {
        right++; combo++; if (combo > maxCombo) maxCombo = combo;
        var g = 10 + (combo >= 5 ? 5 : 0); xp += g;
        if (q.revenge) removeWrong(q);
        (combo === 5 || combo === 10 ? SND.gold : SND.right)();
        showCombo(true);
        fb.className = 'zz-dj__fb is-right'; fb.innerHTML = (o.kind === 'timed' ? '' : B.react(combo === 5 || combo === 10 ? 'combo' : 'right')) + '<span>' + (q.revenge ? '復仇成功！' : combo >= 5 ? '太強了！' : '答對了！') + '＋' + g + ' 經驗</span>';
        waiting = true; setTimeout(function () { if (waiting) next(); }, o.kind === 'timed' ? 380 : 650);
      } else {
        wrongN++; combo = 0; showCombo(false); SND.wrong();
        addWrong(q);
        fb.className = 'zz-dj__fb is-wrong'; fb.innerHTML = B.react(wrongN > 1 ? 'wrong2' : 'wrong') + (r.msg ? esc(r.msg) + ' ' : '') + '正確答案是 <b>' + esc(q.ans.t === 'num' ? q.ans.text : ansText(q.ans)) + '</b>' + (q.revenge ? '，這題先留著。' : '，收進復仇關了。');
        btn.textContent = '下一題'; waiting = true;
      }
    });
    function end() {
      clearInterval(timer);
      var res = { right: right, n: qs.length, wrong: wrongN, sec: secs(), maxCombo: maxCombo, xp: xp, got: [] };
      if (maxCombo > data.comboBest) data.comboBest = maxCombo;
      res.give = function (id) { if (!data.badges[id]) { data.badges[id] = today(); res.got.push(id); } };
      res.give('first');
      if (maxCombo >= 10) res.give('combo10');
      o.done(res);
      var lv = addXP(res.xp);
      save(data);
      result(o, res, lv);
    }
    render();
  }

  /* ===== 結果畫面 ===== */
  function result(o, r, lv) {
    var names = r.got.map(function (id) { return BADGES.filter(function (b) { return b.id === id; })[0].name; });
    var h = '<div class="zz-dj__result zz-dj__result--' + o.kind + '">' + r.head +
      '<p class="zz-dj__gain">＋' + r.xp + ' 經驗' + (r.maxCombo >= 3 ? '　最多連對 ' + r.maxCombo + ' 題' : '') + '</p>';
    if (lv.after > lv.before) {
      h += '<div class="zz-dj__lvup">' + petSVG(lv.after, data.pet.acc, 'is-pop') + '<p><b>' + esc(data.pet.name) + (lv.evolved ? '變成「' + STAGES[stageOf(lv.after)][1] + '」了！' : '升到 Lv ' + lv.after + ' 了！') + '</b>' +
        (ACCS.filter(function (a) { return a.lv > lv.before && a.lv <= lv.after; }).map(function (a) { return '<br>解鎖新動作：' + a.name; }).join('')) + '</p></div>';
    }
    h += (names.length ? '<p class="zz-dj__newb">得到新徽章：' + names.join('、') + '</p>' : '') + '<div class="zz-dj__acts">' + r.acts +
      '<button type="button" class="zz-btn zz-dj__home">回練功房</button></div></div>';
    view.innerHTML = h; scrollUp();
    view.querySelector('.zz-dj__home').addEventListener('click', function () { home(r.got); });
    if (r.bind) r.bind();
    if (r.fx || lv.evolved) { fireworks(); SND.win(); } else if (lv.after > lv.before || r.cheer) SND.win();
  }

  /* ===== 闖關（原本的玩法）===== */
  function practice(sid, lv) {
    var skill = skillOf(sid);
    run({ kind: 'practice', label: skill.name + '・第 ' + (lv + 1) + ' 關', qs: make(10, sid, lv), done: function (r) {
      var st = r.right >= 10 ? 3 : r.right >= 9 ? 2 : r.right >= 8 ? 1 : 0, sec = Math.round(r.sec);
      var arr = data.stars[sid] || [0, 0, 0, 0, 0], before = arr[lv] || 0; arr[lv] = Math.max(before, st); data.stars[sid] = arr;
      if (r.right === 10) r.give('perfect');
      if (r.right === 10 && sec <= 60) r.give('fast');
      if (arr.every(function (x) { return x > 0; })) r.give('skill-' + sid);
      if (SKILLS.every(function (s) { return data.badges['skill-' + s.id]; })) r.give('all');
      r.head = '<p class="zz-dj__big">' + (st ? '過關！' : '再練一次') + '</p><p class="zz-dj__stars">' + starStr(st) + '</p>' +
        '<p>答對 <strong>' + r.right + '</strong> / 10 題，用了 ' + sec + ' 秒。' + (st ? '' : '答對 8 題就能過關。') + (st > before && before ? '刷新了這關的星星！' : '') + '</p>';
      r.acts = '<button type="button" class="zz-btn zz-dj__again">再練一次</button>' + (st && lv < 4 ? '<button type="button" class="zz-btn zz-btn--primary zz-dj__next">下一關 ›</button>' : '');
      r.cheer = st > 0;
      r.bind = function () {
        view.querySelector('.zz-dj__again').addEventListener('click', function () { practice(sid, lv); });
        var nb = view.querySelector('.zz-dj__next'); if (nb) nb.addEventListener('click', function () { practice(sid, lv + 1); });
      };
    } });
  }

  /* ===== 每日任務：3 題，挑孩子目前最前面的關卡；復仇關有題目就放一題進來 ===== */
  function mission() {
    var already = missionDone(), qs = [];
    if (data.wrong.length) { var w = data.wrong[Math.floor(Math.random() * data.wrong.length)]; qs.push({ html: w.html, ans: w.ans, sid: w.sid, lv: w.lv, revenge: true }); }
    var ids = SKILLS.map(function (s) { return s.id; }).sort(function () { return Math.random() - 0.5; });
    /* 已經碰過的種類優先（有星星的），沒碰過的也會輪到 */
    ids.sort(function (a, b) { return (stars(b, 0) ? 1 : 0) - (stars(a, 0) ? 1 : 0); });
    var pool = ids.slice(0, 4).sort(function () { return Math.random() - 0.5; });
    for (var i = 0; qs.length < 3; i++) qs.push(gen(pool[i % pool.length], frontier(pool[i % pool.length])));
    run({ kind: 'mission', label: already ? '每日任務・加練' : '每日任務', qs: qs, done: function (r) {
      var t = today(), y = shiftDay(t, -1), s = data.streak, grew = false;
      if (!already) {
        s.n = s.last === y ? s.n + 1 : s.last === t ? s.n : 1; s.last = t; grew = true;
        if (s.n > s.best) s.best = s.n;
        data.mission = { date: t, done: true };
        r.xp += 20;
        if (s.n >= 3) r.give('streak3');
        if (s.n >= 7) r.give('streak7');
        track('dojo_mission_complete', { streak: s.n, correct: r.right });
      }
      r.head = grew ? '<div class="zz-dj__flame is-big"><span>🔥</span><b>' + s.n + '</b></div><p class="zz-dj__big">任務完成！</p><p>連續 <strong>' + s.n + '</strong> 天' + (s.n > 1 ? '，火越燒越旺了。' : '，明天再來就變 2 天。') + '完成任務多拿 20 經驗。</p>'
        : '<p class="zz-dj__big">加練完成！</p><p>今天的任務已經做過了，連續天數不變。</p>';
      r.head += '<p>3 題答對 <strong>' + r.right + '</strong> 題。' + (r.wrong ? '答錯的收進復仇關了。' : '') + '</p>';
      r.acts = '<button type="button" class="zz-btn zz-btn--primary zz-dj__more">再練 3 題</button>';
      r.cheer = grew;
      r.bind = function () { view.querySelector('.zz-dj__more').addEventListener('click', mission); };
    } });
  }

  /* ===== 計時賽 ===== */
  function fmt(s) { return s.toFixed(1) + ' 秒'; }
  function timedPick() {
    var h = '<div class="zz-dj__pick"><div class="zz-dj__top"><button type="button" class="zz-btn zz-btn--sm zz-dj__quit">‹ 回練功房</button><span class="zz-dj__lvname">計時賽：選一關</span></div>' +
      '<p class="zz-dj__count">已經解鎖的關卡都可以比。10 題做完才算，答錯一題加 5 秒。只跟自己比，打破紀錄就放煙火。</p><div class="zz-dj__grid">';
    SKILLS.forEach(function (s) {
      h += '<section class="zz-dj__skill"><div class="zz-dj__skhead"><span class="zz-dj__icon">' + s.icon + '</span><div><h3>' + s.name + '</h3></div></div><div class="zz-dj__lvs">';
      for (var j = 0; j < 5; j++) {
        var u = unlocked(s.id, j), b = data.best[s.id + '-' + j], hb = typeof b === 'number';
        h += '<button type="button" class="zz-dj__lv' + (u ? '' : ' is-locked') + (hb ? ' is-passed' : '') + '" data-s="' + s.id + '" data-l="' + j + '"' + (u ? '' : ' disabled') + ' title="' + LEVEL_TIPS[s.id][j] + '"><b>第 ' + (j + 1) + ' 關</b><span class="zz-dj__pb">' + (u ? (hb ? b.toFixed(1) + '″' : '沒紀錄') : '未解鎖') + '</span></button>';
      }
      h += '</div></section>';
    });
    view.innerHTML = h + '</div></div>'; scrollUp();
    view.querySelector('.zz-dj__quit').addEventListener('click', function () { home(); });
    view.querySelectorAll('.zz-dj__lv:not([disabled])').forEach(function (b) { b.addEventListener('click', function () { timed(b.getAttribute('data-s'), +b.getAttribute('data-l')); }); });
  }
  function timed(sid, lv) {
    var key = sid + '-' + lv;
    run({ kind: 'timed', label: '計時賽・' + skillOf(sid).name + ' 第 ' + (lv + 1) + ' 關', qs: make(10, sid, lv), done: function (r) {
      var score = Math.round((r.sec + r.wrong * 5) * 10) / 10, old = data.best[key], has = typeof old === 'number', pb = !has || score < old;
      if (pb) {
        data.best[key] = score;
        if (has) { r.give('record'); r.xp += 30; }
        track('dojo_personal_best', { skill: sid, level: lv + 1, seconds: score, first_time: !has });
      }
      if (r.right === 10 && r.sec <= 60) r.give('fast');
      r.head = '<p class="zz-dj__big">' + (pb && has ? '新紀錄！' : pb ? '第一個紀錄！' : '完成！') + '</p><p class="zz-dj__time-big">' + fmt(score) + '</p>' +
        '<p>答對 <strong>' + r.right + '</strong> / 10 題，' + (r.wrong ? '答錯 ' + r.wrong + ' 題加 ' + r.wrong * 5 + ' 秒。' : '全對沒有加秒！') +
        (pb && has ? '比上次快了 ' + (Math.round((old - score) * 10) / 10) + ' 秒，多拿 30 經驗。' : pb ? '下次試著打破它。' : '你的紀錄是 ' + fmt(old) + '，差 ' + (Math.round((score - old) * 10) / 10) + ' 秒。') + '</p>';
      r.acts = '<button type="button" class="zz-btn zz-btn--primary zz-dj__again">再比一次</button><button type="button" class="zz-btn zz-dj__other">換一關</button>';
      r.fx = pb && has; r.cheer = pb;
      r.bind = function () {
        view.querySelector('.zz-dj__again').addEventListener('click', function () { timed(sid, lv); });
        view.querySelector('.zz-dj__other').addEventListener('click', timedPick);
      };
    } });
  }

  /* ===== 復仇關：一次最多 10 題，從最早答錯的開始 ===== */
  function revenge() {
    var qs = data.wrong.slice(0, 10).map(function (w) { return { html: w.html, ans: w.ans, sid: w.sid, lv: w.lv, revenge: true }; });
    if (!qs.length) { home(); return; }
    run({ kind: 'revenge', label: '復仇關', qs: qs, done: function (r) {
      data.revengeWins += r.right;
      if (data.revengeWins >= 5) r.give('revenge');
      var left = data.wrong.length;
      r.head = '<p class="zz-dj__big">' + (r.right === r.n ? '全部消滅！' : '消滅了 ' + r.right + ' 題') + '</p><p>' + r.n + ' 題答對 <strong>' + r.right + '</strong> 題。' + (left ? '復仇關還剩 ' + left + ' 題。' : '復仇關清空了！') + '</p>';
      r.acts = left ? '<button type="button" class="zz-btn zz-btn--primary zz-dj__again">繼續復仇</button>' : '';
      r.cheer = r.right > 0;
      r.bind = function () { var a = view.querySelector('.zz-dj__again'); if (a) a.addEventListener('click', revenge); };
    } });
  }

  window.ZZDojo = { SKILLS: SKILLS, grade: grade, F: F, lvOf: lvOf, need: need, petSVG: petSVG, petHTML: B.petHTML, data: function () { return data; } };
  home();
  var hs = (location.hash || '').slice(1), tgt = hs && document.getElementById('dj-' + hs);
  if (tgt) { tgt.classList.add('is-flash'); setTimeout(function () { tgt.scrollIntoView({ block: 'center' }); }, 60); }
  else if (hs === 'mission') mission();
})();
