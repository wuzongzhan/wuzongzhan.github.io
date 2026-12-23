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
  function markSolved(key, clean) { var s = solved(); s[key] = today(); store('zz-solved', s); var w = store('zz-wrong') || {}; if (w[key] && clean && w[key].lastOk !== today()) { w[key].ok = (w[key].ok || 0) + 1; w[key].lastOk = today(); if (w[key].ok >= 3) delete w[key]; store('zz-wrong', w); } }
  function markWrong(key) { var w = store('zz-wrong') || {}; var e = w[key] || { n: 0 }; e.n++; e.ok = 0; e.date = today(); e.title = document.title.split('｜')[0]; w[key] = e; store('zz-wrong', w); }
  /* 送一筆作答紀錄到 Google Analytics（有裝、訪客沒拒絕才會送）：每日一題是 daily_answer，題庫是 practice_answer。
     「題目答對」就是這兩個事件 result=correct 的那筆，不另外重複發 problem_solved。 */
  function track(box, key, right, tries) {
    var c = null; try { c = localStorage.getItem('zz-consent'); } catch (e) {}
    if (c === 'denied' || typeof window.gtag !== 'function') return;
    var g = (key.split('-')[0] || '').replace(/^(g\d)[a-z]$/, '$1');
    try {
      window.gtag('event', box.hasAttribute('data-daily') ? 'daily_answer' : 'practice_answer', {
        grade: g, problem_key: key, result: right ? 'correct' : 'incorrect', attempt: tries + 1
      });
    } catch (e) {}
  }
  var WRONG = ['再想想，差一點點。', '還不對，可以先看一種解法再回來。', '別急，先檢查一下計算。'];

  var CHEER = ['很好，這題拿下了。', '漂亮，觀念有通。', '穩穩的，繼續保持。', '這題的陷阱你躲過了。'];
  function showNext(box, key) {
    if (window.ZZProb && !box.hasAttribute('data-daily')) return window.ZZProb.showNext(box, key);
    var more = document.querySelector('.zz-probpage__more');
    if (!more || box.querySelector('.zz-next')) return;
    var sv = solved();
    var todayN = Object.keys(sv).filter(function (k) { return sv[k] === today(); }).length;
    var order = ['基礎', '標準', '挑戰'];
    var sameH = more.querySelector('[data-same="1"]');
    var cur = sameH ? order.indexOf(sameH.getAttribute('data-route')) : 1;
    function firstLink(levelIdx) {
      if (levelIdx < 0 || levelIdx > 2) return null;
      var list = more.querySelector('[data-route-list="' + order[levelIdx] + '"]');
      if (!list) return null;
      var links = list.querySelectorAll('a');
      for (var i = 0; i < links.length; i++) {
        var k = (links[i].getAttribute('href') || '').split('/').filter(Boolean).pop();
        if (!sv[k]) return links[i];
      }
      return links[0] || null;
    }
    var next = firstLink(cur), up = firstLink(cur + 1);
    var div = document.createElement('div');
    div.className = 'zz-next';
    var p = document.createElement('p');
    p.textContent = CHEER[todayN % CHEER.length] + '今天已經完成 ' + todayN + ' 題，要不要再來一題？';
    div.appendChild(p);
    var row = document.createElement('div'); row.className = 'zz-next__row';
    function btn(link, label, primary) {
      if (!link) return;
      var a = document.createElement('a');
      a.href = link.getAttribute('href'); a.textContent = label;
      a.className = 'zz-btn' + (primary ? ' zz-btn--primary' : '');
      row.appendChild(a);
    }
    btn(next, '下一題，同程度', true);
    btn(up, '挑戰升一階', false);
    var back = document.createElement('a');
    back.href = '/problems/'; back.textContent = '回題庫挑題'; back.className = 'zz-btn';
    row.appendChild(back);
    div.appendChild(row);
    box.querySelector('.zz-ans__msg').after(div);
  }
  function done(box, key, tries, onRight) {
    track(box, key, true, tries);
    markSolved(key, tries === 0);
    box.classList.add('is-solved');
    var msg = box.querySelector('.zz-ans__msg');
    msg.className = 'zz-ans__msg is-right';
    msg.textContent = tries === 0 ? '答對了！一次就中。看看別的解法有沒有更快的？' : '答對了！看看別的解法，下次會更快。';
    showNext(box, key);
    box.dispatchEvent(new CustomEvent('zz:solved', { bubbles: true, detail: key }));
    if (onRight) onRight(key);
  }
  function miss(box, tries, sig) {
    if (sig && box.dataset.lastMiss === sig) { var m0 = box.querySelector('.zz-ans__msg'); m0.className = 'zz-ans__msg is-wrong'; m0.textContent = '這個選項剛剛試過了，換個想法。'; return; }
    if (sig) box.dataset.lastMiss = sig;
    track(box, box.getAttribute('data-key') || '', false, tries);
    if (box.getAttribute('data-key') && !box.classList.contains('is-solved')) markWrong(box.getAttribute('data-key'));
    box.dispatchEvent(new CustomEvent('zz:miss', { bubbles: true, detail: box.getAttribute('data-key') || '' }));
    var msg = box.querySelector('.zz-ans__msg');
    msg.className = 'zz-ans__msg is-wrong';
    msg.textContent = WRONG[tries % WRONG.length] + (box.querySelector('input') ? ' 填充題也檢查一下格式：分數寫 3/4、根號 sqrt(2)、不用加單位。' : '');
  }
  function wire(box, onRight) {
    if (box.dataset.ready) return;
    box.dataset.ready = '1';
    var spec; try { spec = JSON.parse(box.getAttribute('data-ans')); } catch (e) { return; }
    var key = box.getAttribute('data-key');
    var tries = 0;
    box.querySelectorAll('.zz-choices').forEach(function (wrap) {
      var btns = Array.prototype.slice.call(wrap.querySelectorAll('.zz-choice'));
      var orig = btns.slice();
      for (var i = btns.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = btns[i]; btns[i] = btns[j]; btns[j] = tmp; }
      var map = {};
      btns.forEach(function (b, i) { var lab = b.querySelector('b'); if (lab) lab.textContent = '(' + 'ABCDE'[i] + ')'; wrap.appendChild(b); map['ABCDE'[orig.indexOf(b)]] = 'ABCDE'[i]; });
      // 詳解字母同步洗牌後的新字母
      var scope = box.closest('article') || box.parentElement;
      if (scope) scope.querySelectorAll('.zz-sol__body').forEach(function (sol) {
        var walker = document.createTreeWalker(sol, NodeFilter.SHOW_TEXT);
        var nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(function (n) {
          n.nodeValue = n.nodeValue.replace(/\(([A-E])\)/g, function (m, c) { return '(' + (map[c] || c) + ')'; })
            .replace(/選\s*([A-E])(?![A-Za-z])/g, function (m, c) { return '選 ' + (map[c] || c); });
        });
      });
    });
    if (solved()[key]) box.classList.add('is-solved');
    if (spec.multi) {
      var btns = box.querySelectorAll('.zz-choice');
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          if (box.classList.contains('is-solved') && b.classList.contains('is-right')) return;
          var on = b.getAttribute('aria-pressed') !== 'true';
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          b.classList.toggle('is-picked', on);
          btns.forEach(function (o) { o.classList.remove('is-wrong', 'is-right'); });
        });
      });
      box.querySelector('.zz-ans__go').addEventListener('click', function () {
        var picked = '';
        btns.forEach(function (b) { if (b.getAttribute('aria-pressed') === 'true') picked += b.getAttribute('data-c'); });
        var msg = box.querySelector('.zz-ans__msg');
        if (!picked) { msg.className = 'zz-ans__msg'; msg.textContent = '先選出你認為正確的選項。'; return; }
        if (picked === spec.choice) {
          btns.forEach(function (b) { if (b.getAttribute('aria-pressed') === 'true') b.classList.add('is-right'); });
          done(box, key, tries, onRight);
        } else {
          miss(box, tries, picked); tries++;
          if (tries >= 2) msg.textContent += '（提示：正確的選項共有 ' + spec.choice.length + ' 個）';
        }
      });
      return;
    }
    if (spec.choice) {
      box.querySelectorAll('.zz-choice').forEach(function (b) {
        b.addEventListener('click', function () {
          if (box.classList.contains('is-solved')) return;
          if (b.getAttribute('data-c') === spec.choice) {
            box.querySelectorAll('.zz-choice').forEach(function (o) { o.classList.remove('is-wrong'); });
            b.classList.add('is-right');
            done(box, key, tries, onRight);
          } else {
            b.classList.add('is-wrong');
            miss(box, tries, b.getAttribute('data-c')); tries++;
          }
        });
      });
      return;
    }
    var form = box.querySelector('form');
    var inputs = box.querySelectorAll('input');
    var msg = box.querySelector('.zz-ans__msg');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var vals = Array.prototype.map.call(inputs, function (el) { return el.value.trim(); });
      if (!vals.some(Boolean)) { msg.textContent = '先寫下你的答案。'; msg.className = 'zz-ans__msg'; return; }
      if (check(spec, vals)) done(box, key, tries, onRight);
      else { miss(box, tries, vals.join('|')); tries++; }
    });
  }
  /* 題庫：一次一份題組、一題一題翻 */
  function initYiti(root) {
    if (root.classList.contains('is-js')) return;
    var sets = Array.prototype.slice.call(root.querySelectorAll('.zz-set'));
    if (!sets.length) return;
    var tabs = Array.prototype.slice.call(root.querySelectorAll('.zz-setnav a'));
    root.classList.add('is-js');
    var sv = solved();
    sets.forEach(function (set, si) {
      var probs = Array.prototype.slice.call(set.querySelectorAll('.zz-prob'));
      var bar = document.createElement('div');
      bar.className = 'zz-step';
      var count = document.createElement('span'); count.className = 'zz-step__count';
      var dots = document.createElement('span'); dots.className = 'zz-step__dots';
      probs.forEach(function (pr, k) {
        var d = document.createElement('button');
        d.type = 'button'; d.className = 'zz-step__dot' + (sv[pr.getAttribute('data-key')] ? ' is-solved' : '');
        d.setAttribute('aria-label', '第 ' + (k + 1) + ' 題');
        d.addEventListener('click', function () { show(si, k, true); });
        dots.appendChild(d);
      });
      bar.appendChild(count); bar.appendChild(dots);
      if (probs[0]) probs[0].parentNode.insertBefore(bar, probs[0]);
      var foot = document.createElement('div');
      foot.className = 'zz-step__foot';
      var prev = document.createElement('button'); prev.type = 'button'; prev.className = 'zz-btn zz-btn--sm zz-step__prev'; prev.textContent = '‹ 上一題';
      var next = document.createElement('button'); next.type = 'button'; next.className = 'zz-btn zz-btn--sm zz-btn--primary zz-step__next';
      prev.addEventListener('click', function () { show(si, set._cur - 1, true); });
      next.addEventListener('click', function () {
        if (set._cur < probs.length - 1) show(si, set._cur + 1, true);
        else if (si < sets.length - 1) show(si + 1, 0, true);
      });
      foot.appendChild(prev); foot.appendChild(next);
      set.appendChild(foot);
      set._probs = probs; set._count = count; set._dots = dots; set._prev = prev; set._next = next; set._cur = 0;
    });
    function show(si, k, scroll) {
      var set = sets[si];
      sets.forEach(function (s, j) { s.classList.toggle('is-active', j === si); });
      tabs.forEach(function (t) { t.classList.toggle('is-active', t.getAttribute('href') === '#' + set.id); });
      var probs = set._probs;
      k = Math.max(0, Math.min(k, probs.length - 1));
      set._cur = k;
      probs.forEach(function (pr, j) { pr.classList.toggle('is-active', j === k); });
      Array.prototype.forEach.call(set._dots.children, function (d, j) { d.classList.toggle('is-active', j === k); });
      set._count.textContent = '第 ' + (k + 1) + '／' + probs.length + ' 題';
      set._prev.disabled = k === 0;
      var last = k === probs.length - 1;
      set._next.hidden = last && si === sets.length - 1;
      set._next.textContent = last ? '下一份 ›' : '下一題 ›';
      if (scroll && probs[k]) {
        history.replaceState(null, '', '#' + probs[k].id);
        var top = set.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.6) set.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function (ev) {
        ev.preventDefault();
        var id = t.getAttribute('href').slice(1);
        sets.forEach(function (s, j) { if (s.id === id) show(j, s._cur, true); });
      });
    });
    root.addEventListener('zz:solved', function (ev) {
      sets.forEach(function (s) { s._probs.forEach(function (pr, j) { if (pr.getAttribute('data-key') === ev.detail) s._dots.children[j].classList.add('is-solved'); }); });
    });
    function fromHash() {
      var h = decodeURIComponent(location.hash.slice(1));
      for (var j = 0; j < sets.length; j++) {
        if (sets[j].id === h) { show(j, 0, false); return true; }
        for (var k = 0; k < sets[j]._probs.length; k++) if (sets[j]._probs[k].id === h) { show(j, k, false); return true; }
      }
      return false;
    }
    if (!fromHash()) show(0, 0, false);
    else setTimeout(function () { var a = root.querySelector('.zz-set.is-active'); if (a) a.scrollIntoView({ block: 'start' }); }, 50);
    window.addEventListener('hashchange', fromHash);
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
  window.ZZAns = { wire: wire, check: check, streak: streak, addStreak: addStreak, today: today, solved: solved };
  function boot() {
    document.querySelectorAll('.zz-ans[data-ans]:not([data-daily])').forEach(function (b) { wire(b); });
    document.querySelectorAll('.zz-yiti').forEach(initYiti);
    document.querySelectorAll('.zz-share').forEach(initShare);
  }
  /* 題目頁「分享這題」：手機叫出系統分享；不支援時複製網址 */
  function initShare(box) {
    var btn = box.querySelector('.zz-share__btn'), msg = box.querySelector('.zz-share__msg');
    var url = box.getAttribute('data-url') || location.href, title = box.getAttribute('data-title') || document.title;
    function ga(method) { try { if (window.gtag) window.gtag('event', 'share', { method: method, content_type: 'problem', item_id: location.pathname }); } catch (e) {} }
    var line = box.querySelector('.zz-share__line');
    if (line) line.addEventListener('click', function () { ga('line'); });
    if (!btn) return;
    btn.addEventListener('click', function () {
      var text = '這題你會嗎？' + title;
      if (navigator.share) {
        navigator.share({ title: title, text: text, url: url }).then(function () { ga('system'); }).catch(function () {});
        return;
      }
      var done = function () { msg.textContent = '網址複製好了，貼給同學就可以。'; ga('copy'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + ' ' + url).then(done, function () { msg.textContent = url; });
      else msg.textContent = url;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
