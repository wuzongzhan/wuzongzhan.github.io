// 題庫自動檢查：答案資料、附圖、公式符號、重複題、闖關章節的答案；加上 --links <資料夾> 時檢查建置後網站的站內連結。
// 用法：node scripts/verify-content.mjs            （檢查題庫）
//       node scripts/verify-content.mjs --links public （檢查 hugo 建置結果）
// 有任何錯誤就以代碼 1 結束，GitHub Actions 會顯示失敗。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const errors = [];
const warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(read(p));

function finish(label) {
  for (const w of warns) console.log('注意  ' + w);
  for (const e of errors) console.log('錯誤  ' + e);
  console.log(`${label}：${errors.length} 個錯誤、${warns.length} 個注意`);
  process.exit(errors.length ? 1 : 0);
}

// ---------- 站內連結 ----------
const li = process.argv.indexOf('--links');
if (li > 0) {
  const site = path.resolve(process.argv[li + 1] || 'public');
  const files = [];
  (function walk(d) {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) walk(p);
      else if (f.name.endsWith('.html')) files.push(p);
    }
  })(site);
  const seen = new Set();
  for (const f of files) {
    const html = fs.readFileSync(f, 'utf8');
    for (const m of html.matchAll(/\s(?:href|src)=["']?([^"'\s>]+)/g)) {
      let u = m[1];
      if (!u.startsWith('/') || u.startsWith('//')) continue;
      u = u.split('#')[0].split('?')[0];
      if (!u || seen.has(u)) continue;
      seen.add(u);
      let p = path.join(site, decodeURIComponent(u));
      const ok = fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html')));
      if (!ok) err(`站內連結找不到：${u}（出現在 ${path.relative(site, f)}）`);
    }
  }
  console.log(`檢查了 ${files.length} 個頁面、${seen.size} 個站內連結`);
  // 護欄測試（2026-12-22）：CI 的 --links 步驟順便跑四道文字掃描，FAIL 擋合併。
  // 不直接改 workflow（整合權限不允許），改掛在既有檢查入口。
  try {
    const { execFileSync } = await import('node:child_process');
    execFileSync(process.execPath, [path.join(ROOT, 'scripts/guardrails.mjs'), site], { stdio: 'inherit' });
  } catch { err('護欄測試 FAIL（見上方輸出）'); }
  finish('站內連結檢查');
}

// ---------- 用網站自己的對答案程式 ----------
const noop = () => {};
const doc = { addEventListener: noop, querySelectorAll: () => [], querySelector: () => null, readyState: 'complete' };
const win = { addEventListener: noop, innerHeight: 800 };
win.window = win; win.document = doc;
vm.runInContext(read('assets/js/zz-answer.js'), vm.createContext({
  window: win, document: doc, localStorage: { getItem: () => null, setItem: noop }, CustomEvent: function () {}, console,
}));
const check = win.ZZAns.check;

const answers = json('data/answers.json');
const FIGS = 'assets/figs';
const usedPics = new Set();
function needPic(name, where) {
  usedPics.add(name);
  if (!fs.existsSync(path.join(ROOT, FIGS, name + '.svg'))) err(`${where}：找不到附圖 ${FIGS}/${name}.svg`);
}

// 把題目文字裡的 LaTeX 換成算式，抓出所有可能的數值，用來比對答案資料
function latexToPlain(s) {
  let t = s.replace(/\\dfrac|\\tfrac/g, '\\frac');
  t = t.replace(/\\frac(\d)(\d)/g, '\\frac{$1}{$2}').replace(/\\frac\{([^{}]*)\}(\d)/g, '\\frac{$1}{$2}').replace(/\\frac(\d)\{/g, '\\frac{$1}{');
  for (let k = 0; k < 4; k++) t = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
  t = t.replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)').replace(/\\sqrt(\d+)/g, 'sqrt($1)');
  t = t.replace(/\\pi/g, 'pi').replace(/\\times|\\cdot/g, '*').replace(/\\div/g, '/');
  t = t.replace(/\^\\circ|\\circ|°/g, '').replace(/\\,|\;|\\!|\\ /g, '').replace(/\\(left|right)/g, '');
  t = t.replace(/\{,\}/g, '').replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
  t = t.replace(/[{}$]/g, ' ').replace(/−/g, '-').replace(/\\pm/g, '±');
  return t;
}
function numsIn(text) {
  const t = latexToPlain(text);
  const out = [];
  for (const m of t.matchAll(/[-+]?(?:\d+\s*)?(?:sqrt\([^)]*\)|\(\([^()]*\)\/\([^()]*\)\)|\d+(?:\.\d+)?)(?:\s*(?:sqrt\([^)]*\)|pi))?/g)) {
    const v = m[0].replace(/\s+/g, '');
    out.push(v);
    if (/±\s*$/.test(t.slice(0, m.index))) out.push('-' + v.replace(/^\+/, ''));
  }
  return out;
}

