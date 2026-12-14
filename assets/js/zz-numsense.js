/* 3 分鐘數感檢測：選年級 → 6 題 → 馬上出報告。
   題目在 data/numsense.json。答案不存、不送；完成時只送一筆不含個資的統計事件
   （年級／建議路線／答對數，訪客拒絕統計就不送）。分享由使用者自己按按鈕。 */
(function () {
  var root = document.getElementById('zz-ns');
  var src = document.getElementById('zz-ns-data');
  if (!root || !src) return;
  var D = JSON.parse(src.textContent);
  var LEVEL = [
    { name: '基礎穩固', l: '基礎', text: '先把觀念和基本題做熟，再往上走。從基礎題開始，每天幾題就好。' },
    { name: '段考程度', l: '標準', text: '基本觀念有了，接下來練段考常見的標準題，把卡住的地方補起來。' },
    { name: '挑戰', l: '挑戰', text: '想法很靈活，可以直接挑戰比較難的題目，多看一題多解。' }
  ];
  var st = { g: null, i: 0, picks: [] };

  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bankUrl(g, extra) { return '/problems/?g=' + g + extra; }
  /* 統計事件：沒裝 GA 或訪客拒絕（zz-consent=denied）就安全略過 */
  function track(name, params) {
    var c = null; try { c = localStorage.getItem('zz-consent'); } catch (e) {}
    if (c === 'denied' || typeof window.gtag !== 'function') return;
    try { window.gtag('event', name, params || {}); } catch (e) {}
  }
  /* 分享按鈕：優先系統分享面板，不支援就複製「文案＋連結」到剪貼簿 */
  function shareBtn(title, text) {
    var b = el('button', 'zz-btn zz-btn--ghost', '分享'); b.type = 'button';
    b.addEventListener('click', function () {
      track('share_click', { context: 'numsense' });
      var url = location.href;
      function copied(ok) {
        b.textContent = ok ? '連結已複製' : '複製失敗，請複製網址列連結';
        setTimeout(function () { b.textContent = '分享'; }, 2500);
      }
      function copy() {
        var s = text + ' ' + url;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(s).then(function () { copied(true); }, function () { legacy(); });
        } else legacy();
        function legacy() {
          var ta = document.createElement('textarea');
          ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(ta); copied(ok);
        }
      }
      if (navigator.share) {
        navigator.share({ title: title, text: text, url: url }).catch(function (e) {
          if (!e || e.name !== 'AbortError') copy(); /* 使用者取消就不打擾 */
        });
      } else copy();
    });
    return b;
  }
  function show(node) { root.innerHTML = ''; root.appendChild(node); var top = root.getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > top) window.scrollTo(0, top); }

  function start() {
    var box = el('div', 'zz-ns__card');
    box.appendChild(el('p', 'zz-ns__kicker', '6 題・大約 3 分鐘'));
    box.appendChild(el('h2', 'zz-ns__h', '現在讀哪個學段？'));
    box.appendChild(el('p', 'zz-ns__lead', '不用計算紙，憑想法選答案。看的是怎麼想，不是算多快。'));
    var row = el('div', 'zz-ns__grades');
    [['國小', ['g5', 'g6']], ['國中', ['g7', 'g8', 'g9']], ['高中', ['g10', 'g11', 'g12']]].forEach(function (s) {
      var b = el('button', 'zz-btn zz-btn--primary zz-ns__g', s[0]); b.type = 'button';
      b.addEventListener('click', function () { pickGrade(s[0], s[1]); });
      row.appendChild(b);
    });
    box.appendChild(row);
    box.appendChild(el('p', 'zz-ns__fine', '做完馬上出報告。答案只留在這個畫面，不會存起來；除非你自己按分享，不會送出去。'));
    show(box);
  }
  function pickGrade(seg, gs) {
    var box = el('div', 'zz-ns__card');
    box.appendChild(el('p', 'zz-ns__kicker', esc(seg)));
    box.appendChild(el('h2', 'zz-ns__h', '幾年級？'));
    var row = el('div', 'zz-ns__grades');
    gs.forEach(function (g) {
      var b = el('button', 'zz-btn zz-btn--primary zz-ns__g', esc(D.grades[g].label)); b.type = 'button';
      b.addEventListener('click', function () { pickSem(g); });
      row.appendChild(b);
    });
    box.appendChild(row); show(box);
  }
  function pickSem(g) {
    var box = el('div', 'zz-ns__card');
    box.appendChild(el('p', 'zz-ns__kicker', esc(D.grades[g].label)));
    box.appendChild(el('h2', 'zz-ns__h', '上學期還是下學期？'));
    var row = el('div', 'zz-ns__grades');
    [['上學期', 1], ['下學期', 2]].forEach(function (s) {
      var b = el('button', 'zz-btn zz-btn--primary zz-ns__g', s[0]); b.type = 'button';
      b.addEventListener('click', function () { pickExam(g, s[1], s[0]); });
      row.appendChild(b);
    });
    box.appendChild(row); show(box);
  }
  function pickExam(g, sem, semLabel) {
    var box = el('div', 'zz-ns__card');
    box.appendChild(el('p', 'zz-ns__kicker', esc(D.grades[g].label) + '・' + semLabel));
    box.appendChild(el('h2', 'zz-ns__h', '進度到哪一次段考？'));
    box.appendChild(el('p', 'zz-ns__lead', '只出已經教過的範圍，沒學過的不會拿來考。'));
    var row = el('div', 'zz-ns__grades');
    [['第一次段考', 1], ['第二次段考', 2], ['第三次段考', 3]].forEach(function (o) {
      var b = el('button', 'zz-btn zz-btn--primary zz-ns__g', o[0]); b.type = 'button';
      b.addEventListener('click', function () {
        var pool = D.grades[g].qs.filter(function (q) { return q.sem < sem || (q.sem === sem && (q.exam || 1) <= o[1]); });
        pool = pool.slice();
        try { var hist = JSON.parse(localStorage.getItem('zz-ns-history') || '[]'); var prevQ = {}; hist.forEach(function (h) { (h.qs || []).forEach(function (x) { prevQ[x] = 1; }); }); var fresh = pool.filter(function (q) { return !prevQ[q.q]; }); if (fresh.length >= 6) pool = fresh; } catch (e) {}
        for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
        var picked = [], seen = {};
        pool.forEach(function (q) { if (!seen[q.skill] && picked.length < 6) { picked.push(q); seen[q.skill] = 1; } });
        pool.forEach(function (q) { if (picked.indexOf(q) < 0 && picked.length < 6) picked.push(q); });
        st = { g: g, i: 0, picks: [], qs: picked, pool: pool, prog: semLabel + o[0] }; track('numsense_start', { grade: g, prog: st.prog }); ask();
      });
      row.appendChild(b);
    });
    box.appendChild(row); show(box);
  }
  function ask() {
    var G = D.grades[st.g], q = st.qs[st.i], n = st.qs.length;
    var box = el('div', 'zz-ns__card');
    var top = el('div', 'zz-ns__top');
    top.appendChild(el('span', 'zz-ns__grade', esc(G.label)));
    top.appendChild(el('span', 'zz-ns__count', '第 ' + (st.i + 1) + ' / ' + n + ' 題'));
    box.appendChild(top);
    var bar = el('div', 'zz-ns__bar'); var fill = el('span'); fill.style.width = (st.i / n * 100) + '%'; bar.appendChild(fill); box.appendChild(bar);
    box.appendChild(el('p', 'zz-ns__q', esc(q.q)));
    if (q.fig) box.appendChild(el('figure', 'zz-pic zz-ns__fig', q.fig));
    var opts = el('div', 'zz-ns__opts');
    q.opts.forEach(function (o, k) {
      var b = el('button', 'zz-ns__opt', '<b>' + 'ABCD'.charAt(k) + '</b><span>' + esc(o) + '</span>');
      b.type = 'button';
      b.addEventListener('click', function () {
        st.picks[st.i] = k;
        if (st.i + 1 < n) { st.i++; ask(); } else report();
      });
      opts.appendChild(b);
    });
    box.appendChild(opts);
    if (st.i > 0) {
      var back = el('button', 'zz-ns__back', '← 上一題'); back.type = 'button';
      back.addEventListener('click', function () { st.i--; ask(); });
      box.appendChild(back);
    }
    show(box);
  }

  function report() {
    var G = D.grades[st.g], qs = st.qs, right = 0, bySkill = {}, wrong = [];
    qs.forEach(function (q, i) {
      var ok = st.picks[i] === q.ans; if (ok) right++; else wrong.push(i);
      var s = bySkill[q.skill] || (bySkill[q.skill] = { ok: 0, n: 0 }); s.n++; if (ok) s.ok++;
    });
    var ratio = qs.length ? right / qs.length : 0; var lv = LEVEL[ratio <= 0.34 ? 0 : ratio <= 0.67 ? 1 : 2];
    /* 6 題初步報告與做滿 10 題各送一次，用 total 區分 */
    track('numsense_complete', { grade: st.g, route: lv.name, right: right, total: qs.length });
    var box = el('div', 'zz-ns__card zz-ns__report');
    box.appendChild(el('p', 'zz-ns__kicker', esc(G.label) + '・數感小報告'));
    box.appendChild(el('h2', 'zz-ns__h', '答對 ' + right + ' / ' + qs.length + ' 題，建議從「' + lv.name + '」開始'));
    box.appendChild(el('p', 'zz-ns__lead', esc(lv.text)));

    var skills = Object.keys(D.skills);
    var good = skills.filter(function (s) { return bySkill[s] && bySkill[s].ok === bySkill[s].n; });
    var stuck = skills.filter(function (s) { return bySkill[s] && bySkill[s].ok < bySkill[s].n; });
    var grid = el('div', 'zz-ns__cols');
    var g1 = el('section', 'zz-ns__col zz-ns__col--good');
    g1.appendChild(el('h3', null, '強項'));
    g1.appendChild(good.length ? list(good, 'good') : el('p', null, '這次還沒有全對的能力，沒關係，下面告訴你從哪裡補起。'));
    var g2 = el('section', 'zz-ns__col zz-ns__col--stuck');
    g2.appendChild(el('h3', null, '卡住的地方'));
    g2.appendChild(stuck.length ? list(stuck, 'stuck') : el('p', null, '這次每一種想法都答對了。'));
    grid.appendChild(g1); grid.appendChild(g2); box.appendChild(grid);

    if (wrong.length) {
      box.appendChild(el('h3', 'zz-ns__sub', '答錯的題目，錯在哪裡'));
      wrong.forEach(function (i) {
        var q = qs[i], p = st.picks[i];
        var it = el('details', 'zz-ns__miss');
        it.appendChild(el('summary', null, '<span class="zz-ns__tag">' + esc(q.skill) + '</span>' + esc(q.q)));
        var body = el('div', 'zz-ns__missbody');
        body.appendChild(el('p', null, '<b>選了：</b>' + esc(q.opts[p]) + '。' + esc(q.miss[p] || '')));
        body.appendChild(el('p', null, '<b>正確答案：</b>' + esc(q.opts[q.ans]) + '。' + esc(q.why)));
        body.appendChild(el('p', null, '<a href="' + bankUrl(st.g, '&q=' + encodeURIComponent(q.unit)) + '">練「' + esc(q.unit) + '」的題目 →</a>'));
        it.appendChild(body); box.appendChild(it);
      });
    }

    if (qs.length === 6 && st.pool) {
      var rest = st.pool.filter(function (q) { return qs.indexOf(q) < 0; });
      if (rest.length >= 4) {
        var more = el('button', 'zz-btn zz-btn--primary zz-ns__more', '再做 4 題，診斷更準（約 2 分鐘）'); more.type = 'button';
        more.addEventListener('click', function () {
          var add = [], seen2 = {};
          rest.forEach(function (q) { if (!seen2[q.skill] && add.length < 4) { add.push(q); seen2[q.skill] = 1; } });
          rest.forEach(function (q) { if (add.indexOf(q) < 0 && add.length < 4) add.push(q); });
          st.qs = qs.concat(add); st.i = 6; ask();
        });
        box.appendChild(more);
        box.appendChild(el('p', 'zz-ns__fine', '6 題是初步判斷；做滿 10 題，每種能力都有 2 題，強項和卡住的地方更可信。'));
      }
    }
    var plan = el('section', 'zz-ns__plan');
    plan.appendChild(el('h3', null, '接下來四週這樣練（每週點連結直接做）'));
    var weakUnits = wrong.map(function (i) { return qs[i].unit; }).filter(function (u, i, a) { return a.indexOf(u) === i; });
    function unitLink(u, label) { var bu = u; qs.forEach(function (q) { if (q.unit === u && q.bank_unit) bu = q.bank_unit; }); return '<a href="' + bankUrl(st.g, '&q=' + encodeURIComponent(bu)) + '">' + esc(label) + '</a>'; }
    var steps = [
      '第 1 週：' + (weakUnits[0] ? '補「' + weakUnits[0] + '」，每天 3 題' + lv.name + '題：' + unitLink(weakUnits[0], '開始練 ' + weakUnits[0]) : '每天 3 題' + lv.name + '題保持手感：<a href="' + bankUrl(st.g, '&l=' + encodeURIComponent(lv.l)) + '">開始練</a>') + '。錯題進錯題本，隔天先重做錯題。',
      '第 2 週：' + (weakUnits[1] ? '換「' + weakUnits[1] + '」：' + unitLink(weakUnits[1], '開始練 ' + weakUnits[1]) : '同單元換題型，每題先說想法再算') + '。',
      '第 3 週：' + (stuck.length ? '專練卡住的能力「' + stuck.join('、') + '」：' + weakUnits.map(function (u) { return unitLink(u, u); }).join('、') : '往上一個程度挑戰') + '，看一題多解比較哪種快。',
      '第 4 週：回來重測一次，看答對數和卡住處有沒有變少，再決定下一階段。'
    ];
    var ol = el('ol'); steps.forEach(function (s) { ol.appendChild(el('li', null, s)); });
    plan.appendChild(ol);
    if (wrong.length) {
      plan.appendChild(el('h3', null, '弱點要重新加強的地方'));
      var ul2 = el('ul');
      wrong.forEach(function (i) { var q = qs[i]; ul2.appendChild(el('li', null, '<b>' + esc(q.skill) + '・' + esc(q.unit) + '</b>：' + esc(q.why) + ' ' + unitLink(q.unit, '練這個單元 →'))); });
      plan.appendChild(ul2);
    }
    var retest = new Date(Date.now() + 28 * 86400000);
    try { if (qs.length > 6 || !st.pool || st.pool.length - qs.length < 4) {
      var hist2 = JSON.parse(localStorage.getItem('zz-ns-history') || '[]');
      var prev = null; for (var hi = hist2.length - 1; hi >= 0; hi--) { if (hist2[hi].g === st.g) { prev = hist2[hi]; break; } }
      if (prev) plan.appendChild(el('p', 'zz-ns__fine', '和上次（' + prev.date + '，答對 ' + prev.right + '/' + prev.total + '，' + prev.lv + '）比：這次答對 ' + right + '/' + qs.length + '，' + lv.name + '。題目每次隨機抽、盡量不重複，比的是想法有沒有變穩，不是背答案。'));
      hist2.push({ date: new Date().toISOString().slice(0, 10), g: st.g, prog: st.prog, right: right, total: qs.length, lv: lv.name, stuck: stuck, qs: qs.map(function (q) { return q.q; }) });
      localStorage.setItem('zz-ns-history', JSON.stringify(hist2.slice(-12)));
    } } catch (e) {}
    plan.appendChild(el('p', 'zz-ns__fine', '建議重測日期：' + retest.getFullYear() + '/' + (retest.getMonth() + 1) + '/' + retest.getDate() + '（四週後）。重測時會自動和這次比對（紀錄只存這台裝置）。'));
    box.appendChild(plan);
    var stats = G.exam_stats;
    if (stats) {
      var real = el('aside', 'zz-ns__real');
      real.appendChild(el('h3', null, '和真實考試比一比'));
      var shown = [];
      weakUnits.forEach(function (u) { if (stats.units[u] && shown.indexOf(u) < 0) { shown.push(u); real.appendChild(el('p', null, esc(stats.units[u]))); } });
      if (!shown.length) real.appendChild(el('p', null, esc(stats.overall)));
      real.appendChild(el('p', 'zz-ns__fine', '數字來源：' + esc(stats.source) + '。這是出題頻率，不是答對率；卡住的單元如果常考，先補它最划算。'));
      box.appendChild(real);
    }

    var act = el('div', 'zz-ns__acts');
    act.appendChild(link('zz-btn zz-btn--primary', bankUrl(st.g, '&l=' + encodeURIComponent(lv.l)), '從「' + lv.name + '」題目開始練'));
    act.appendChild(shareBtn('3 分鐘數感檢測',
      '我做了 3 分鐘數感檢測（' + G.label + '），答對 ' + right + ' / ' + qs.length + ' 題，建議從「' + lv.name + '」路線開始練。你也來測測看！'));
    var again = el('button', 'zz-btn zz-btn--ghost', '換年級再測一次'); again.type = 'button';
    again.addEventListener('click', start); act.appendChild(again);
    box.appendChild(act);
    box.appendChild(el('p', 'zz-ns__fine', '6 題只能看出大方向，不是考試成績。每一題的想法，在題庫裡都有兩三種解法可以看。'));
    show(box);
  }
  function list(arr, kind) {
    var ul = el('ul');
    arr.forEach(function (s) { ul.appendChild(el('li', null, '<b>' + esc(s) + '</b>：' + esc(D.skills[s][kind]))); });
    return ul;
  }
  function link(cls, href, text) { var a = el('a', cls, esc(text)); a.href = href; return a; }
  start();
})();
