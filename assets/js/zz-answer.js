/* 作答框與每日打卡。答案資料在 data/answers.json，紀錄只存在這台裝置的瀏覽器（localStorage），不用登入。 */
(function () {
  if (window.ZZAns) return;
  var CJK = /[㐀-鿿]/g;
  function store(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; }
  }
  function norm(s) {
    s = String(s || '').replace(/²/g, '^2').replace(/³/g, '^3');
    if (s.normalize) s = s.normalize('NFKC');
    return s.toLowerCase()
      .replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/[×✕]/g, '*').replace(/÷/g, '/')
      .replace(/[−–—]/g, '-').replace(/[，、；;]/g, ',').replace(/[°˚]/g, '')
      .replace(/\s+/g, '');
  }
  /* 小小的算式計算：整數、小數、分數、sqrt、pi、括號、乘除加減，數字後面接 sqrt、pi、括號當成相乘 */
  function evalNum(s) {
    var i = 0;
    function peek() { return s[i]; }
    function expr() {
      var v = term();
      while (peek() === '+' || peek() === '-') { var o = s[i++]; var t = term(); v = o === '+' ? v + t : v - t; }
      return v;
    }
    function term() {
      var v = unary();
      for (;;) {
        var c = peek();
        if (c === '*' || c === '/') { i++; var t = unary(); v = c === '*' ? v * t : v / t; }
        else if (c !== undefined && /[0-9.(sp]/.test(c)) { v = v * unary(); }
        else return v;
      }
    }
    function unary() {
      if (peek() === '-') { i++; return -unary(); }
      if (peek() === '+') { i++; return unary(); }
      return power();
    }
    function power() {
      var v = atom();
      if (peek() === '^') { i++; v = Math.pow(v, unary()); }
      return v;
    }
    function atom() {
      var c = peek();
      if (c === '(') { i++; var v = expr(); if (peek() !== ')') throw 0; i++; return v; }
      if (s.substr(i, 4) === 'sqrt') { i += 4; return Math.sqrt(power()); }
      if (s.substr(i, 2) === 'pi') { i += 2; return Math.PI; }
      var m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i));
      if (!m) throw 0;
      i += m[0].length; return parseFloat(m[0]);
    }
    try { var v = expr(); if (i !== s.length || !isFinite(v)) return null; return v; } catch (e) { return null; }
  }
  function close(a, b) { return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b)); }
  function cleanAuto(s) {
    s = norm(s).replace(CJK, '');
    var k = s.lastIndexOf('=');
    if (k >= 0) s = s.slice(k + 1);
    return s.replace(/,+$/, '');
  }
  function cleanTime(s) {
    s = norm(s).replace(/上午|早上|下午|晚上|am|pm/g, '').replace(/[點点時时]/g, ':').replace(/分/g, '');
    s = s.replace(CJK, '').replace(/:$/, '');
    return s.split(':').map(function (x) { return String(parseInt(x, 10)); }).join(':');
  }
  function same(given, acc, type) {
    if (type === 'time') return cleanTime(given) === cleanTime(acc);
    if (type === 'text') return cleanText(given) === cleanText(acc);
    var g = cleanAuto(given), a = cleanAuto(acc);
    if (!g) return false;
    if (g === a) return true;
    if (a.indexOf(':') >= 0) {
      var gp = g.split(':'), ap = a.split(':');
      if (gp.length !== 2 || ap.length !== 2) return false;
      var g0 = evalNum(gp[0]), g1 = evalNum(gp[1]), a0 = evalNum(ap[0]), a1 = evalNum(ap[1]);
      return g0 !== null && g1 !== null && a0 !== null && a1 !== null && g1 !== 0 && close(g0 / g1, a0 / a1);
    }
    var gv = evalNum(g), av = evalNum(a);
    return gv !== null && av !== null && close(gv, av);
  }
  function cleanText(s) {
    s = norm(s).replace(CJK, '');
    var k = s.lastIndexOf('=');
    if (k >= 0) s = s.slice(k + 1);
    return s.replace(/\*/g, '');
  }
  function check(spec, values) {
    var parts = spec.parts || [];
    if (spec.whole && values.length > 1 && values[0] && !values.slice(1).some(Boolean)) {
      var w = norm(values[0]).replace(CJK, function (c) { return c === '或' ? c : ''; });
      if (spec.whole.some(function (x) { return norm(x) === w; })) return true;
    }
    if (values.length !== parts.length) return false;
    function ok(v, p) { return (p.acc || []).some(function (a) { return same(v, a, p.type); }); }
    if (!spec.unordered) return parts.every(function (p, k) { return ok(values[k], p); });
    var used = [];
    return values.every(function (v) {
      for (var k = 0; k < parts.length; k++) if (!used[k] && ok(v, parts[k])) { used[k] = true; return true; }
      return false;
    });
  }
  function today() {
    var d = new Date(Date.now() + 8 * 3600000);
    return d.toISOString().slice(0, 10);
  }
  function dayBefore(iso) {
    var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  }
  function solved() { return store('zz-solved') || {}; }
  function markSolved(key) { var s = solved(); s[key] = today(); store('zz-solved', s); }
  var WRONG = ['再想想，差一點點。', '還不對，可以先看一種解法再回來。', '別急，先檢查一下計算。'];
  function wire(box, onRight) {
    if (box.dataset.ready) return;
    box.dataset.ready = '1';
    var spec; try { spec = JSON.parse(box.getAttribute('data-ans')); } catch (e) { return; }
    var key = box.getAttribute('data-key');
    var form = box.querySelector('form');
    var inputs = box.querySelectorAll('input');
    var msg = box.querySelector('.zz-ans__msg');
    var tries = 0;
    if (solved()[key]) box.classList.add('is-solved');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var vals = Array.prototype.map.call(inputs, function (el) { return el.value.trim(); });
      if (!vals.some(Boolean)) { msg.textContent = '先寫下你的答案。'; msg.className = 'zz-ans__msg'; return; }
      if (check(spec, vals)) {
        markSolved(key);
        box.classList.add('is-solved');
        msg.className = 'zz-ans__msg is-right';
        msg.textContent = tries === 0 ? '答對了！一次就中。看看別的解法有沒有更快的？' : '答對了！看看別的解法，下次會更快。';
        if (onRight) onRight(key);
      } else {
        msg.className = 'zz-ans__msg is-wrong';
        msg.textContent = WRONG[tries % WRONG.length];
        tries++;
      }
    });
  }
  function streak() {
    var s = store('zz-streak') || { last: '', count: 0, best: 0 };
    var t = today();
    if (s.last !== t && s.last !== dayBefore(t)) s.count = 0;
    return s;
  }
  function addStreak() {
    var s = store('zz-streak') || { last: '', count: 0, best: 0 };
    var t = today();
    if (s.last === t) return s;
    s.count = s.last === dayBefore(t) ? s.count + 1 : 1;
    s.last = t;
    s.best = Math.max(s.best || 0, s.count);
    store('zz-streak', s);
    return s;
  }
  window.ZZAns = { wire: wire, check: check, streak: streak, addStreak: addStreak, today: today };
  document.querySelectorAll('.zz-ans[data-ans]:not([data-daily])').forEach(function (b) { wire(b); });
})();
