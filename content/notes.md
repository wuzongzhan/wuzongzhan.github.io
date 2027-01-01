---
title: 單元重點
linkTitle: 單元重點
summary: 國小、國中、高中每個單元一張重點整理卡，依年級、上下學期與段考排序，可篩選搜尋。
date: 2026-12-14
show_breadcrumb: true
math: true
---

先選年級和段考範圍（會記住你上次看的年級），再看卡片：觀念圖、例題、常見陷阱，看完直接連到題庫練習。搜尋可以打「國三上第二次」。

<div class="zz-pfilter not-prose" data-notes-filter>
<label class="zz-pfilter__search"><span class="sr-only">搜尋單元重點</span><input type="search" name="nq" placeholder="搜尋單元或段考，例如：國三上第二次、圓、比例式" autocomplete="off"></label>
<div class="zz-pfilter__grades" role="group" aria-label="年級">
<button type="button" class="zz-pfilter__g is-on" data-g="" aria-pressed="true">全部<span data-n></span></button>
<button type="button" class="zz-pfilter__g" data-g="g3" data-stage="elem" aria-pressed="false">小三<span data-n></span></button>
<button type="button" class="zz-pfilter__g" data-g="g4" data-stage="elem" aria-pressed="false">小四<span data-n></span></button>
<button type="button" class="zz-pfilter__g" data-g="g5" data-stage="elem" aria-pressed="false">小五<span data-n></span></button>
<button type="button" class="zz-pfilter__g" data-g="g6" data-stage="elem" aria-pressed="false">小六<span data-n></span></button>
<button type="button" class="zz-pfilter__g" data-g="g7" data-stage="junior" aria-pressed="false">國一<span data-n></span></button>
<button type="button" class="zz-pfilter__g" data-g="g8" data-stage="junior" aria-pressed="false">國二<span data-n></span></button>
<button type="button" class="zz-pfilter__g" data-g="g9" data-stage="junior" aria-pressed="false">國三<span data-n></span></button>
<button type="button" class="zz-pfilter__g" data-g="g10" data-stage="senior" aria-pressed="false">高一<span data-n></span></button>
<button type="button" class="zz-pfilter__g" data-g="g11" data-stage="senior" aria-pressed="false">高二<span data-n></span></button>
<button type="button" class="zz-pfilter__g" data-g="g12" data-stage="senior" aria-pressed="false">高三<span data-n></span></button>
</div>
<div class="zz-pfilter__row">
<label class="zz-pfilter__sel"><span>學期</span><select name="sem"><option value="">上下學期</option><option value="1">上學期</option><option value="2">下學期</option></select></label>
<label class="zz-pfilter__sel"><span>段考</span><select name="exam"><option value="">全部段考</option><option value="1">第一次段考</option><option value="2">第二次段考</option><option value="3">第三次段考</option></select></label>
<p class="zz-pfilter__count">共 <strong data-notes-count></strong> 張</p>
<button type="button" class="zz-pfilter__clear" data-notes-clear hidden>清除條件</button>
</div>
</div>
<p class="zz-pindex__empty" data-notes-empty hidden>沒有符合的重點卡，換個年級、段考或清除條件試試看。</p>
<script>
/* 單元重點篩選：年級按鈕和題庫一樣；網址可帶 ?g=g7&sem=1&exam=2&q=圓（精選考卷頁的「單元重點」就是這樣連過來）。
   網址沒指定年級、也沒有 #卡片 時，用這台裝置上次看的年級（localStorage zz-grade）。 */