const keys = new Set();
const qText = new Map();
let nProblems = 0;
for (const fn of ['elem', 'yiti', 'comp']) {
  const data = json(`data/${fn}.json`);
  for (const set of data) {
    for (const p of set.problems) {
      nProblems++;
      const key = `${set.id}-q${p.no}`;
      const where = `${fn}.json ${key}`;
      if (keys.has(key)) err(`${where}：題號重複`);
      keys.add(key);
      for (const f of ['q', 'answer', 'methods']) if (!p[f] || (Array.isArray(p[f]) && !p[f].length)) err(`${where}：缺少 ${f}`);
      const norm = (p.q || '').replace(/\s+/g, '');
      if (qText.has(norm)) err(`${where}：題目和 ${qText.get(norm)} 一模一樣`);
      qText.set(norm, key);

      // 公式符號 $ 要成對
      const texts = [['題目', p.q], ['答案', p.answer], ['驗算', p.check], ['想一想', p.think], ['陷阱', p.trap]];
      (p.methods || []).forEach((m, i) => { texts.push([`解法 ${i + 1} 標題`, m.title], [`解法 ${i + 1}`, m.body]); });
      (p.choices || []).forEach((c, i) => texts.push([`選項 ${i + 1}`, typeof c === 'string' ? c : JSON.stringify(c)]));
      for (const [lab, t] of texts) {
        if (typeof t !== 'string') continue;
        const n = (t.replace(/\\\$/g, '').match(/\$/g) || []).length;
        if (n % 2) err(`${where}：${lab} 的 $ 沒有成對（${n} 個），公式會顯示錯`);
        if ((t.match(/\{/g) || []).length !== (t.match(/\}/g) || []).length) err(`${where}：${lab} 的大括號 { } 數量不一樣`);
      }

      // 附圖
      if (p.pic) needPic(p.pic, where);
      for (const fg of p.figs || []) if (!fs.existsSync(path.join(ROOT, 'static', fg))) err(`${where}：找不到原卷圖 static${fg}`);
      (p.methods || []).forEach((m, i) => { if (m.pic) needPic(m.pic, `${where} 解法 ${i + 1}`); });

      // 答案資料
      const a = answers[key];
      if (!a) { err(`${where}：data/answers.json 沒有這題的答案`); continue; }
      if (a.multi) {
        const n = (p.choices || []).length;
        const ls = String(a.choice || '');
        if (n < 4) err(`${where}：多選題選項少於 4 個`);
        else if (!ls || [...ls].some((c) => 'ABCDE'.indexOf(c) < 0 || 'ABCDE'.indexOf(c) >= n) || [...ls].sort().join('') !== ls || new Set(ls).size !== ls.length) err(`${where}：多選答案 ${ls} 不對`);
        else if ([...ls].some((c) => !(p.answer || '').includes(`(${c})`))) err(`${where}：多選答案 ${ls} 和答案文字「${p.answer}」對不上`);
        continue;
      }
      if (a.choice !== undefined) {
        const n = (p.choices || []).length;
        const idx = 'ABCDE'.indexOf(a.choice);
        if (!n) err(`${where}：答案是選項 ${a.choice}，但題目沒有 choices`);
        else if (idx < 0 || idx >= n) err(`${where}：答案選項 ${a.choice} 超出 ${n} 個選項`);
        else {
          const opt = String(p.choices[idx]);
          const hit = numsIn(p.answer || '').some((c) => check({ parts: [{ acc: [opt] }] }, [c])) || (p.answer || '').includes(opt);
          if (!hit) err(`${where}：答案選項 ${a.choice}（${opt}）和答案文字「${p.answer}」對不上`);
        }
        continue;
      }
      const parts = a.parts || [];
      if (!parts.length) { err(`${where}：答案資料沒有 parts`); continue; }
      if (parts.some((pt) => !(pt.acc || []).length || pt.acc.some((x) => !String(x).trim()))) { err(`${where}：有空的標準答案`); continue; }
      // 1) 標準答案自己要能通過網站的對答案程式；同一格的每個寫法都要互相等價
      const base = parts.map((pt) => pt.acc[0]);
      if (!check(a, base)) err(`${where}：標準答案 ${JSON.stringify(base)} 自己就對不上（網站會判錯）`);
      parts.forEach((pt, k) => pt.acc.forEach((alt) => {
        const v = base.slice(); v[k] = alt;
        if (!check(a, v)) err(`${where}：第 ${k + 1} 格的寫法「${alt}」會被判錯`);
        if ((pt.type || 'auto') === 'auto' && !check({ parts: [{ acc: [pt.acc[0]] }] }, [alt])) err(`${where}：第 ${k + 1} 格「${alt}」和「${pt.acc[0]}」不相等`);
      }));
      if (a.unordered && parts.length > 1 && !check(a, base.slice().reverse())) err(`${where}：設成順序不拘，但倒過來填會被判錯`);
      for (const w of a.whole || []) if (!check(a, [w].concat(Array(parts.length - 1).fill('')))) err(`${where}：整格寫法「${w}」會被判錯`);
      // 2) 標準答案要跟題目的「答案」文字一致（數值答案）
      const cands = numsIn(p.answer || '');
      parts.forEach((pt, k) => {
        if ((pt.type || 'auto') !== 'auto') return;
        const acc = pt.acc[0];
        const hit = cands.some((c) => check({ parts: [{ acc: [acc] }] }, [c])) ||
          (acc.includes(':') && (p.answer || '').replace(/\s/g, '').includes(acc.replace(/\s/g, '')));
        if (!hit) err(`${where}：第 ${k + 1} 格標準答案「${acc}」在答案文字「${p.answer}」裡找不到相同的數值`);
      });
    }
  }
}
for (const k of Object.keys(answers)) if (!keys.has(k)) err(`data/answers.json 的 ${k} 沒有對應的題目`);

