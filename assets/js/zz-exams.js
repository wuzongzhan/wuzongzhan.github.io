/* 考試倒數：每個 [data-exam] 自動挑下一場還沒考完的日期（data/exams.json），算還有幾天。
   official:false 的日期標「預估」；approx 的（學校期末考）標「約」和「依學校而定」。全部考完就把那一格藏起來。 */
(function () {
  var W = '日一二三四五六';
  function d(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function md(x) { return (x.getMonth() + 1) + '/' + x.getDate(); }
  function range(a, b) {
    var s = md(a), e = a.getMonth() === b.getMonth() ? b.getDate() : md(b);
    return a.getTime() === b.getTime() ? s : s + '～' + e;
  }
  function days(a, b) {
    var x = [];
    for (var t = new Date(a); t <= b; t.setDate(t.getDate() + 1)) x.push(W.charAt(t.getDay()));
    return '星期' + x.join('、');
  }
  function next(info, today) {
    for (var i = 0; i < info.dates.length; i++) if (d(info.dates[i].end) >= today) return info.dates[i];
    return null;
  }
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var boxes = document.querySelectorAll('.zz-xc');
  for (var b = 0; b < boxes.length; b++) {
    var box = boxes[b], shown = 0;
    var items = box.querySelectorAll('.zz-xc__item');
    for (var i = 0; i < items.length; i++) {
      var el = items[i], info = JSON.parse(el.getAttribute('data-exam')), x = next(info, today);
      if (!x) { el.hidden = true; continue; }
      var s = d(x.start), e = d(x.end), n = Math.round((s - today) / 86400000);
      el.querySelector('.zz-xc__name').textContent = ' ' + x.label + ' ';
      if (n > 0) el.querySelector('.zz-countdown__days').textContent = n;
      else { el.querySelector('.zz-countdown__label').textContent = x.label + '考試中'; el.querySelector('.zz-countdown__num').textContent = '加油！'; }
      el.querySelector('.zz-xc__when').textContent = s.getFullYear() + '/' + range(s, e) + '（' + days(s, e) + '）' +
        (x.official ? '・' + info.source + '公告' : '・預估日期，以' + info.source + '公告為準');
      shown++;
    }
    var m = box.querySelector('.zz-xc__minor');
    if (m) {
      var mi = JSON.parse(m.getAttribute('data-exam')), y = next(mi, today);
      if (y) {
        var ms = d(y.start), mn = Math.round((ms - today) / 86400000);
        m.textContent = (mn > 0 ? '學校' + y.label + '約 ' + range(ms, d(y.end)) + '，還有 ' + mn + ' 天' : '學校' + y.label + '進行中') + '（依學校而定）';
        shown++;
      } else m.hidden = true;
    }
    if (shown) box.hidden = false;
  }
})();
