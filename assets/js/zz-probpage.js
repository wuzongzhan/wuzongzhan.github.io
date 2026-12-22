/* 題目頁：「自己先做」、提示階梯、進度地圖、下一題、錯題訂正。紀錄只存在這台裝置的瀏覽器（localStorage），不用登入。
   用到的紀錄：zz-solved（做對，zz-answer.js 寫）、zz-wrong（錯題本，zz-answer.js 寫）、
   zz-hint（{題目: 用到第幾個提示}）、zz-peek（{題目: 日期}，沒答對就打開解法）。 */
(function () {
  function store(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; }
  }
  function today() { return window.ZZAns ? window.ZZAns.today() : new Date().toISOString().slice(0, 10); }
  function get(k) { return store(k) || {}; }

  var map = document.querySelector('[data-zz-pmap]');
  var gate = document.querySelector('[data-zz-gate]');
  var sols = document.querySelector('[data-zz-sols]');
  var cur = (map && map.getAttribute('data-cur')) || (gate && gate.getAttribute('data-key')) || '';

  /* ---------- 進度地圖 ---------- */
  function state(k, sv, wr, pk) {
    if (wr[k]) return 'fix';
    if (sv[k]) return 'solved';
    if (pk[k]) return 'peek';
    return '';
  }
  function paintMap() {
    if (!map) return;
    var sv = get('zz-solved'), wr = get('zz-wrong'), pk = get('zz-peek');
    var dots = map.querySelectorAll('.zz-pmap__dots a'), n = 0;
    dots.forEach(function (a) {
      var k = a.getAttribute('data-key'), s = state(k, sv, wr, pk);
      a.classList.remove('is-solved', 'is-fix', 'is-peek');
      if (s) a.classList.add('is-' + s);
      if (sv[k]) n++;
      var t = a.getAttribute('title') || '';
      a.setAttribute('aria-label', '第 ' + a.textContent + ' 題' + (s === 'solved' ? '，做對了' : s === 'fix' ? '，錯題訂正中' : s === 'peek' ? '，看過解法' : '') + '：' + t);
    });
    var c = map.querySelector('[data-zz-pcount]');
    if (c) c.textContent = '做對 ' + n + ' / ' + dots.length + ' 題';
    paintNext();
    paintWrong(wr);
  }
  /* 下一題：單元裡目前這題之後、還沒做對的第一題（到底再從頭找）；整個單元都做對了，就到下一個單元 */
  function nextTarget() {
    if (!map) return null;
    var sv = get('zz-solved');
    var dots = Array.prototype.slice.call(map.querySelectorAll('.zz-pmap__dots a'));
    var at = -1;
    dots.forEach(function (a, i) { if (a.getAttribute('data-key') === cur) at = i; });
    for (var j = 1; j < dots.length; j++) {
      var a = dots[(at + j + dots.length) % dots.length];
      var k = a.getAttribute('data-key');
      if (k !== cur && !sv[k]) return { href: a.getAttribute('href'), sub: '' };
    }
    var out = map.getAttribute('data-out');
    if (out) return { href: out, sub: '・' + (map.getAttribute('data-out-unit') || '下一個單元') };
    if (dots.length > 1) return { href: dots[(at + 1) % dots.length].getAttribute('href'), sub: '' };
    return null;
  }
  function paintNext() {
    var a = map && map.querySelector('[data-zz-next]');
    var t = nextTarget();
    if (!a || !t) return;
    a.setAttribute('href', t.href);
    var sub = a.querySelector('[data-zz-next-sub]');
    if (sub) sub.textContent = t.sub;
  }
  /* 錯題訂正：所有單元的錯題都列出來，這題排第一個不列 */
  function paintWrong(wr) {
    var box = map && map.querySelector('[data-zz-wrong]');
    if (!box) return;
    var base = map.getAttribute('data-base') || '/problems/';
    var keys = Object.keys(wr).filter(function (k) { return k !== cur; })
      .sort(function (a, b) { return (wr[b].date || '').localeCompare(wr[a].date || ''); });
    var mine = wr[cur];
    var total = keys.length + (mine ? 1 : 0);
    box.hidden = total === 0;
    box.querySelector('[data-zz-wrong-n]').textContent = total;
    var ul = box.querySelector('[data-zz-wrong-list]');
    ul.textContent = '';
    if (mine) {
      var li0 = document.createElement('li');
      li0.textContent = '這一題：再到不同天、第一次就答對 ' + Math.max(1, 3 - (mine.ok || 0)) + ' 次就能移出。';
      ul.appendChild(li0);
    }
    keys.slice(0, 30).forEach(function (k) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = base + k + '/';
      a.textContent = (wr[k].title || k).replace(/^[^：]*：/, '') || k;
      li.appendChild(a);
      var small = document.createElement('small');
      small.textContent = '錯 ' + (wr[k].n || 1) + ' 次' + (wr[k].ok ? '・已訂正 ' + wr[k].ok + '/3' : '');
      li.appendChild(small);
      ul.appendChild(li);
    });
    if (keys.length > 30) {
      var more = document.createElement('li'), m = document.createElement('a');
      m.href = base; m.textContent = '還有 ' + (keys.length - 30) + ' 題，到題庫看完整錯題本';
      more.appendChild(m); ul.appendChild(more);
    }
  }

  /* ---------- 自己先做、提示階梯 ---------- */
  var rungs = gate ? parseInt(gate.getAttribute('data-rungs') || '1', 10) : 0;
  var hintBtn = gate && gate.querySelector('[data-zz-hint]');
  var peekBtn = gate && gate.querySelector('[data-zz-peek]');
  var note = gate && gate.querySelector('[data-zz-gate-note]');
  function used() { return get('zz-hint')[cur] || 0; }
  function showRungs(n) {
    if (!gate) return;
    gate.querySelectorAll('.zz-hint').forEach(function (h) {
      h.hidden = parseInt(h.getAttribute('data-rung'), 10) > n;
    });
    if (!hintBtn) return;
    if (n < rungs) hintBtn.textContent = (n ? '還是卡住，再給一個提示 ' : '卡住了，給我提示 ') + (n + 1) + '/' + rungs;
    else hintBtn.textContent = '提示用完了，看完整解法';
  }
  function open(why) {
    if (!sols || sols.classList.contains('is-open')) return;
    sols.classList.add('is-open');
    gate.classList.add('is-open');
    if (why === 'solved') {
      note.textContent = '答對了，解法打開了。看看別的想法，下次會更快。';
    } else {
      note.textContent = '解法打開了。看懂之後，蓋起來自己再寫一次答案，對了才算做對。';
      var first = sols.querySelector('details');
      if (first && why === 'click') first.open = true;
    }
    note.hidden = false;
    if (why !== 'restore') showNextRow();
  }
  function peek() {
    var pk = get('zz-peek');
    if (!get('zz-solved')[cur] && !pk[cur]) { pk[cur] = today(); store('zz-peek', pk); }
    open('click');
    paintMap();
  }
  if (gate && sols) {
    var sv0 = get('zz-solved');
    showRungs(used());
    if (sv0[cur]) open('restore'), note.textContent = '這題你做對過，解法開著。想練習可以再答一次。';
    else if (get('zz-peek')[cur]) open('restore'), note.textContent = '上次看過解法了。試著不看解法，自己再答一次。';
    hintBtn.addEventListener('click', function () {
      var n = used();
      if (n >= rungs) { peek(); return; }
      n++;
      var h = get('zz-hint'); h[cur] = n; store('zz-hint', h);
      showRungs(n);
      var shown = gate.querySelector('.zz-hint[data-rung="' + n + '"]');
      if (shown) shown.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    peekBtn.addEventListener('click', peek);
    document.addEventListener('zz:solved', function (ev) {
      if (ev.detail !== cur) return;
      var pk = get('zz-peek'); if (pk[cur]) { delete pk[cur]; store('zz-peek', pk); }
      open('solved');
      note.textContent = '答對了，解法打開了。看看別的想法，下次會更快。';
      if (hintBtn) hintBtn.hidden = true;
      if (peekBtn) peekBtn.hidden = true;
      paintMap();
    });
    document.addEventListener('zz:miss', function (ev) {
      if (ev.detail !== cur || sols.classList.contains('is-open')) return;
      hintBtn.classList.add('zz-btn--primary');
      paintMap();
    });
  }

  /* ---------- 做完之後的「下一題」 ---------- */
  var CHEER = ['很好，這題拿下了。', '漂亮，觀念有通。', '穩穩的，繼續保持。', '這題的陷阱你躲過了。'];
  function showNextRow(box) {
    box = box || document.querySelector('.zz-prob .zz-ans');
    var t = nextTarget();
    if (!box || !t || document.querySelector('.zz-next')) return;
    var sv = get('zz-solved');
    var todayN = Object.keys(sv).filter(function (k) { return sv[k] === today(); }).length;
    var solvedNow = !!sv[cur];
    var div = document.createElement('div'); div.className = 'zz-next';
    var p = document.createElement('p');
    p.textContent = solvedNow ? CHEER[todayN % CHEER.length] + '今天已經完成 ' + todayN + ' 題。' : '看懂了就換下一題，這題之後再回來訂正。';
    div.appendChild(p);
    var row = document.createElement('div'); row.className = 'zz-next__row';
    var a = document.createElement('a');
    a.href = t.href; a.className = 'zz-btn zz-btn--primary'; a.textContent = '下一題' + t.sub;
    row.appendChild(a);
    /* 同單元高一階的題目（原本「下一題這樣選」的清單裡找），答對才給 */
    var more = document.querySelector('.zz-probpage__more');
    if (solvedNow && more) {
      var order = ['基礎', '標準', '挑戰'];
      var sameH = more.querySelector('[data-same="1"]');
      var lv = sameH ? order.indexOf(sameH.getAttribute('data-route')) : 1;
      var list = lv >= 0 && lv < 2 ? more.querySelector('[data-route-list="' + order[lv + 1] + '"]') : null;
      var up = null;
      if (list) list.querySelectorAll('a').forEach(function (l) { var k = (l.getAttribute('href') || '').split('/').filter(Boolean).pop(); if (!up && !sv[k]) up = l; });
      if (up) { var u = document.createElement('a'); u.href = up.getAttribute('href'); u.className = 'zz-btn'; u.textContent = '挑戰升一階'; row.appendChild(u); }
    }
    var m = document.createElement('a');
    m.href = '#zz-pmap'; m.className = 'zz-btn'; m.textContent = '看進度地圖';
    m.addEventListener('click', function (ev) { ev.preventDefault(); if (map) map.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    row.appendChild(m);
    div.appendChild(row);
    var msg = box.querySelector('.zz-ans__msg');
    (msg || box).after(div);
  }
  window.ZZProb = { showNext: function (box) { var old = document.querySelector('.zz-next'); if (old) old.remove(); paintMap(); showNextRow(box); } };

  paintMap();
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) paintMap(); });
})();