// 題庫標籤：每題要有單元和解法標籤，題目頁和標籤頁才會完整（缺了只提醒，不擋上線）
const ptags = json('data/problem_tags.json');
const vocab = new Set(ptags['_解法'] || []);
for (const k of keys) {
  const t = ptags[k];
  if (!t) { warn(`${k}：data/problem_tags.json 沒有這題的單元和解法標籤（題目頁會先用題組範圍當單元）`); continue; }
  if (!t.unit) warn(`${k}：problem_tags 沒有 unit`);
  for (const m of t.methods || []) if (!vocab.has(m)) warn(`${k}：解法標籤「${m}」不在 _解法 清單裡`);
  if (t.level !== undefined && !['基礎', '標準', '挑戰'].includes(t.level)) err(`${k}：難度 level 只能是 基礎、標準、挑戰`);
  if (t.past !== undefined) {
    const pastExams = ['會考', '學測', '分科', 'AMC 8', 'AMC 10A', 'AMC 10B', 'AMC 12A', 'AMC 12B', '段考'];
    if (!Array.isArray(t.past) || !t.past.length) err(`${k}：past 要是非空清單`);
    else {
      const seenPast = new Set();
      for (const m of t.past) {
        if (!m || typeof m !== 'object') { err(`${k}：past 項目格式不對`); continue; }
        if (!pastExams.includes(m.exam)) err(`${k}：past exam「${m.exam}」不對，只能是 ${pastExams.join('、')}`);
        if (!String(m.no ?? '').trim()) err(`${k}：past no 不能空`);
        if (['會考', '學測', '分科'].includes(m.exam) && !/^\d{3}$/.test(String(m.year ?? ''))) err(`${k}：past ${m.exam} year「${m.year}」要是 3 位數民國年（例如 113）`);
        if (String(m.exam).startsWith('AMC') && !/^\d{4}$/.test(String(m.year ?? ''))) err(`${k}：past ${m.exam} year「${m.year}」要是 4 位數西元年（例如 2024）`);
        if (m.exam === '段考' && m.year !== undefined) err(`${k}：past 段考不寫 year`);
        const dupKey = `${m.exam}|${m.year ?? ''}|${m.no ?? ''}`;
        if (seenPast.has(dupKey)) err(`${k}：past 有重複項目 ${dupKey}`);
        seenPast.add(dupKey);
      }
    }
  }
}
for (const k of Object.keys(ptags)) if (!k.startsWith('_') && !keys.has(k)) warn(`data/problem_tags.json 的 ${k} 沒有對應的題目`);

