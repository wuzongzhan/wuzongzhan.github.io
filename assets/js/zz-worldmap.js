/* 闖關冒險的世界地圖：六角格小島（國小島、國中島、高中島），每個闖關章節是島上一格地標。
   章節清單由 layouts/_shortcodes/world-map.html 從有 {{< chapter >}} 的頁面自動產生，新章節不用改這裡。
   破關紀錄讀 zz-chapter.js 存的 localStorage 'zz-ch-<章節 id>'：密碼鎖打開＝已破關，有做過題＝進行中。
   紀錄只在這台裝置，不送出去。地圖是純 SVG，寬螢幕三島並排，手機改成上下排。 */
(function (root) {
  var SQ3 = Math.sqrt(3), K = 0.58;
  var STAGES = [
    { key: '國小', name: '國小島', flag: '#f06b5b' },
    { key: '國中', name: '國中島', flag: '#4f7fd6' },
    { key: '高中', name: '高中島', flag: '#8a6fd1' }
  ];
  var PAL = { sand: '#f7e4b5', grass: ['#a6d98a', '#9ad27e', '#8fcd7a'], tree: ['#3f8f63', '#4f9a6a', '#5aa874'], round: ['#7cc07a', '#68b56e'] };

  function f(v) { return (Math.round(v * 10) / 10).toString(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255];
    c = c.map(function (v) { return Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)); });
    return '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
  }
  function poly(pts, fill, extra) {
    return '<polygon points="' + pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>';
  }
  function corners(X, Y, h, r) {
    var out = [];
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; out.push([X + r * Math.cos(a), Y + r * Math.sin(a) * K - h]); }
    return out;
  }
  function tile(X, Y, h, top, r, cls) {
    var t = corners(X, Y, h, r), b = corners(X, Y, -6, r), s = '';
    [[0, 1, -0.34], [1, 2, -0.22], [2, 3, -0.08]].forEach(function (e) { s += poly([t[e[0]], t[e[1]], b[e[1]], b[e[0]]], shade(top, e[2])); });
    s += poly(t, top, 'stroke="' + shade(top, -0.12) + '" stroke-width=".8"' + (cls ? ' class="' + cls + '"' : ''));
    s += '<polyline points="' + [t[3], t[4], t[5]].map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.4"/>';
    return s;
  }
  function coneTree(x, y, s, c) {
    return '<ellipse cx="' + f(x + 4) + '" cy="' + f(y + 2) + '" rx="' + f(9 * s) + '" ry="' + f(3.5 * s) + '" fill="#1d3b4a" opacity=".2"/>' +
      '<rect x="' + f(x - 1.5 * s) + '" y="' + f(y - 6 * s) + '" width="' + f(3 * s) + '" height="' + f(7 * s) + '" fill="#8a5a44"/>' +
      poly([[x - 9 * s, y - 5 * s], [x, y - 30 * s], [x, y - 5 * s]], shade(c, 0.12)) + poly([[x, y - 30 * s], [x + 9 * s, y - 5 * s], [x, y - 5 * s]], shade(c, -0.2));
  }
  function roundTree(x, y, s, c) {
    var cy = y - 17 * s, r = 10 * s, p = [];
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 + Math.PI / 8; p.push([x + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return '<ellipse cx="' + f(x + 4) + '" cy="' + f(y + 2) + '" rx="' + f(10 * s) + '" ry="' + f(4 * s) + '" fill="#1d3b4a" opacity=".2"/>' +
      '<rect x="' + f(x - 1.5 * s) + '" y="' + f(y - 8 * s) + '" width="' + f(3 * s) + '" height="' + f(9 * s) + '" fill="#8a5a44"/>' +
      poly(p, c) + poly([p[3], p[4], p[5], p[6], [x, cy]], shade(c, 0.18)) + poly([p[0], p[1], p[2], [x, cy]], shade(c, -0.2));
  }
  /* 地標：小房子＋旗子。已破關：金色旗子和星星、地面發光。 */
  function landmark(x, y, color, state) {
    var w = 15, ax = w * 0.87, ay = w * 0.5 * K * 1.7, h = 18, rh = 10, s = '';
    var F = [x, y], R = [x + ax, y - ay], L = [x - ax, y - ay], B = [x, y - 2 * ay];
    function up(p, k) { return [p[0], p[1] - (k == null ? h : k)]; }
    s += poly([F, R, up(R), up(F)], shade('#fff4e4', -0.28)) + poly([F, L, up(L), up(F)], '#fff4e4');
    var ml = [(F[0] + L[0]) / 2, (F[1] + L[1]) / 2 - h - rh], mr = [(R[0] + B[0]) / 2, (R[1] + B[1]) / 2 - h - rh];
    s += poly([up(F), up(L), ml], shade('#fff4e4', 0.1)) + poly([up(F), ml, mr, up(R)], shade(color, -0.15)) + poly([up(L), ml, mr, up(B)], shade(color, 0.1));
    var wx = (F[0] + L[0]) / 2, wy = (F[1] + L[1]) / 2;
    s += poly([[wx - 2.5, wy - 6], [wx + 2.5, wy - 7.5], [wx + 2.5, wy - 13.5], [wx - 2.5, wy - 12]], state === 'new' ? '#c9d3e0' : '#ffd97a');
    var fx = x + ax + 4, fy = y - ay - 2, fc = state === 'done' ? '#f2b630' : color;
    s += '<rect x="' + f(fx - 1) + '" y="' + f(fy - 44) + '" width="2" height="44" fill="#5c5470"/>';
    s += '<path class="zz-wm__flag" d="M' + f(fx + 1) + ',' + f(fy - 44) + ' q9,3 18,0 v12 q-9,3 -18,0Z" fill="' + fc + '"/>';
    if (state === 'done') s += '<path d="M' + f(fx + 10) + ',' + f(fy - 42.5) + ' l1.6,3.4 3.7,.4 -2.8,2.5 .8,3.6 -3.3,-1.9 -3.3,1.9 .8,-3.6 -2.8,-2.5 3.7,-.4Z" fill="#fff"/>';
    if (state === 'go') s += '<circle cx="' + f(fx + 10) + '" cy="' + f(fy - 38) + '" r="2.6" fill="#fff"/>';
    return s;
  }

  function hexXY(q, r, R) { return [1.5 * R * q, SQ3 * R * (r + q / 2)]; }
  function hdist(q, r) { return (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2; }
  function ring(d) {
    var dirs = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]], out = [], q = -d, r = d; /* 從左下開始走一圈 */
    if (d === 0) return [[0, 0]];
    for (var i = 0; i < 6; i++) for (var j = 0; j < d; j++) { out.push([q, r]); q += dirs[i][0]; r += dirs[i][1]; }
    return out;
  }

  function island(cx, cy, rad, R, chapters, stage, seed, rows) {
    var rnd = rng(seed), cells = [], set = {}, i;
    for (var q = -rad - 1; q <= rad + 1; q++) for (var r = -rad - 1; r <= rad + 1; r++) {
      var d = hdist(q, r);
      if (d <= rad - 1 || (d === rad && rnd() < 0.82) || (d === rad + 1 && rnd() < 0.06)) { cells.push([q, r]); set[q + ',' + r] = 1; }
    }
    /* 地標放在內圈：照畫面上的角度，從左邊開始順時針排 */
    var ringD = Math.max(1, rad - 1), rc = ring(ringD).map(function (c) {
      var p = hexXY(c[0], c[1], R), a = Math.atan2(p[1] * K, p[0]) * 180 / Math.PI;
      return { c: c, key: ((a - 180) % 360 + 360) % 360 };
    }).sort(function (a, b) { return a.key - b.key; });
    var spots = {}, n = chapters.length;
    for (i = 0; i < n; i++) {
      var c = rc[Math.floor(i * rc.length / n + rc.length / n / 2) % rc.length].c;
      spots[c[0] + ',' + c[1]] = i;
      if (!set[c[0] + ',' + c[1]]) { cells.push(c); set[c[0] + ',' + c[1]] = 1; }
    }
    var under = '', items = [], pos = [];
    cells.forEach(function (c) {
      var p = hexXY(c[0], c[1], R), X = cx + p[0], Y = cy + p[1] * K;
      under += poly(corners(X + 14, Y + 14, 0, R * 1.15), '#1d4a63', 'opacity=".22"');
      under += poly(corners(X, Y, -3, R * 1.14), '#fff', 'opacity=".75"');
    });
    cells.forEach(function (c) {
      var p = hexXY(c[0], c[1], R), X = cx + p[0], Y = cy + p[1] * K, d = hdist(c[0], c[1]);
      var k = c[0] + ',' + c[1], idx = spots[k], isSpot = idx != null;
      var edge = d >= rad;
      var h = edge && !isSpot ? 6 : 12 + (rad - d) * 3 + (rnd() < 0.3 ? 3 : 0);
      var top = edge && !isSpot ? PAL.sand : PAL.grass[Math.floor(rnd() * 3)], svg = '';
      if (isSpot) {
        var ch = chapters[idx];
        h = 20; top = ch.state === 'done' ? '#ffd66b' : '#e9f6dc';
        svg += tile(X, Y, h, top, R, ch.state === 'done' ? 'zz-wm__glow' : '');
        svg += landmark(X - 2, Y - h + 6, stage.flag, ch.state);
        pos[idx] = [X, Y - h];
      } else {
        svg += tile(X, Y, h, top, R);
        if (!edge && rnd() < 0.5) {
          var ox = (rnd() - 0.5) * R * 0.5, s = 0.8 + rnd() * 0.3;
          svg += rnd() < 0.55 ? coneTree(X + ox, Y - h, s, PAL.tree[Math.floor(rnd() * 3)]) : roundTree(X + ox, Y - h, s, PAL.round[Math.floor(rnd() * 2)]);
        }
      }
      items.push([Y, svg]);
    });
    items.sort(function (a, b) { return a[0] - b[0]; });
    /* 章節之間的小路 */
    var trail = '';
    for (i = 0; i + 1 < pos.length; i++) {
      var a = pos[i], b = pos[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 6;
      trail += '<path d="M' + f(a[0]) + ',' + f(a[1] + 6) + ' Q' + f(mx) + ',' + f(my + 10) + ' ' + f(b[0]) + ',' + f(b[1] + 6) + '" fill="none" stroke="#fffaf0" stroke-width="3.2" stroke-dasharray="1 8" stroke-linecap="round"/>';
    }
    /* 標籤：地標下面的白色膠囊，點地標或標籤都會進章節 */
    var links = '', fs = rows ? 22 : 18, sub = rows ? 15 : 13;
    chapters.forEach(function (ch, j) {
      var p = pos[j], w = Math.max(ch.place.length * fs + 26, 64), lx = p[0], ly = p[1] + 26;
      var label = ch.grade + ' ' + ch.place + (ch.state === 'done' ? '（已破關）' : ch.state === 'go' ? '（進行中）' : '');
      links += '<a class="zz-wm__spot zz-wm__spot--' + ch.state + '" href="' + esc(ch.url) + '" aria-label="' + esc(label) + '">' +
        '<title>' + esc(label + '：' + ch.unit) + '</title>' +
        '<ellipse cx="' + f(p[0]) + '" cy="' + f(p[1] - 6) + '" rx="' + f(R * 0.95) + '" ry="' + f(R * 0.95) + '" fill="transparent"/>' +
        '<rect x="' + f(lx - w / 2 + 2) + '" y="' + f(ly + 3) + '" width="' + f(w) + '" height="' + f(fs + sub + 16) + '" rx="' + f((fs + sub + 16) / 2) + '" fill="#1d4a63" opacity=".18"/>' +
        '<rect class="zz-wm__pill" x="' + f(lx - w / 2) + '" y="' + f(ly) + '" width="' + f(w) + '" height="' + f(fs + sub + 16) + '" rx="' + f((fs + sub + 16) / 2) + '" fill="' + (ch.state === 'done' ? '#fff6d6' : '#fffdf8') + '"' + (ch.state === 'done' ? ' stroke="#f2b630" stroke-width="2"' : '') + '/>' +
        '<text x="' + f(lx) + '" y="' + f(ly + fs + 4) + '" class="zz-wm__nm" font-size="' + fs + '">' + esc(ch.place) + '</text>' +
        '<text x="' + f(lx) + '" y="' + f(ly + fs + sub + 8) + '" class="zz-wm__sb" font-size="' + sub + '">' + esc(ch.grade) + (ch.state === 'done' ? ' ★ 已破關' : ch.state === 'go' ? ' · 進行中' : '') + '</text></a>';
      /* 這一格有小遊戲：標籤下面再掛一個小膠囊（data/games.json） */
      if (ch.game) {
        /* 有星星的小遊戲（例如謎之島）在入口顯示這台裝置的最高總星數 */
        var gs = null; try { gs = ch.game.id ? localStorage.getItem('zz-game-' + ch.game.id + '-stars') : null; } catch (e) {}
        var gt = '小遊戲：' + ch.game.name + (gs ? ' ★' + gs : ''), gw = gt.length * sub + 24, gy = ly + fs + sub + 22, gh = sub + 14;
        links += '<a class="zz-wm__game" href="' + esc(ch.game.url) + '" aria-label="' + esc(gt) + '"><title>' + esc(gt) + '</title>' +
          '<rect x="' + f(lx - gw / 2) + '" y="' + f(gy) + '" width="' + f(gw) + '" height="' + f(gh) + '" rx="' + f(gh / 2) + '" fill="' + stage.flag + '"/>' +
          '<text x="' + f(lx) + '" y="' + f(gy + gh / 2 + sub * 0.36) + '" class="zz-wm__gm" font-size="' + sub + '">' + esc(gt) + '</text></a>';
      }
    });
    /* 島名 */
    var nm = stage.name + ' · ' + chapters.length + ' 章', tw = nm.length * (rows ? 18 : 15) + 30, ty = cy - (rad + 1) * SQ3 * R * K - (rows ? 70 : 62);
    var head = '<g class="zz-wm__isle-name"><rect x="' + f(cx - tw / 2) + '" y="' + f(ty) + '" width="' + f(tw) + '" height="' + (rows ? 36 : 32) + '" rx="' + (rows ? 18 : 16) + '" fill="' + stage.flag + '"/>' +
      '<text x="' + f(cx) + '" y="' + f(ty + (rows ? 24 : 21.5)) + '" class="zz-wm__isle" font-size="' + (rows ? 18 : 15) + '">' + esc(nm) + '</text></g>';
    var bottom = Math.max.apply(null, pos.map(function (p, j) { return p[1] + (chapters[j].game ? sub + 20 : 0); }).concat([cy + (rad + 1) * SQ3 * R * K])) + fs + sub + 40;
    return { svg: '<g opacity=".9">' + under + '</g>' + items.map(function (t) { return t[1]; }).join('') + trail + links + head, top: ty, bottom: bottom, center: [cx, cy] };
  }

  function waves(W, H, seed) {
    var rnd = rng(seed), s = '';
    for (var i = 0; i < Math.round(W * H / 22000); i++) {
      var x = rnd() * W, y = rnd() * H;
      s += '<path class="zz-wm__wave" style="animation-delay:-' + f(rnd() * 5) + 's" d="M' + f(x) + ',' + f(y) + ' l8,-4 l8,4" stroke="#fff" stroke-width="2" fill="none" stroke-linejoin="round" opacity=".5"/>';
    }
    return s;
  }

  /* 主程式：groups = [[國小章節…],[國中…],[高中…]]，每個章節 {id, place, grade, unit, url, state, game?} */
  function build(chs, rows) {
    var groups = STAGES.map(function (st) { return chs.filter(function (c) { return c.stage === st.key; }); });
    var R = rows ? 25 : 30, W = rows ? 640 : 1720, out = [], i, y = 0;
    var radOf = function (n) { return (n > 6 ? 5 : 4) + (rows ? 1 : 0); };
    var live = [];
    for (i = 0; i < 3; i++) if (groups[i].length) live.push(i);
    if (rows) {
      y = 40;
      live.forEach(function (gi, k) {
        var rad = radOf(groups[gi].length), half = (rad + 1) * SQ3 * R * K;
        var cy = y + half + 64;
        var isl = island(W / 2, cy, rad, R, groups[gi], STAGES[gi], 11 + gi * 17, true);
        out.push(isl); y = isl.bottom + 30;
      });
    } else {
      var xs = live.length === 3 ? [280, 860, 1440] : live.length === 2 ? [560, 1160] : [860];
      live.forEach(function (gi, k) {
        var rad = radOf(groups[gi].length), cy = 36 + 62 + (rad + 1) * SQ3 * R * K + (k === 1 ? 30 : 0);
        out.push(island(xs[k], cy, rad, R, groups[gi], STAGES[gi], 11 + gi * 17, false));
      });
      y = Math.max.apply(null, out.map(function (o) { return o.bottom; })) + 20;
    }
    var H = Math.ceil(y);
    var lanes = '';
    for (i = 0; i + 1 < out.length; i++) {
      var a = out[i].center, b = out[i + 1].center, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var ax = a[0] + (b[0] - a[0]) * 0.3, ay = a[1] + (b[1] - a[1]) * 0.3, bx = a[0] + (b[0] - a[0]) * 0.7, by = a[1] + (b[1] - a[1]) * 0.7;
      lanes += '<path d="M' + f(ax) + ',' + f(ay) + ' Q' + f(mx + (rows ? 120 : 0)) + ',' + f(my + (rows ? 0 : 70)) + ' ' + f(bx) + ',' + f(by) + '" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 11" stroke-linecap="round" opacity=".8"/>';
    }
    var boatX = rows ? W - 70 : 570, boatY = rows ? (out.length > 1 ? (out[0].bottom + out[1].top) / 2 + 20 : 60) : H - 60;
    var boat = '<g class="zz-wm__bob"><ellipse cx="' + (boatX + 4) + '" cy="' + (boatY + 5) + '" rx="26" ry="5" fill="#1d3b4a" opacity=".2"/>' +
      poly([[boatX - 24, boatY - 4], [boatX + 22, boatY - 10], [boatX + 16, boatY + 2], [boatX - 18, boatY + 6]], '#e8836b') +
      '<rect x="' + (boatX - 1) + '" y="' + (boatY - 46) + '" width="2.4" height="40" fill="#6b4a3a"/>' +
      poly([[boatX + 1.5, boatY - 44], [boatX + 22, boatY - 12], [boatX + 1.5, boatY - 12]], '#fff') + poly([[boatX - 1, boatY - 38], [boatX - 18, boatY - 12], [boatX - 1, boatY - 12]], '#e9eef5') + '</g>';
    var done = chs.filter(function (c) { return c.state === 'done'; }).length;
    return '<svg class="zz-wm__svg" viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="闖關世界地圖：' + chs.length + ' 個章節，已破關 ' + done + ' 章">' +
      '<defs><linearGradient id="zz-wm-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8e3ec"/><stop offset=".6" stop-color="#84cde1"/><stop offset="1" stop-color="#66b7d6"/></linearGradient>' +
      '<radialGradient id="zz-wm-sun" cx=".15" cy="0" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#zz-wm-sea)"/><rect width="' + W + '" height="' + H + '" fill="url(#zz-wm-sun)"/>' +
      waves(W, H, 7) + lanes + out.map(function (o) { return o.svg; }).join('') + boat + '</svg>';
  }

  function stateOf(id) {
    try {
      var s = JSON.parse(localStorage.getItem('zz-ch-' + id) || 'null');
      if (!s) return 'new';
      if (s.boss && s.boss.open) return 'done';
      return s.done && Object.keys(s.done).length ? 'go' : 'new';
    } catch (e) { return 'new'; }
  }

  function mount(el) {
    var raw = el.querySelector('script[type="application/json"]'), box = el.querySelector('.zz-wm__map');
    if (!raw || !box) return;
    var list = JSON.parse(raw.textContent), mode = null;
    list.forEach(function (c) { c.state = stateOf(c.id); });
    var done = list.filter(function (c) { return c.state === 'done'; }).length, go = list.filter(function (c) { return c.state === 'go'; }).length;
    var stat = el.querySelector('.zz-wm__stat');
    if (stat) stat.textContent = done ? '這台裝置已破關 ' + done + ' / ' + list.length + ' 章' + (go ? '，' + go + ' 章進行中' : '') : go ? go + ' 章進行中，打開密碼鎖就會插上金旗' : '還沒有破關紀錄，點一格地標開始第一章';
    function draw() {
      var rows = box.clientWidth < 1000;
      if (rows === mode) return;
      mode = rows; box.innerHTML = build(list, rows);
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(box); else window.addEventListener('resize', draw);
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { build: build };
  if (typeof document !== 'undefined') {
    var go = function () { Array.prototype.forEach.call(document.querySelectorAll('.zz-wm'), mount); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})(this);
