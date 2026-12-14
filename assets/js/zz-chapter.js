/* 闖關章節：起點小測驗 → 基礎穩固／段考程度／難題挑戰三條路線（每條兩站，每站 3 題）→ 章末解謎密碼關。
   資料由 layouts/_shortcodes/chapter.html 從 data/chapters/*.json 轉成 JSON 放在頁面上。
   紀錄只存在這台裝置的瀏覽器（localStorage 'zz-ch-<章節>'），不用登入。答對得到的經驗加給練功房的夥伴（zz-buddy.js）。 */
(function () {
  var B = window.ZZBuddy;
  var TIERS = { base: { name: '基礎穩固', sols: 1 }, main: { name: '段考程度', sols: 2 }, challenge: { name: '難題挑戰', sols: 99 } };
  var TIER_INFO = {
    base: '觀念還不熟，先補穩。每題都能先看觀念卡，答錯可以再試一次。',
    main: '跟學校段考一樣的程度。答錯一次會給提示，可以再試。',
    challenge: '想拚高分：段考難題加資優題。沒有提示，詳解給你所有解法。'
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function norm(s) {
    s = String(s == null ? '' : s); if (s.normalize) s = s.normalize('NFKC');
    return s.replace(/[−–—﹣－]/g, '-').replace(/\s+/g, '');
  }
  function numOf(s) { s = norm(s); return /^-?\d+$/.test(s) ? String(parseInt(s, 10)) : null; }
  function track(name, params) {
    var c = null; try { c = localStorage.getItem('zz-consent'); } catch (e) {}
    if (c === 'denied' || typeof window.gtag !== 'function') return;
    try { window.gtag('event', name, params || {}); } catch (e) {}
  }
  /* 分享按鈕：優先系統分享面板，不支援就複製「文案＋連結」到剪貼簿 */
  function bindShare(btn, title, text, params) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      track('share_click', params || { context: 'chapter' });
      var url = location.href;
      function copied(ok) {
        btn.textContent = ok ? '連結已複製' : '複製失敗，請複製網址列連結';
        setTimeout(function () { btn.textContent = '分享'; }, 2500);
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
  }
  function sha256(str) {
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.reject(new Error('no crypto'));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }

  function start(root) {
    var id = root.getAttribute('data-ch'), raw = document.getElementById('zz-ch-data-' + id);
    if (!raw) return;
    var D = JSON.parse(raw.textContent), KEY = 'zz-ch-' + id, kid = D.guide === 'kid', signBtn = D.guide === 'teen';
    function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
    var S = load();
    S.done = S.done || {};
    S.boss = S.boss || { keys: 3, fails: 0, mag: 1, vals: [], open: false };
    var view = document.createElement('div'); view.className = 'zz-ch__view'; root.appendChild(view);
    function top() { var r = root.getBoundingClientRect(); if (r.top < 0) window.scrollTo(0, window.pageYOffset + r.top - 80); }

    /* ---------- 小元件 ---------- */
    function fig(name) { return name && D.figs[name] ? '<figure class="zz-pic zz-ch__fig">' + D.figs[name] + '</figure>' : ''; }
    function line(l) {
      if (l.who === 'narr' || !kid) return '<p class="zz-ch__narr">' + esc(l.text) + '</p>';
      var b = B.BUDDIES[l.who === 'dian' ? 'dian' : 'tuan'];
      return '<div class="zz-ch__line zz-ch__line--' + l.who + '">' + B.img(b.poses[l.pose || 'wave'], 'zz-ch__face', b.name) +
        '<p class="zz-ch__bubble"><b>' + b.name + '</b>' + esc(l.text) + '</p></div>';
    }
    function story(lines) { return '<div class="zz-ch__story">' + (lines || []).map(line).join('') + '</div>'; }
    function cardHTML(k) {
      var c = D.cards[k]; if (!c) return '';
      return '<div class="zz-ch__card"><p class="zz-ch__cardt">觀念卡・' + esc(c.title) + '</p>' + fig(c.fig) + '<p>' + esc(c.body) + '</p></div>';
    }
    function sayRight() { return kid ? B.react('right') : ''; }
    function sayWrong(n) { return kid ? B.react(n > 1 ? 'wrong2' : 'wrong') : ''; }
    function tierName() { return TIERS[S.tier] ? TIERS[S.tier].name : ''; }
    /* 分享文案：章節名＋密碼口訣（從結尾故事的引言擷取，如「你很有數學腦！」），不含個資 */
    function shareText() {
      var memo = '';
      (D.story.outro || []).forEach(function (l) { var m = /「([^」]+)」/.exec(l.text || ''); if (m) memo = m[1].replace(/！$/, ''); });
      return '我闖過「' + D.unit + '・' + D.title + '」了！' +
        (memo ? '密碼口訣是「' + memo + '」。' : (D.boss.type === 'digits' ? '寶箱打開了！' : '石門打開了！')) +
        '你也來闖關看看！';
    }
    function bindChapterShare(scope) {
      bindShare(scope.querySelector('.zz-ch__share'), D.unit + '・' + D.title, shareText(), { context: 'chapter', chapter: id });
    }
    function route() { return D.routes[S.tier] || D.routes.main; }
    function stationQs(k) { return route().qs.slice(k * 3, k * 3 + 3); }
    function stationDone(k) { return stationQs(k).every(function (q) { return S.done[S.tier + ':' + q.id] != null; }); }
    function cleared() { return ['base', 'main', 'challenge'].some(function (t) { return [0, 1, 2, 3, 4, 5].every(function (i) { var q = (D.routes[t] || { qs: [] }).qs[i]; return q && S.done[t + ':' + q.id] != null; }); }); }
    function stationRight(k) { return stationQs(k).filter(function (q) { return S.done[S.tier + ':' + q.id] === 1; }).length; }
    function gain(n) {
      var r = B.addXP(n), b = B.current();
      if (!kid) return '＋' + n + ' 經驗' + (r.after > r.before ? '，升到 Lv ' + r.after + '！' : '');  /* 國中以上不提夥伴 */
      var msg = '＋' + n + ' 經驗給' + esc(b.pet.name);
      if (r.after > r.before) msg += '，升到 Lv ' + r.after + (r.evolved ? '，變成「' + r.stage + '」了' : '') + '！';
      return msg;
    }
    function answerBox(q) {
      if (q.choices) return '<div class="zz-ch__choices">' + q.choices.map(function (c) { return '<button type="button" class="zz-ch__choice" data-v="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
      return '<form class="zz-ch__form" novalidate>' + (signBtn ? '<button type="button" class="zz-btn zz-btn--sm zz-ch__sign" title="加上或拿掉負號">±</button>' : '') +
        '<input type="text" autocomplete="off" spellcheck="false" ' + (signBtn ? '' : 'inputmode="numeric" ') + 'enterkeyhint="go" aria-label="答案"><button type="submit" class="zz-btn zz-btn--primary">送出</button></form>';
    }
    function bindSign(scope) {
      scope.querySelectorAll('.zz-ch__sign').forEach(function (b) {
        b.addEventListener('click', function () {
          var i = b.parentNode.querySelector('input'), v = norm(i.value);
          i.value = v.charAt(0) === '-' ? v.slice(1) : '−' + v; i.focus();
        });
      });
    }
    /* 讀一題的作答：回傳 null（還沒寫）或 {v, ok} */
    function check(q, v) {
      if (q.choices) return { v: v, ok: v === q.ans };
      var n = numOf(v); if (n === null) return { bad: true };
      return { v: n, ok: n === String(q.ans) };
    }
    function solHTML(q, tier) {
      var n = TIERS[tier] ? TIERS[tier].sols : 2, list = (q.sol || []).slice(0, n);
      var h = '<div class="zz-ch__sols"><p class="zz-ch__ans">答案：<b>' + esc(String(q.ans).replace(/^-/, '−')) + '</b></p>';
      list.forEach(function (s) { h += '<div class="zz-ch__solx"><p class="zz-ch__solt">' + esc(s.t) + '</p><p>' + esc(s.b) + '</p></div>'; });
      if (tier === 'challenge') h += '<p class="zz-ch__more">你還想得到別的解法嗎？</p>';
      return h + '</div>';
    }

    /* ---------- 一題一題做（站、補強題共用）----------
       o: { qs, tier, label, mode: 'station' | 'fix', done(result) } */
    function play(o) {
      var k = 0, right = 0, xp = 0;
      function render() {
        var q = o.qs[k], tries = 0, tier = o.tier, maxTry = tier === 'challenge' && o.mode !== 'fix' ? 1 : 2, over = false;
        view.innerHTML = '<div class="zz-ch__play"><div class="zz-ch__bar"><button type="button" class="zz-btn zz-btn--sm zz-ch__back">‹ 回地圖</button><span>' + esc(o.label) + '</span><span class="zz-ch__count">第 ' + (k + 1) + '／' + o.qs.length + ' 題</span></div>' +
          '<div class="zz-ch__q"><p class="zz-ch__qt">' + esc(q.text) + '</p>' + fig(q.fig) + answerBox(q) +
          '<div class="zz-ch__help">' + (q.card && tier === 'base' ? '<button type="button" class="zz-btn zz-btn--sm zz-ch__cardbtn">先看觀念卡</button>' : '') + '</div>' +
          '<div class="zz-ch__cardbox"></div><div class="zz-ch__fb" aria-live="polite"></div><div class="zz-ch__solbox"></div>' +
          '<button type="button" class="zz-btn zz-btn--primary zz-ch__next" hidden>' + (k + 1 < o.qs.length ? '下一題 ›' : '看結果') + '</button></div></div>';
        top();
        var fb = view.querySelector('.zz-ch__fb'), cardbox = view.querySelector('.zz-ch__cardbox'), solbox = view.querySelector('.zz-ch__solbox'), nextB = view.querySelector('.zz-ch__next');
        view.querySelector('.zz-ch__back').addEventListener('click', home);
        var cb = view.querySelector('.zz-ch__cardbtn');
        function showCard() { if (q.card && !cardbox.innerHTML) cardbox.innerHTML = cardHTML(q.card); if (cb) cb.hidden = true; }
        if (cb) cb.addEventListener('click', showCard);
        bindSign(view);
        var inp = view.querySelector('.zz-ch__form input'); if (inp) inp.focus();
        function finish(ok) {
          over = true;
          if (o.mode === 'station') S.done[tier + ':' + q.id] = ok && tries === 1 ? 1 : 0;
          if (ok) {
            right++; var g = tries === 1 ? 10 : 5; xp += g; fb.innerHTML += '<span class="zz-ch__xp">' + gain(g) + '</span>';
            track('problem_solved', { key: id + ':' + q.id, grade: (id.match(/^g\d+/) || [''])[0], chapter: id, tier: tier, mode: o.mode, attempt: tries });
          }
          save();
          if (o.mode !== 'fix' || ok) solbox.innerHTML = solHTML(q, tier);
          view.querySelectorAll('.zz-ch__choice, .zz-ch__form button, .zz-ch__form input').forEach(function (x) { x.disabled = true; });
          nextB.hidden = false; nextB.focus();
        }
        function submit(v, btn) {
          if (over) return;
          var r = check(q, v);
          if (r.bad) { fb.className = 'zz-ch__fb'; fb.textContent = '請只寫整數，負數前面加負號。'; return; }
          if (!q.choices && !norm(v)) { fb.textContent = '先寫下答案。'; return; }
          tries++;
          if (r.ok) {
            if (btn) btn.classList.add('is-right');
            fb.className = 'zz-ch__fb is-right'; fb.innerHTML = sayRight() + '<span>' + (tries === 1 ? '答對了！' : '這次對了！') + '</span>';
            finish(true);
            return;
          }
          if (btn) { btn.classList.add('is-wrong'); btn.disabled = true; }
          if (tries < maxTry) {
            fb.className = 'zz-ch__fb is-wrong';
            var tip = tier === 'main' && q.hint ? '提示：' + esc(q.hint) : (tier === 'base' || o.mode === 'fix') && q.hint ? '提示：' + esc(q.hint) : '';
            fb.innerHTML = sayWrong(tries) + '<span>還不對，再想一次。' + (tip ? '<br>' + tip : '') + '</span>';
            if (tier === 'base' || o.mode === 'fix') showCard();
            if (inp) { inp.select(); inp.focus(); }
          } else {
            fb.className = 'zz-ch__fb is-wrong'; fb.innerHTML = sayWrong(2) + '<span>這題的答案是 <b>' + esc(String(q.ans).replace(/^-/, '−')) + '</b>，看看詳解。</span>';
            finish(false);
          }
        }
        view.querySelectorAll('.zz-ch__choice').forEach(function (b) { b.addEventListener('click', function () { submit(b.getAttribute('data-v'), b); }); });
        var form = view.querySelector('.zz-ch__form');
        if (form) form.addEventListener('submit', function (ev) { ev.preventDefault(); submit(inp.value); });
        nextB.addEventListener('click', function () { k++; if (k < o.qs.length) render(); else o.done({ right: right, n: o.qs.length, xp: xp }); });
      }
      render();
    }

    /* ---------- 起點小測驗：第一段 3 題，對 2 題以上接 3 題難題，不然接 3 題基礎題 ---------- */
    function placement() {
      view.innerHTML = '<div class="zz-ch__result"><p class="zz-ch__kicker">先問一下</p><p class="zz-ch__tier">這個單元你學到哪了？</p>' +
        '<div class="zz-ch__tiers">' +
        '<button type="button" class="zz-ch__tierbtn" data-p="none"><b>還沒學到</b><span>學校還沒教，或剛開始。先看觀念卡，從基礎穩固路線慢慢來，不用測驗。</span></button>' +
        '<button type="button" class="zz-ch__tierbtn" data-p="half"><b>正在學</b><span>學了一半。只測已經教過的基礎，幫你接上進度。</span></button>' +
        '<button type="button" class="zz-ch__tierbtn" data-p="done"><b>已經學完</b><span>來複習或考前檢查。完整測驗，分出最適合的路線。</span></button></div></div>';
      top();
      view.querySelectorAll('[data-p]').forEach(function (b) { b.addEventListener('click', function () {
        var prog = b.getAttribute('data-p'); S.progress = prog; save();
        if (prog === 'none') { S.tier = 'base'; S.placed = true; save(); home(); return; }
        startTest(prog);
      }); });
    }
    function startTest(prog) {
      var P = D.placement, k = 0, mid = 0, side = 0, sideKind = '', qs = (prog === 'half' ? P.easy : P.mid).slice(), weak = [];
      function render() {
        var q = qs[k];
        view.innerHTML = '<div class="zz-ch__play"><div class="zz-ch__bar"><button type="button" class="zz-btn zz-btn--sm zz-ch__back">‹ 回地圖</button><span>起點小測驗</span><span class="zz-ch__count">第 ' + (k + 1) + '／6 題</span></div>' +
          '<div class="zz-ch__dots">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<span class="' + (i < k ? 'is-done' : i === k ? 'is-now' : '') + '"></span>'; }).join('') + '</div>' +
          '<div class="zz-ch__q"><p class="zz-ch__qt">' + esc(q.text) + '</p>' + fig(q.fig) + answerBox(q) + '<div class="zz-ch__fb"></div><p class="zz-ch__skipw"><button type="button" class="zz-ch__skip">這題不會，跳過</button></p></div>' +
          '<p class="zz-ch__note">這不是考試，不會顯示對錯，做完告訴你從哪條路出發最剛好。</p></div>';
        top();
        view.querySelector('.zz-ch__back').addEventListener('click', home);
        bindSign(view);
        var inp = view.querySelector('input'); if (inp) inp.focus();
        function go(v) {
          var r = v == null ? { ok: false } : check(q, v);
          if (r.bad) { view.querySelector('.zz-ch__fb').textContent = '請只寫整數，負數前面加負號。'; return; }
          if (r.ok) { if (k < 3) mid++; else side++; } else if (q.card && weak.indexOf(q.card) < 0) weak.push(q.card);
          k++;
          if (k === 3) { sideKind = prog === 'half' ? 'mid' : (mid >= 2 ? 'hard' : 'easy'); qs = qs.concat(P[sideKind]); }
          if (k < 6) render(); else result();
        }
        view.querySelectorAll('.zz-ch__choice').forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-v')); }); });
        var f = view.querySelector('.zz-ch__form'); if (f) f.addEventListener('submit', function (ev) { ev.preventDefault(); if (!norm(inp.value)) return; go(inp.value); });
        view.querySelector('.zz-ch__skip').addEventListener('click', function () { go(null); });
      }
      function result() {
        var tier = prog === 'half' ? (mid + side >= 4 ? 'main' : 'base') : (sideKind === 'hard' && side >= 2 ? 'challenge' : sideKind === 'easy' && side <= 1 ? 'base' : 'main');
        S.tier = tier; S.placed = true; S.pscore = { mid: mid, side: side, kind: sideKind }; save();
        track('chapter_placement_done', { chapter: id, tier: tier });
        view.innerHTML = '<div class="zz-ch__result">' + (kid ? '<div class="zz-ch__pair">' + B.img('tuantuan-cheer', 'zz-ch__big', '') + B.img('diandian-cheer', 'zz-ch__big', '') + '</div>' : '') +
          '<p class="zz-ch__kicker">你的起點</p><p class="zz-ch__tier">' + TIERS[tier].name + '路線</p><p>' + TIER_INFO[tier] + '</p>' +
          (weak.length ? '<p class="zz-ch__note">剛才有幾題卡住，先看這幾張觀念卡，出發會順很多：</p>' + weak.map(function (k) { return cardHTML(k); }).join('') : '<p class="zz-ch__note">剛才的題目都順順的，直接出發吧。</p>') +
          '<div class="zz-ch__acts"><button type="button" class="zz-btn zz-btn--primary zz-ch__go0">出發去第 1 站</button><button type="button" class="zz-btn zz-ch__pick">我想走別條路</button></div></div>';
        top();
        view.querySelector('.zz-ch__go0').addEventListener('click', function () { station(0); });
        view.querySelector('.zz-ch__pick').addEventListener('click', pickTier);
      }
      render();
    }
    function pickTier() {
      var h = '<div class="zz-ch__result"><p class="zz-ch__kicker">選一條路線</p><div class="zz-ch__tiers">';
      ['base', 'main', 'challenge'].forEach(function (t) {
        h += '<button type="button" class="zz-ch__tierbtn' + (S.tier === t ? ' is-on' : '') + '" data-t="' + t + '"><b>' + TIERS[t].name + '</b><span>' + TIER_INFO[t] + '</span></button>';
      });
      h += '</div><p class="zz-ch__note">三條路線走同一個單元，最後打開同一個' + (D.boss.type === 'digits' ? '寶箱' : '石門') + '。換路線不會清掉做過的題目。</p><div class="zz-ch__acts"><button type="button" class="zz-btn zz-ch__cancel">‹ 回地圖</button></div></div>';
      view.innerHTML = h; top();
      view.querySelectorAll('.zz-ch__tierbtn').forEach(function (b) { b.addEventListener('click', function () { S.tier = b.getAttribute('data-t'); S.placed = true; save(); home(); }); });
      view.querySelector('.zz-ch__cancel').addEventListener('click', home);
    }

    /* ---------- 站 ---------- */
    function station(k) {
      play({ qs: stationQs(k), tier: S.tier, label: tierName() + '路線・第 ' + (k + 1) + ' 站', mode: 'station', done: function (r) {
        var first = stationRight(k), all = first === r.n, later = r.right - first;
        view.innerHTML = '<div class="zz-ch__result">' + (kid ? B.img(all ? 'tuantuan-jump' : 'tuantuan-cheer', 'zz-ch__big', '') : '') +
          '<p class="zz-ch__tier">第 ' + (k + 1) + ' 站完成</p><p>' + r.n + ' 題裡一次就答對 <b>' + first + '</b> 題' + (later > 0 ? '，再想一下又答對 ' + later + ' 題' : '') + '，拿到 ' + r.xp + ' 經驗。</p>' +
          '<div class="zz-ch__acts">' + (k === 0 ? '<button type="button" class="zz-btn zz-btn--primary zz-ch__nx">前往第 2 站</button>' : '<button type="button" class="zz-btn zz-btn--primary zz-ch__nx">去' + (D.boss.type === 'digits' ? '開寶箱' : '開石門') + '</button>') +
          '<button type="button" class="zz-btn zz-ch__map">回地圖</button></div></div>';
        top();
        view.querySelector('.zz-ch__nx').addEventListener('click', function () { if (k === 0) station(1); else boss(); });
        view.querySelector('.zz-ch__map').addEventListener('click', home);
      } });
    }

    /* ---------- 地圖（首頁）---------- */
    function home() {
      var b = S.boss, h = '<div class="zz-ch__head"><p class="zz-ch__unit">' + esc(D.unit) + '</p><p class="zz-ch__title">' + esc(D.title) + '</p></div>';
      if (!S.placed) {
        h += story(D.story.intro);
        h += '<div class="zz-ch__acts"><button type="button" class="zz-btn zz-btn--primary zz-ch__test">開始起點小測驗（6 題）</button><button type="button" class="zz-btn zz-ch__pick">自己選路線</button></div>';
      } else {
        var bossOn = (stationDone(0) && stationDone(1)) || cleared() || b.open;
        h += '<div class="zz-ch__route"><span>你的路線：<b>' + tierName() + '</b></span><button type="button" class="zz-ch__link zz-ch__pick">換路線</button></div>' + (route().intro ? '<p class="zz-ch__note">' + esc(route().intro) + '</p>' : '');
        h += '<ol class="zz-ch__map">';
        h += '<li class="is-done"><span class="zz-ch__dot">✓</span><b>起點小測驗</b><button type="button" class="zz-ch__link zz-ch__test">重測</button></li>';
        [0, 1].forEach(function (k) {
          var dn = stationDone(k), can = k === 0 || stationDone(0);
          h += '<li class="' + (dn ? 'is-done' : can ? 'is-now' : '') + '"><span class="zz-ch__dot">' + (dn ? '✓' : k + 1) + '</span><b>第 ' + (k + 1) + ' 站</b><small>' + (dn ? '答對 ' + stationRight(k) + '／3' : can ? '3 題' : '先走完第 1 站') + '</small>' +
            (can ? '<button type="button" class="zz-btn zz-btn--sm' + (dn ? '' : ' zz-btn--primary') + ' zz-ch__st" data-k="' + k + '">' + (dn ? '再做一次' : '出發') + '</button>' : '') + '</li>';
        });
        h += '<li class="zz-ch__bossnode ' + (b.open ? 'is-done' : bossOn ? 'is-now' : '') + '"><span class="zz-ch__dot">' + (b.open ? '✓' : D.boss.type === 'digits' ? '🎁' : '🚪') + '</span><b>' + (D.boss.type === 'digits' ? '寶箱的數字鎖' : '石門的密碼') + '</b><small>' + (b.open ? '打開了！' : bossOn ? '可以開鎖了' : '走完兩站才能開') + '</small>' +
          (bossOn || b.open ? '<button type="button" class="zz-btn zz-btn--sm' + (b.open ? '' : ' zz-btn--primary') + ' zz-ch__boss">' + (b.open ? '再看一次' : '去開鎖') + '</button>' : '') + '</li>';
        h += '</ol>';
        if (b.open) h += story(D.story.outro) + '<div class="zz-ch__acts"><button type="button" class="zz-btn zz-ch__share">分享</button></div>';
      }
      h += '<p class="zz-ch__note">紀錄只存在這台裝置的瀏覽器，不用登入。' + (kid && window.ZZ_DOJO ? '答對的經驗會加給你在<a href="' + window.ZZ_DOJO + '">練功房</a>的夥伴。' : '') + '</p>';
      view.innerHTML = h;
      view.querySelectorAll('.zz-ch__test').forEach(function (x) { x.addEventListener('click', placement); });
      view.querySelectorAll('.zz-ch__pick').forEach(function (x) { x.addEventListener('click', pickTier); });
      view.querySelectorAll('.zz-ch__st').forEach(function (x) { x.addEventListener('click', function () { station(+x.getAttribute('data-k')); }); });
      var bb = view.querySelector('.zz-ch__boss'); if (bb) bb.addEventListener('click', function () { if (S.boss.open) opened(false); else boss(); });
      bindChapterShare(view);
    }

    /* ---------- 解謎密碼關 ---------- */
    function boss() {
      var BS = D.boss, b = S.boss, n = BS.cards.length, cipher = BS.type === 'cipher', noHelp = S.tier === 'challenge';
      function charOf(v) { return v == null ? null : BS.table[v] || null; }
      var h = '<div class="zz-ch__boss"><div class="zz-ch__bar"><button type="button" class="zz-btn zz-btn--sm zz-ch__back">‹ 回地圖</button><span>' + (cipher ? '石門的密碼' : '寶箱的數字鎖') + '</span><span class="zz-ch__inv">🔑 ' + b.keys + (noHelp ? '' : '　🔍 ' + b.mag) + '</span></div>';
      if (!b.seen) { h += story(BS.intro); }
      h += '<div class="zz-ch__lock" aria-live="polite">';
      for (var i = 0; i < n; i++) h += '<span class="zz-ch__cell" data-i="' + i + '">?</span>';
      h += '</div><div class="zz-ch__msg" aria-live="polite"></div><div class="zz-ch__acts"><button type="button" class="zz-btn zz-btn--primary zz-ch__try">開鎖（用 1 把鑰匙）</button>' + (noHelp ? '' : '<button type="button" class="zz-btn zz-ch__mag"' + (b.mag ? '' : ' disabled') + '>用放大鏡找出一格錯的</button>') + '</div>';
      h += '<div class="zz-ch__bcards">';
      BS.cards.forEach(function (c, i) {
        h += '<div class="zz-ch__bcard" data-i="' + i + '"><p class="zz-ch__bn">第 ' + (i + 1) + ' 格</p><p class="zz-ch__qt">' + esc(c.text) + '</p>' + fig(c.fig) +
          '<div class="zz-ch__form">' + (signBtn ? '<button type="button" class="zz-btn zz-btn--sm zz-ch__sign" title="加上或拿掉負號">±</button>' : '') + '<input type="text" autocomplete="off" spellcheck="false" ' + (signBtn ? '' : 'inputmode="numeric" ') + 'aria-label="第 ' + (i + 1) + ' 格的答案" value="' + esc((b.vals[i] || '').replace(/^-/, '−')) + '">' +
          (cipher ? '<span class="zz-ch__map1"></span>' : '') + '</div>' +
          (c.card && !noHelp && S.tier === 'base' ? '<button type="button" class="zz-ch__link zz-ch__bcardbtn">看觀念卡</button><div class="zz-ch__cardbox"></div>' : '<div class="zz-ch__cardbox"></div>') + '<p class="zz-ch__cellmsg"></p></div>';
      });
      h += '</div>';
      if (cipher) {
        h += '<div class="zz-ch__table"><p class="zz-ch__cardt">密碼表</p><div class="zz-ch__tgrid">';
        Object.keys(BS.table).map(Number).sort(function (a, z) { return a - z; }).forEach(function (k) { h += '<span><small>' + String(k).replace(/^-/, '−') + '</small>' + esc(BS.table[k]) + '</span>'; });
        h += '</div></div>';
      }
      h += '</div>';
      view.innerHTML = h; top();
      b.seen = true; save();
      view.querySelector('.zz-ch__back').addEventListener('click', home);
      bindSign(view);
      var cells = view.querySelectorAll('.zz-ch__cell'), cards = view.querySelectorAll('.zz-ch__bcard'), msg = view.querySelector('.zz-ch__msg');
      function vals() { return Array.prototype.map.call(cards, function (c) { return numOf(c.querySelector('input').value); }); }
      function paint() {
        var v = vals();
        v.forEach(function (x, i) {
          var shown = x == null ? '?' : cipher ? (charOf(x) || '✕') : x.replace(/^-/, '−');
          cells[i].textContent = shown; cells[i].classList.toggle('is-set', x != null);
          if (cipher) {
            var m = cards[i].querySelector('.zz-ch__map1'), raw = norm(cards[i].querySelector('input').value);
            m.textContent = x == null ? (raw ? '請寫整數' : '') : charOf(x) ? '→ ' + charOf(x) : '這個數不在密碼表上';
            m.classList.toggle('is-off', x != null && !charOf(x));
          }
        });
        b.vals = v.map(function (x) { return x || ''; }); save();
      }
      cards.forEach(function (c) {
        c.querySelector('input').addEventListener('input', function () { c.classList.remove('is-bad'); c.querySelector('.zz-ch__cellmsg').textContent = ''; paint(); });
        var cbn = c.querySelector('.zz-ch__bcardbtn');
        if (cbn) cbn.addEventListener('click', function () { var k = BS.cards[+c.getAttribute('data-i')].card; c.querySelector('.zz-ch__cardbox').innerHTML = cardHTML(k); cbn.hidden = true; });
      });
      view.querySelectorAll('.zz-ch__sign').forEach(function (s) { s.addEventListener('click', function () { setTimeout(paint, 0); }); });
      paint();
      function cellHashes(v) { return Promise.all(v.map(function (x, i) { return sha256(D.salt + '|' + i + '|' + x); })); }
      function mark(i, text) {
        cards[i].classList.add('is-bad'); cells[i].classList.add('is-bad');
        cards[i].querySelector('.zz-ch__cellmsg').textContent = text;
        var k = BS.cards[i].card; if (k && S.tier !== 'challenge') cards[i].querySelector('.zz-ch__cardbox').innerHTML = cardHTML(k);
      }
      function say(html, who) {
        msg.innerHTML = (kid ? '<div class="zz-ch__line zz-ch__line--dian">' + B.img(who || 'diandian-write', 'zz-ch__face', '點點') + '<p class="zz-ch__bubble"><b>點點</b>' + html + '</p></div>' : '<p class="zz-ch__narr">' + html + '</p>');
      }
      view.querySelector('.zz-ch__try').addEventListener('click', function () {
        var v = vals();
        if (v.some(function (x) { return x == null; })) { say('每一格都要先寫答案（整數）。'); return; }
        if (cipher && v.some(function (x) { return !charOf(x); })) { say('有一格的數不在密碼表上，這一格一定算錯了，先檢查它。'); return; }
        if (b.keys <= 0) { noKeys(); return; }
        b.keys--; save();
        sha256(D.salt + '|' + v.join(',')).then(function (hv) {
          if (hv === BS.code) { b.open = true; b.vals = v; save(); track('chapter_boss_open', { chapter: id, tier: S.tier, fails: b.fails }); opened(true); return; }
          b.fails++; save();
          view.querySelector('.zz-ch__inv').textContent = '🔑 ' + b.keys + (noHelp ? '' : '　🔍 ' + b.mag);
          view.querySelector('.zz-ch__lock').classList.remove('is-shake'); void view.offsetWidth; view.querySelector('.zz-ch__lock').classList.add('is-shake');
          var base = (cipher ? '「' + v.map(charOf).join('') + '」打不開石門。' : '喀喀……鎖沒有打開。') + (b.keys ? '還有 ' + b.keys + ' 把鑰匙。' : '鑰匙用完了。');
          if (b.fails < 2 || noHelp) { say(base + (noHelp ? '挑戰路線沒有線索，自己找出哪一格錯了。' : '每一格再檢查一次。')); if (!b.keys) noKeys(); return; }
          cellHashes(v).then(function (hs) {
            var bad = [];
            hs.forEach(function (x, i) { if (x !== BS.cards[i].cell) bad.push({ i: i, h: x }); });
            if (!cipher) {
              bad.forEach(function (x) { mark(x.i, '這一格不對，再算一次。'); });
              say(base + '我幫你標出不對的格子了：第 ' + bad.map(function (x) { return x.i + 1; }).join('、') + ' 格。');
            } else {
              var clues = bad.filter(function (x) { return BS.clues[x.h]; }).map(function (x) { return esc(BS.clues[x.h]); });
              say(base + (clues.length ? '石門上浮出一行字：' + clues.join(' ') : '拼出來的詞怪怪的，有格子算錯了。'));
            }
            if (!b.keys) noKeys();
          });
        }, function () { b.keys++; save(); say('這個瀏覽器不能檢查密碼，換一個瀏覽器試試看。'); });
      });
      var mg = view.querySelector('.zz-ch__mag');
      if (mg) mg.addEventListener('click', function () {
        var v = vals(); if (!b.mag) return;
        if (v.some(function (x) { return x == null; })) { say('先把每一格都寫好，放大鏡才看得出哪一格錯。'); return; }
        cellHashes(v).then(function (hs) {
          var i = hs.findIndex(function (x, j) { return x !== BS.cards[j].cell; });
          b.mag--; save(); mg.disabled = true;
          view.querySelector('.zz-ch__inv').textContent = '🔑 ' + b.keys + '　🔍 ' + b.mag;
          if (i < 0) say('放大鏡看過了，每一格都對！按開鎖吧。');
          else { mark(i, '放大鏡說：這一格不對。'); say('放大鏡找到了：第 ' + (i + 1) + ' 格不對。'); }
        });
      });
      function noKeys() {
        msg.innerHTML += '<div class="zz-ch__acts"><button type="button" class="zz-btn zz-btn--primary zz-ch__fix">做 2 題補強題，換 1 把鑰匙</button></div>';
        view.querySelector('.zz-ch__fix').addEventListener('click', reinforce);
      }
    }
    function reinforce() {
      var pool = (D.routes.main.qs.concat(D.routes.base.qs)).filter(function (q) { return !q.choices; });
      play({ qs: shuffle(pool).slice(0, 2), tier: S.tier === 'challenge' ? 'main' : S.tier, label: '補強題：換一把鑰匙', mode: 'fix', done: function () {
        S.boss.keys++; save();
        view.innerHTML = '<div class="zz-ch__result">' + (kid ? B.img('tuantuan-say-close', 'zz-ch__big', '糰糰：你快算出來了！') : '') + '<p class="zz-ch__tier">拿到 1 把鑰匙</p><p>補強題做完了，回去再試一次開鎖吧。</p><div class="zz-ch__acts"><button type="button" class="zz-btn zz-btn--primary zz-ch__bk">回去開鎖</button></div></div>';
        top(); view.querySelector('.zz-ch__bk').addEventListener('click', boss);
      } });
    }
    function opened(fresh) {
      var BS = D.boss, h = '<div class="zz-ch__result zz-ch__open">';
      h += '<div class="zz-ch__chest' + (fresh ? ' is-pop' : '') + '" aria-hidden="true">' + (BS.type === 'digits' ? '🎁' : '🚪') + '</div>';
      h += story(D.story.outro);
      if (D.story.reward && !kid) h += '<div class="zz-ch__reward zz-ch__reward--teen"><span class="zz-ch__seal" aria-hidden="true">✓</span><p>章節通關！' + (fresh ? '<br><span class="zz-ch__xp">' + gain(50) + '</span>' : '') + '</p></div>';
      else if (D.story.reward) h += '<div class="zz-ch__reward">' + B.img(D.story.reward, 'zz-ch__sticker', '') + '<p>得到章節貼紙！' + (fresh ? '<br><span class="zz-ch__xp">' + gain(50) + '</span>' : '') + '</p></div>';
      h += '<div class="zz-ch__acts"><button type="button" class="zz-btn zz-btn--primary zz-ch__sol">看每一格的詳解</button><button type="button" class="zz-btn zz-ch__share">分享</button><button type="button" class="zz-btn zz-ch__map">回地圖</button></div><div class="zz-ch__solall"></div></div>';
      view.innerHTML = h; top();
      bindChapterShare(view);
      if (fresh && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) root.classList.add('is-party'), setTimeout(function () { root.classList.remove('is-party'); }, 2400);
      view.querySelector('.zz-ch__map').addEventListener('click', home);
      view.querySelector('.zz-ch__sol').addEventListener('click', function () {
        var box = view.querySelector('.zz-ch__solall'), btn = this; btn.disabled = true; box.textContent = '讀取中…';
        fetch(BS.sol).then(function (r) { return r.json(); }).then(function (j) {
          var x = '<ol class="zz-ch__sollist">';
          BS.cards.forEach(function (c, i) { x += '<li><p class="zz-ch__qt">' + esc(c.text) + '</p><p>' + esc(j.sol[i] || '') + '</p></li>'; });
          x += '</ol>';
          if (S.tier === 'challenge' && j.bonus) {
            x += '<div class="zz-ch__q zz-ch__bonus"><p class="zz-ch__cardt">挑戰路線加碼・資優題</p><p class="zz-ch__qt">' + esc(j.bonus.text) + '</p>' + answerBox(j.bonus) + '<div class="zz-ch__fb"></div><div class="zz-ch__solbox"></div></div>';
          }
          box.innerHTML = x;
          var bq = box.querySelector('.zz-ch__bonus');
          if (bq) {
            bindSign(bq);
            var f = bq.querySelector('form'), inp = bq.querySelector('input');
            f.addEventListener('submit', function (ev) {
              ev.preventDefault(); var r = check(j.bonus, inp.value); if (r.bad || !norm(inp.value)) return;
              f.querySelectorAll('input, button').forEach(function (z) { z.disabled = true; });
              var fb = bq.querySelector('.zz-ch__fb'); fb.className = 'zz-ch__fb ' + (r.ok ? 'is-right' : 'is-wrong');
              fb.innerHTML = r.ok ? (kid ? B.react('combo') : '') + '<span>資優題也答對了！' + gain(20) + '</span>' : '<span>答案是 ' + esc(String(j.bonus.ans)) + '，看看兩種想法。</span>';
              bq.querySelector('.zz-ch__solbox').innerHTML = solHTML(j.bonus, 'challenge');
            });
          }
        }, function () { box.textContent = '詳解讀不到，重新整理頁面再試一次。'; btn.disabled = false; });
      });
    }

    home();
  }

  function boot() { document.querySelectorAll('.zz-ch[data-ch]').forEach(start); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
