/* 每日謎題共用：深淺色、GA4（只有訪客同意才送）、台北日期種子、計時、紀錄、分享文字 */
(function () {
  var D = window.DAILY = {};
  D.$ = function (id) { return document.getElementById(id); };
  D.rng = function (seed) { var s = seed >>> 0 || 1; return function () { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) / 16777216; }; };
  // 台北時間的今天：每個人同一天拿到同一題
  D.today = function () {
    var t = new Date(Date.now() + 8 * 3600 * 1000);
    var y = t.getUTCFullYear(), m = t.getUTCMonth() + 1, d = t.getUTCDate();
    return { y: y, m: m, d: d, key: y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d, num: y * 10000 + m * 100 + d, label: m + '/' + d };
  };
  D.dayBefore = function (key) { var p = key.split('-').map(Number), t = new Date(Date.UTC(p[0], p[1] - 1, p[2]) - 86400000); var m = t.getUTCMonth() + 1, d = t.getUTCDate(); return t.getUTCFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d; };
  D.load = function (k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
  D.store = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  D.fmt = function (s) { s = Math.max(0, Math.round(s)); var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; };
  D.theme = function () {
    var b = D.$('themeBtn'); if (!b) return;
    b.onclick = function () { var d = !document.documentElement.classList.contains('dark'); document.documentElement.classList.toggle('dark', d); try { localStorage.setItem('wc-color-theme', d ? 'dark' : 'light'); } catch (e) {} };
  };
  D.ga = function (game) {
    var id = 'G-MWHJ0MNC15', ok = false;
    try { ok = localStorage.getItem('zz-consent') === 'granted' && location.hostname === 'wuzongzhan.github.io'; } catch (e) {}
    if (ok) {
      window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
      gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      gtag('js', new Date()); gtag('config', id);
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.appendChild(s);
    }
    var t0 = Date.now(), sent = false;
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && !sent && ok) { sent = true; gtag('event', 'game_playtime', { game: game, seconds: Math.round((Date.now() - t0) / 1000) }); } });
    return function (name, p) { if (!ok) return; p = p || {}; p.game = game; gtag('event', name, p); };
  };
  // 計時器：切到別的分頁就暫停
  D.timer = function (el) {
    var T = { start: Date.now(), acc: 0, run: true, pen: 0 };
    T.secs = function () { return (T.acc + (T.run ? Date.now() - T.start : 0)) / 1000 + T.pen; };
    T.stop = function () { if (T.run) { T.acc += Date.now() - T.start; T.run = false; } };
    T.go = function () { if (!T.run) { T.start = Date.now(); T.run = true; } };
    setInterval(function () { if (el) el.textContent = D.fmt(T.secs()); }, 250);
    document.addEventListener('visibilitychange', function () { if (document.hidden) T.stop(); else if (!T.done) T.go(); });
    return T;
  };
  // 解完：記錄、連續天數、分享文字
  D.finish = function (o) { // o: {key, name, emoji, secs, hints, daily, dayKey, size}
    var S = D.load(o.key), best = S.best || {}, sk = o.size || 'd';
    var prevBest = best[sk], nb = !o.hints && (prevBest == null || o.secs < prevBest);
    if (!o.hints) best[sk] = nb ? o.secs : prevBest; S.best = best;
    var streak = S.streak || 0;
    if (o.daily) {
      S.done = S.done || {};
      if (!S.done[o.dayKey]) { streak = S.done[D.dayBefore(o.dayKey)] ? streak + 1 : 1; S.streak = streak; S.done[o.dayKey] = { s: Math.round(o.secs), h: o.hints }; }
    }
    D.store(o.key, S);
    var share = '數學腦開發中・每日' + o.name + ' ' + (o.daily ? o.dayLabel : '練習') + '\n' + o.emoji + ' ' + D.fmt(o.secs) + (o.hints ? '（用了 ' + o.hints + ' 次提示）' : '') + '\nhttps://wuzongzhan.github.io' + location.pathname;
    var h = '<h2>解開了！</h2><div class="res"><span>時間</span><span>' + D.fmt(o.secs) + (nb ? '（新紀錄）' : '') + '</span>' +
      '<span>你的最快</span><span>' + (best[sk] != null ? D.fmt(best[sk]) : '—') + '</span>' +
      (o.hints ? '<span>提示</span><span>' + o.hints + ' 次（每次 +30 秒，不算紀錄）</span>' : '') +
      (o.daily ? '<span>連續解題</span><span>' + (S.streak || 1) + ' 天</span>' : '') + '</div>' +
      (o.extra || '') +
      '<button class="big" type="button" id="shareBtn">複製成績，傳給同學比比看</button>' +
      '<button class="big alt" type="button" id="practiceBtn">再玩一題練習題</button>' +
      '<a class="big alt" href="../" style="text-align:center;text-decoration:none">回每日謎題</a>';
    D.$('ovPanel').innerHTML = h; D.$('ov').hidden = false;
    D.$('shareBtn').onclick = function () {
      var b = this;
      function okk() { b.textContent = '複製好了，貼到聊天室就可以'; }
      if (navigator.clipboard) navigator.clipboard.writeText(share).then(okk, function () { prompt('複製這段文字：', share); });
      else prompt('複製這段文字：', share);
    };
    D.$('practiceBtn').onclick = function () { D.$('ov').hidden = true; if (o.onPractice) o.onPractice(); };
  };
})();
