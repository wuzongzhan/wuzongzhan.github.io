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
<label class="zz-pfilter__search"><span class="sr-only">搜尋單元重點</span><input type="search" name="nq" placeholder="搜尋單元、年級或段考，例如：國三上第二次、圓、比例式" autocomplete="off"></label>
<div class="zz-pfilter__row">
<label class="zz-pfilter__sel"><span>階段</span><select name="stage"><option value="">全部</option><option value="elem">國小</option><option value="junior">國中</option><option value="senior">高中</option></select></label>
<label class="zz-pfilter__sel"><span>年級</span><select name="grade"><option value="">全部年級</option><option value="g3" data-stage="elem">小三</option><option value="g4" data-stage="elem">小四</option><option value="g5" data-stage="elem">小五</option><option value="g6" data-stage="elem">小六</option><option value="g7" data-stage="junior">國一</option><option value="g8" data-stage="junior">國二</option><option value="g9" data-stage="junior">國三</option><option value="g10" data-stage="senior">高一</option><option value="g11" data-stage="senior">高二</option><option value="g12" data-stage="senior">高三</option></select></label>
<label class="zz-pfilter__sel"><span>學期</span><select name="sem"><option value="">上下學期</option><option value="1">上學期</option><option value="2">下學期</option></select></label>
<label class="zz-pfilter__sel"><span>段考</span><select name="exam"><option value="">全部段考</option><option value="1">第一次段考／期中考</option><option value="2">第二次段考</option><option value="3">第三次段考／期末考</option></select></label>
<p class="zz-pfilter__count">共 <strong data-notes-count></strong> 張</p>
</div>
</div>
<script>
(function(){var f=document.querySelector('[data-notes-filter]');if(!f)return;
var q=f.querySelector('[name=nq]'),grade=f.querySelector('[name=grade]'),stage=f.querySelector('[name=stage]'),sem=f.querySelector('[name=sem]'),exam=f.querySelector('[name=exam]'),count=f.querySelector('[data-notes-count]');
function cascade(){var elem=stage.value==='elem';[].forEach.call(exam.options,function(o){o.hidden=elem&&o.value==='2';o.textContent=o.value==='1'?(elem?'期中考':'第一次段考'):o.value==='3'?(elem?'期末考':'第三次段考'):o.textContent;});if(elem&&exam.value==='2')exam.value='';[].forEach.call(grade.options,function(o){o.hidden=!!(stage.value&&o.dataset.stage&&o.dataset.stage!==stage.value);});
if(grade.value&&stage.value&&grade.selectedOptions[0].dataset.stage!==stage.value)grade.value='';}
function apply(){cascade();var w=q.value.replace(/\s+/g,'').toLowerCase(),n=0,sc=(sem.value&&exam.value)?+(sem.value+exam.value):0;
document.querySelectorAll('.zz-note[data-stage]').forEach(function(c){
var ok=(!grade.value||c.dataset.grade===grade.value)&&(!stage.value||c.dataset.stage===stage.value)&&(!sc||+c.dataset.scope===sc)&&(!sem.value||Math.floor(+c.dataset.scope/10)===+sem.value)&&(!exam.value||+c.dataset.scope%10===+exam.value)&&(!w||c.dataset.t.replace(/\s+/g,'').indexOf(w)>-1);
c.hidden=!ok;if(ok)n++;});
document.querySelectorAll('[data-notes-section]').forEach(function(s){var any=[].some.call(s.querySelectorAll('.zz-note'),function(c){return !c.hidden;});s.hidden=!any;
var h=s.previousElementSibling;while(h&&h.tagName==='H2'){h.hidden=!any;h=h.previousElementSibling;}});
count.textContent=n;}
[q,grade,stage,sem,exam].forEach(function(el){el.addEventListener('input',apply);el.addEventListener('change',apply);});
grade.addEventListener('change',function(){try{localStorage.setItem('zz-grade',grade.value);}catch(e){}});
/* 沒帶 #卡片 的網址：先選這台裝置上次看的年級（年級專區、題目頁、題庫存的 zz-grade） */
if(!location.hash){try{var sg=localStorage.getItem('zz-grade');if(sg&&grade.querySelector('option[value="'+sg+'"]'))grade.value=sg;}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();})();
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