(function(){var f=document.querySelector('[data-notes-filter]');if(!f)return;
var q=f.querySelector('[name=nq]'),sem=f.querySelector('[name=sem]'),exam=f.querySelector('[name=exam]'),count=f.querySelector('[data-notes-count]'),clear=f.querySelector('[data-notes-clear]'),empty=document.querySelector('[data-notes-empty]');
var gBtns=[].slice.call(f.querySelectorAll('.zz-pfilter__g')),g='';
function stageOf(v){var b=gBtns.filter(function(x){return x.dataset.g===v;})[0];return b?(b.dataset.stage||''):'';}
function setG(v){g=v;gBtns.forEach(function(b){var on=b.dataset.g===v;b.classList.toggle('is-on',on);b.setAttribute('aria-pressed',on?'true':'false');});}
function cascade(){var elem=stageOf(g)==='elem';[].forEach.call(exam.options,function(o){o.hidden=elem&&o.value==='2';if(o.value==='1')o.textContent=elem?'期中考':'第一次段考';if(o.value==='3')o.textContent=elem?'期末考':'第三次段考';});if(elem&&exam.value==='2')exam.value='';}
function cards(){return document.querySelectorAll('.zz-note[data-stage]');}
function apply(save){cascade();var w=q.value.replace(/\s+/g,'').toLowerCase(),n=0;
cards().forEach(function(c){var sc=+c.dataset.scope;
var ok=(!g||c.dataset.grade===g)&&(!sem.value||Math.floor(sc/10)===+sem.value)&&(!exam.value||sc%10===+exam.value)&&(!w||c.dataset.t.replace(/\s+/g,'').indexOf(w)>-1);
c.hidden=!ok;if(ok)n++;});
document.querySelectorAll('[data-notes-section]').forEach(function(s){var any=[].some.call(s.querySelectorAll('.zz-note'),function(c){return !c.hidden;});s.hidden=!any;
var h=s.previousElementSibling;while(h&&h.tagName==='H2'){h.hidden=!any;h=h.previousElementSibling;}});
count.textContent=n;empty.hidden=n>0;clear.hidden=!(g||sem.value||exam.value||q.value.trim());
if(save){var p=new URLSearchParams();if(g)p.set('g',g);if(sem.value)p.set('sem',sem.value);if(exam.value)p.set('exam',exam.value);if(q.value.trim())p.set('q',q.value.trim());var s2=p.toString();history.replaceState(null,'',location.pathname+(s2?'?'+s2:'')+location.hash);}}
function counts(){var all=cards(),by={};[].forEach.call(all,function(c){by[c.dataset.grade]=(by[c.dataset.grade]||0)+1;});
gBtns.forEach(function(b){var n=b.dataset.g?(by[b.dataset.g]||0):all.length;b.querySelector('[data-n]').textContent=n;if(b.dataset.g&&!n)b.hidden=true;});}
function saveG(v){try{localStorage.setItem('zz-grade',v);}catch(e){}}
gBtns.forEach(function(b){b.addEventListener('click',function(){setG(b.dataset.g);saveG(b.dataset.g);apply(true);});});
[sem,exam].forEach(function(el){el.addEventListener('change',function(){apply(true);});});
var t;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){apply(true);},150);});
clear.addEventListener('click',function(){q.value='';sem.value='';exam.value='';setG('');saveG('');apply(true);});
function init(){counts();var p=new URLSearchParams(location.search),ids=gBtns.map(function(b){return b.dataset.g;});
var hg=p.get('g')||'';
if(!hg&&!p.has('g')&&!location.hash){try{hg=localStorage.getItem('zz-grade')||'';}catch(e){}}
if(hg&&ids.indexOf(hg)>-1&&!gBtns.filter(function(b){return b.dataset.g===hg;})[0].hidden){setG(hg);var gb=gBtns.filter(function(b){return b.dataset.g===hg;})[0],row=gb.parentNode;row.scrollLeft=gb.offsetLeft-row.offsetLeft-8;}
if(/^[12]$/.test(p.get('sem')||''))sem.value=p.get('sem');if(/^[123]$/.test(p.get('exam')||''))exam.value=p.get('exam');if(p.get('q'))q.value=p.get('q');
apply(false);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
</script>

<script>
(function(){var cache={};
document.addEventListener('click',function(e){var btn=e.target.closest('.zz-note__toggle');if(!btn)return;
var card=btn.closest('.zz-note'),body=card.querySelector('.zz-note__body');
if(!body.hidden){body.hidden=true;btn.textContent='展開重點';btn.setAttribute('aria-expanded','false');return;}
function show(html){body.innerHTML=html;body.hidden=false;btn.textContent='收合';btn.setAttribute('aria-expanded','true');
if(window.renderMathInElement)renderMathInElement(body,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}]});}
var stage=card.dataset.stage;
if(cache[stage]){show(cache[stage][card.id]||'');return;}
btn.textContent='載入中…';
fetch(window.__zzNotesBodies[stage]).then(function(r){return r.json();}).then(function(d){cache[stage]=d;show(d[card.id]||'');}).catch(function(){btn.textContent='載入失敗，再點一次';});});})();
</script>

## 國小

{{< notes kind="unit" stage="elem" >}}

## 國中

{{< notes kind="unit" stage="junior" >}}

## 高中

{{< notes kind="unit" stage="senior" >}}
