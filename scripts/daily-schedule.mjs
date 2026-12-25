// 首頁「今日一題」的排程：每天、每個年級從現有題庫挑一題，大家同一天看到同一題。
//
// 國小、國中、高中：跟著台灣學期進度走。日期先換成「第幾學期、第幾次段考範圍」，
//   再用 data/exam_scope.json（單元 → [學期, 段考]）找出這段時間正在上的單元，從這些單元的題目裡輪。
//   這段範圍的題目少於 30 題時，往前把前一次段考（必要時上學期）的單元也加進來。暑假（7/1～8/29）整個年級一起複習。
// AMC 8、10、12：整個等級的題目輪。
// 輪法：每天挑這段範圍裡最久沒出現的題目，題目全輪完才會重複。
//
// 用法：node scripts/daily-schedule.mjs [起始日 YYYY-MM-DD] [天數]
//   不給參數：從今天（台灣時間）往前 7 天、往後 400 天。結果寫進 data/daily_schedule.json。
//   --print 14：只印出接下來 14 天每個年級挑到哪一題，不寫檔（驗算用）。
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8'));

const tags = read('problem_tags.json');
const scope = read('exam_scope.json');
const files = { elem: read('elem.json'), yiti: read('yiti.json'), comp: read('comp.json') };

// 跟 data/grades.yaml 一樣的年級，id → 題目在哪個檔、題組 grade 欄位、exam_scope 的 key
const GRADES = [
  ['g3', 'elem', 'g3'], ['g4', 'elem', 'g4'], ['g5', 'elem', 'g5'], ['g6', 'elem', 'g6'],
  ['g7', 'yiti', 'g7'], ['g8', 'yiti', 'g8'], ['g9', 'yiti', 'g9'],
  ['g10', 'yiti', 'g10'], ['g11', 'yiti', 'g11'], ['g12', 'yiti', 'g12'],
  ['amc', 'comp', 'comp'], ['amc10', 'comp', 'amc10'], ['amc12', 'comp', 'amc12'],
];
const isAMC = (id) => id.startsWith('amc');

// 學期和段考範圍（大約的台灣行事曆，每年都一樣）
// [開始月, 開始日, 學期, 第幾次段考範圍]；學年從 8/30 開始
const TERMS = [
  [8, 30, 1, 1],   // 開學 → 第一次段考（10 月中）
  [10, 18, 1, 2],  // → 第二次段考（12 月初）
  [12, 6, 1, 3],   // → 期末考（1 月中）、寒假
  [2, 11, 2, 1],   // 下學期開學 → 第一次段考（4 月初）
  [4, 4, 2, 2],    // → 第二次段考（5 月中）
  [5, 23, 2, 3],   // → 期末考（6 月底）
  [7, 1, 0, 0],    // 暑假：整個年級複習
];

const DAY = 86400000;
const ymd = (t) => new Date(t).toISOString().slice(0, 10);
const utc = (y, m, d) => Date.UTC(y, m - 1, d);

// 這一天屬於哪一段：回傳 { key, start, sem, per }
function termOf(t) {
  const d = new Date(t), y = d.getUTCFullYear();
  // 學年開始的年份：8/30 以後算今年，以前算去年
  const sy = t >= utc(y, 8, 30) ? y : y - 1;
  let cur = null;
  for (const [m, dd, sem, per] of TERMS) {
    const start = utc(m >= 8 ? sy : sy + 1, m, dd);
    if (t >= start) cur = { key: `${sy}-${sem}-${per}`, start, sem, per };
  }
  return cur;
}

