// 護欄測試（2026-12-22 定案，門檻選嚴格版）：規則寫成過不了就擋下的自動測試。
// 用法：node scripts/guardrails.mjs [public目錄]。任一 FAIL 以 exit 1 結束，CI 不合併。
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
const root = process.argv[2] || 'public';
let fails = [];
const fail = (g, msg) => fails.push(`[${g}] ${msg}`);
function walk(d){let o=[];for(const e of readdirSync(d,{withFileTypes:true})){const p=join(d,e.name);if(e.isDirectory())o.push(...walk(p));else if(['.html','.xml','.txt','.json'].includes(extname(e.name)))o.push(p);}return o;}
const files = walk(root);
const html = files.filter(f=>f.endsWith('.html'));
// 護欄3 名稱一致：禁用詞零容忍（挑戰僅禁舊路線名單獨出現，難題挑戰合法）
const banned = ['樣卷','試讀樣卷','試讀'];
for(const f of files){const t=readFileSync(f,'utf8');
  for(const w of banned) if(t.includes(w)) fail('名稱',`${f} 出現禁用詞「${w}」`);
    for(const w of ['打底','主線']) if(t.includes('>'+w+'<')) fail('名稱',`${f} 出現舊路線名「${w}」顯示標籤`);
  // 護欄1 私人LINE不上站：只准官方 lin.ee/W6qez21 與 @922lwoae；手機號碼零容忍
  for(const m of t.matchAll(/lin\.ee\/[A-Za-z0-9]+/g)) if(m[0]!=='lin.ee/W6qez21') fail('LINE',`${f} 非官方 LINE 連結 ${m[0]}`);
  for(const m of t.matchAll(/line\.me\/[^\s"'<]+/g)) if(!m[0].startsWith('line.me/lineit/share')) fail('LINE',`${f} 出現 line.me 連結 ${m[0]}`);
  for(const m of t.matchAll(/@[0-9]{3}[a-z]{5}/g)) if(m[0]!=='@922lwoae') fail('LINE',`${f} 非官方 LINE ID ${m[0]}`);
  if(/(?<![0-9a-fA-F])09\d{8}(?![0-9a-fA-F])|09\d{2}-\d{3}-\d{3}/.test(t)) fail('LINE',`${f} 出現疑似私人手機號碼`);
  if(t.includes('lin.ee/W6qez21') && !t.includes('考卷')) fail('LINE',`${f} 有官方 LINE 但缺關鍵字「考卷」`);
}
// 護欄4 搜尋一致性：每張卡搜尋標籤必須與其年級+段考範圍完全一致（全組合，非抽查）
const notesPath = join(root,'notes','index.html');
if(!existsSync(notesPath)) fail('搜尋','找不到 notes/index.html');
else{
  const t=readFileSync(notesPath,'utf8');
  const names={g7:'國一',g8:'國二',g9:'國三'};
  const cards=[...t.matchAll(/data-grade="?(\w+)"? data-stage="?(\w+)"? data-scope="?(\d+)"? data-t="([^"]*)"/g)];
  if(cards.length<100) fail('搜尋',`單元重點卡只掃到 ${cards.length} 張，疑似頁面壞掉`);
  for(const [,g,,scope,dt] of cards){
    if(!names[g]) continue;
    const lab=`${names[g]}${scope[0]==='1'?'上':'下'}第${'一二三'[+scope[1]-1]}次`;
    if(!dt.includes(lab)) fail('搜尋',`卡片 ${g} scope=${scope} 搜尋標籤缺「${lab}」`);
    for(const sem of '上下') for(const e of '一二三'){
      const o=`${names[g]}${sem}第${e}次`;
      if(o!==lab && dt.includes(o)) fail('搜尋',`卡片 ${g} scope=${scope} 混入其他段考標籤「${o}」（搜尋會跳錯張數）`);
    }
  }
  for(const g of ['g7','g8','g9']) for(const sem of ['1','2']) for(const ex of ['1','2','3']){
    const lab=`${names[g]}${sem==='1'?'上':'下'}第${'一二三'[+ex-1]}次`;
    const bySearch=cards.filter(c=>c[4].includes(lab)).length;
    const byFilter=cards.filter(c=>c[1]===g&&c[3]===sem+ex).length;
    if(bySearch!==byFilter) fail('搜尋',`「${lab}」搜尋 ${bySearch} 張 ≠ 篩選 ${byFilter} 張`);
    if(byFilter===0) fail('搜尋',`「${lab}」篩選 0 張`);
  }
}
// 護欄9 連結：站內連結目標存在、無假連結（# 佔位、javascript:void）
for(const f of html){const t=readFileSync(f,'utf8');
  if(/href=("|')#\1/.test(t)||t.includes('javascript:void')) fail('連結',`${f} 有假連結佔位`);
  for(const m of t.matchAll(/href=("|')(\/[^"'#?]*)/g)){
    let p=m[2]; if(p.startsWith('//')) continue;
    const target=join(root,p);
    if(!(existsSync(target)||existsSync(join(target,'index.html')))) fail('連結',`${f} 站內連結不存在：${p}`);
  }
}
if(fails.length){console.error(`護欄 FAIL ${fails.length} 項：`);for(const x of [...new Set(fails)].slice(0,50))console.error(' -',x);process.exit(1);}
console.log(`護欄 PASS：掃描 ${files.length} 檔（LINE/禁用詞/搜尋一致性/連結，零容忍）`);