// 國小版本單元表：每個單元連到題庫的單元，題庫那個單元至少要有 10 題（不夠只提醒）
const unitCount = {};
for (const k of keys) { const t = ptags[k]; if (!t || !t.unit) continue; const g = (k.match(/^g\d+/) || [''])[0]; if (g) unitCount[g + '|' + t.unit] = (unitCount[g + '|' + t.unit] || 0) + 1; }
const shortUnits = new Set();
for (const v of json('data/elem_units.json')) for (const s of v.sems) for (const u of s.units) {
  if (!u.bank || !u.bank.length) { warn(`elem_units.json ${v.name}${s.name}「${u.n}」沒有連到題庫單元`); continue; }
  for (const b of u.bank) { const n = unitCount[b.g + '|' + b.u] || 0; if (n < 10) shortUnits.add(`${b.g} ${b.u}（${n} 題）`); }
}
for (const x of shortUnits) warn(`題庫單元 ${x} 不到 10 題，版本單元表連過去的題目不夠`);

// 重點整理卡與首頁、頁面裡用到的附圖
for (const c of json('data/notes.json')) if (c.pic) needPic(c.pic, `notes.json ${c.id}`);

// 側欄小框（數學史小故事 stories.json、這個數學用在哪 uses.json）：對應的單元卡要存在，有全文頁的頁要存在，框內展開的要有內文和出處
{
  const noteIds = new Set(json('data/notes.json').map((c) => c.id));
  const ids = new Set();
  for (const file of ['data/stories.json', 'data/uses.json']) {
    if (!fs.existsSync(path.join(ROOT, file))) continue;
    const perUnit = new Map();
    for (const s of json(file).list) {
      const tag = `${path.basename(file)} ${s.id}`;
      if (ids.has(s.id)) err(`${tag} 的 id 重複`);
      ids.add(s.id);
      for (const u of s.units) {
        if (!noteIds.has(u)) err(`${tag} 對應的單元卡 ${u} 不在 notes.json`);
        if (perUnit.has(u)) err(`${tag} 和 ${perUnit.get(u)} 掛在同一張卡 ${u}，一張卡每種小框只放一個`);
        perUnit.set(u, s.id);
      }
      if (s.page) {
        const md = path.join('content', s.page.replace(/\/$/, '') + '.md');
        if (!fs.existsSync(path.join(ROOT, md))) err(`${tag} 的全文頁 ${md} 不存在`);
      } else {
        if (!s.body) err(`${tag} 沒有 page，就要有 body（框裡展開的內文）`);
        if (!Array.isArray(s.src) || !s.src.length) err(`${tag} 沒有出處 src`);
        for (const x of s.src || []) if (!x.t || !/^https:\/\//.test(x.u || '')) err(`${tag} 的出處要有名稱和 https 網址`);
      }
      if (!s.title || !s.title.includes('：')) err(`${tag} 的 title 要寫成「主題：一句話」`);
      if (!s.hook || s.hook.length > 80) err(`${tag} 的 hook 要有，而且不超過 80 字`);
      if (!s.q || s.q.length > 24) err(`${tag} 的 q（大字問題）要有，而且不超過 24 字，手機才放得下`);
      if (s.pic) needPic(s.pic, tag);
    }
  }
}
(function walk(d) {
  for (const f of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.md')) {
      const t = read(p);
      for (const m of t.matchAll(/pic="([^"]+)"/g)) needPic(m[1], p);
      for (const m of t.matchAll(/^\s*-?\s*pic:\s*["']?([\w-]+)["']?\s*$/gm)) needPic(m[1], p);
    }
  }
})('content');

// 闖關章節（data/chapters/*.json）：每題的答案用 calc 算式重算一次、選項、觀念卡、附圖、密碼表
const F = (n) => { const r = []; for (let i = 1; i <= n; i++) if (n % i === 0) r.push(i); return r; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
let nCh = 0, nChQ = 0;
const chDir = path.join(ROOT, 'data/chapters');
for (const f of fs.existsSync(chDir) ? fs.readdirSync(chDir).filter((x) => x.endsWith('.json')) : []) {
  nCh++;
  const C = json('data/chapters/' + f);
  const at = (w) => `chapters/${f} ${w}`;
  for (const k of ['id', 'unit', 'title', 'guide', 'salt', 'story', 'cards', 'placement', 'routes', 'boss']) if (!C[k]) err(at(`缺少 ${k}`));
  if (!C.cards || !C.routes || !C.boss || !C.placement) continue;
  for (const [k, c] of Object.entries(C.cards)) { if (!c.title || !c.body) err(at(`觀念卡 ${k} 缺少標題或內容`)); if (c.fig) needPic(c.fig, at(`觀念卡 ${k}`)); }
  const ids = new Set();
  const q1 = (q, w, needSol) => {
    nChQ++;
    if (!q.text) err(at(`${w} 沒有題目`));
    if (q.id) { if (ids.has(q.id)) err(at(`${w} 題號 ${q.id} 重複`)); ids.add(q.id); }
    if (q.fig) needPic(q.fig, at(w));
    if (q.card && !C.cards[q.card]) err(at(`${w} 的觀念卡 ${q.card} 不存在`));
    if (q.choices) {
      if (!q.choices.includes(q.ans)) err(at(`${w} 的答案「${q.ans}」不在選項裡`));
      if (new Set(q.choices).size !== q.choices.length) err(at(`${w} 有重複的選項`));
    } else {
      if (!Number.isInteger(q.ans)) err(at(`${w} 的答案 ${q.ans} 不是整數（網站只收整數）`));
      if (!q.calc) err(at(`${w} 沒有 calc 算式，答案沒辦法自動驗算`));
      else {
        let v;
        try { v = vm.runInNewContext(q.calc, { F, gcd, Math, Set, Array }); } catch (e) { err(at(`${w} 的 calc 算不出來：${e.message}`)); }
        if (v !== undefined && v !== q.ans) err(at(`${w} 的答案寫 ${q.ans}，calc 算出來是 ${v}`));
      }
    }
    if (needSol && !(q.sol || []).length) err(at(`${w} 沒有解法`));
  };
  for (const k of ['mid', 'hard', 'easy']) {
    const L = C.placement[k] || [];
    if (L.length !== 3) err(at(`起點測驗 ${k} 要剛好 3 題，現在 ${L.length} 題`));
    L.forEach((q, i) => q1(q, `起點測驗 ${k} 第 ${i + 1} 題`, false));
  }
  for (const t of ['base', 'main', 'challenge']) {
    const L = (C.routes[t] || {}).qs || [];
    if (L.length !== 6) err(at(`路線 ${t} 要剛好 6 題（兩站各 3 題），現在 ${L.length} 題`));
    L.forEach((q, i) => q1(q, `路線 ${t} 第 ${i + 1} 題`, true));
  }
  const B = C.boss, BQ = B.qs || [];
  if (!['digits', 'cipher'].includes(B.type)) err(at(`密碼關 type 要是 digits 或 cipher`));
  if ((B.sol || []).length !== BQ.length) err(at(`密碼關有 ${BQ.length} 題，詳解卻有 ${(B.sol || []).length} 則`));
  BQ.forEach((q, i) => {
    const w = `密碼關第 ${i + 1} 格`;
    if (q.choices) err(at(`${w} 不能是選擇題`));
    q1(q, w, false);
    if (B.type === 'digits' && !(Number.isInteger(q.ans) && q.ans >= 0 && q.ans <= 9)) err(at(`${w} 的答案 ${q.ans} 不是 0 到 9 的數字`));
    if (B.type === 'cipher' && !(B.table || {})[String(q.ans)]) err(at(`${w} 的答案 ${q.ans} 不在密碼表上`));
    for (const x of q.wrong || []) {
      if (x.val === q.ans) err(at(`${w} 的常見錯誤 ${x.val} 和答案一樣`));
      if (!x.clue) err(at(`${w} 的常見錯誤 ${x.val} 沒有線索`));
      if (B.type === 'cipher' && !(B.table || {})[String(x.val)]) warn(at(`${w} 的常見錯誤 ${x.val} 不在密碼表上，學生會先看到「不在密碼表上」`));
    }
  });
  if (B.type === 'cipher') {
    const vals = Object.values(B.table || {});
    if (new Set(vals).size !== vals.length) err(at('密碼表有重複的字'));
  }
  if (B.bonus) q1(B.bonus, '密碼關加碼題', true);
}

// SVG 要是完整的 XML（標籤有開有關）
let nSvg = 0;
for (const f of fs.readdirSync(path.join(ROOT, FIGS))) {
  if (!f.endsWith('.svg')) continue;
  nSvg++;
  const s = read(path.join(FIGS, f)).replace(/<!--[\s\S]*?-->/g, '').replace(/<\?[\s\S]*?\?>/g, '');
  if (!/^\s*<svg[\s>]/.test(s)) { err(`${FIGS}/${f}：不是以 <svg 開頭`); continue; }
  const stack = [];
  let bad = false;
  for (const m of s.matchAll(/<(\/?)([a-zA-Z][\w:-]*)[^>]*?(\/?)>/g)) {
    if (m[1]) { if (stack.pop() !== m[2]) { bad = true; break; } }
    else if (!m[3]) stack.push(m[2]);
  }
  if (bad || stack.length) err(`${FIGS}/${f}：標籤沒有成對，圖可能壞掉`);
  if (/<script/i.test(s)) err(`${FIGS}/${f}：SVG 裡不能有 script`);
}
for (const f of fs.readdirSync(path.join(ROOT, FIGS))) {
  const n = f.replace(/\.svg$/, '');
  if (f.endsWith('.svg') && !usedPics.has(n)) warn(`${FIGS}/${f} 沒有被任何題目用到`);
}

console.log(`檢查了 ${nProblems} 題、${Object.keys(answers).length} 筆答案、${nCh} 個闖關章節 ${nChQ} 題、${nSvg} 張 SVG`);
// ---------- 考試倒數日期（data/exams.json） ----------
{
  const ex = json('data/exams.json');
  const today = new Date().toISOString().slice(0, 10);
  const soon = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
  for (const [k, v] of Object.entries(ex)) {
    if (k.startsWith('_')) continue;
    const ds = v.dates || [];
    for (const d of ds) if (!/^\d{4}-\d{2}-\d{2}$/.test(d.start) || !/^\d{4}-\d{2}-\d{2}$/.test(d.end) || d.end < d.start) err(`data/exams.json ${k}「${d.label}」日期格式不對`);
    const future = ds.filter((d) => d.end >= today);
    if (!future.length) { warn(`data/exams.json ${k}（${v.short}）已經沒有還沒考的日期，倒數會整格藏起來，請補上下一年`); continue; }
    if (future[future.length - 1].end < soon) warn(`data/exams.json ${k}（${v.short}）的日期只排到 ${future[future.length - 1].end}，請補上下一年`);
    if (!v.approx && future[0].official === false) warn(`data/exams.json ${k}「${future[0].label}」還是預估日期，${v.source}公告後請改成正式日期`);
  }
}

finish('題庫檢查');