function hash(s) {
  let h = 2166136261;
  for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function shuffle(arr, seed) {
  let x = seed || 1;
  const r = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; };
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// 每個年級的題目：[{ set, no, unit }]
const bank = {};
for (const [id, file, grade] of GRADES) {
  bank[id] = [];
  for (const s of files[file]) {
    if (s.grade !== grade) continue;
    for (const p of s.problems) {
      const t = tags[`${s.id}-q${p.no}`];
      if (!t || t.plain) continue; // 有標「單純計算」的題目不挑（目前題庫沒有這種題）
      bank[id].push({ set: s.id, no: String(p.no), unit: t.unit });
    }
  }
  bank[id].sort((a, b) => (a.set + a.no).localeCompare(b.set + b.no, 'en', { numeric: true }));
}

function pool(id, term) {
  const all = bank[id];
  if (isAMC(id) || term.sem === 0) return all;
  const sc = scope[id] || {};
  const inTerm = (sem, per) => all.filter((p) => sc[p.unit] && sc[p.unit][0] === sem && sc[p.unit][1] === per);
  // 不夠 30 題就往前補：同學期前一次段考、再前一次，下學期不夠再補上學期
  let list = inTerm(term.sem, term.per);
  for (let k = (term.sem - 1) * 3 + term.per - 2; k >= 0 && list.length < 30; k--) list = list.concat(inTerm(Math.floor(k / 3) + 1, (k % 3) + 1));
  // 開學第一段範圍題目太少時，把下一次段考的單元先加進來
  if (list.length < 20) list = list.concat(inTerm(term.sem, term.per + 1));
  return list.length >= 20 ? list : all;
}

// 從 2026/8/30 一天一天往後排：每天從這段範圍的題目裡，挑「最久沒出現」的那一題
// （一樣久的照固定洗牌順序），所以範圍裡的題目全輪完才會重複，換範圍時也不會馬上又出剛出過的題。
const EPOCH = utc(2026, 8, 30);
const plans = {};
function plan(id, until) {
  const P = plans[id] || (plans[id] = { t: EPOCH, last: new Map(), out: new Map(), pools: {} });
  const rank = new Map(shuffle(bank[id], hash(id)).map((p, i) => [p, i]));
  for (; P.t <= until; P.t += DAY) {
    const term = isAMC(id) ? { key: 'all', sem: 0, per: 0 } : termOf(P.t);
    const list = P.pools[term.key] || (P.pools[term.key] = pool(id, term));
    let best = null, bl = Infinity;
    for (const q of list) {
      const l = P.last.has(q) ? P.last.get(q) : -Infinity;
      if (best === null || l < bl || (l === bl && rank.get(q) < rank.get(best))) { best = q; bl = l; }
    }
    if (best) { P.last.set(best, P.t); P.out.set(P.t, best); }
  }
  return P;
}
function pick(id, t) { return plan(id, t).out.get(t) || null; }

const args = process.argv.slice(2);
const todayTW = utc(...ymd(Date.now() + 8 * 3600000).split('-').map(Number));
const pi = args.indexOf('--print');
if (pi >= 0) {
  const days = +args[pi + 1] || 14;
  const startArg = args.find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
  const t0 = startArg ? utc(...startArg.split('-').map(Number)) : todayTW;
  for (let i = 0; i < days; i++) {
    const t = t0 + i * DAY, term = termOf(t);
    console.log(`\n${ymd(t)}（${term.sem ? `第${term.sem}學期・第${term.per}次段考範圍` : '暑假複習'}）`);
    for (const [id] of GRADES) {
      const p = pick(id, t);
      console.log(`  ${id.padEnd(5)} ${p ? `${p.set}-q${p.no}  ${p.unit}` : '（沒有題目）'}`);
    }
  }
  process.exit(0);
}

const start = args[0] ? utc(...args[0].split('-').map(Number)) : todayTW - 7 * DAY;
const count = +args[1] || 407;
const out = { _說明: '首頁今日一題的排程，由 scripts/daily-schedule.mjs 產生，不要手改。年級 → 日期 → [題組 id, 題號]。' };
for (const [id] of GRADES) {
  out[id] = {};
  for (let i = 0; i < count; i++) {
    const t = start + i * DAY, p = pick(id, t);
    if (p) out[id][ymd(t)] = [p.set, p.no];
  }
}
fs.writeFileSync(path.join(root, 'data', 'daily_schedule.json'), JSON.stringify(out) + '\n');
console.log(`daily_schedule.json：${ymd(start)} 起 ${count} 天，${GRADES.length} 個年級`);
