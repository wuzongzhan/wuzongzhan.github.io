---
title: 單元重點
linkTitle: 單元重點
summary: 國小、國中、高中每個單元一張重點整理卡，依年級、上下學期與段考排序，可篩選搜尋。
date: 2026-12-14
show_breadcrumb: true
math: true
---

先選年級和段考範圍，再看卡片：觀念圖、例題、常見陷阱，看完直接連到題庫練習。搜尋可以打「國三上第二次」。

<div class="zz-pfilter not-prose" data-notes-filter>
<label class="zz-pfilter__search"><span class="sr-only">搜尋單元重點</span><input type="search" name="nq" placeholder="搜尋單元、年級或段考，例如：國三上第二次、圓、比例式" autocomplete="off"></label>
<div class="zz-pfilter__row">
<label class="zz-pfilter__sel"><span>年級</span><select name="grade"><option value="">全部年級</option><option value="g3">小三</option><option value="g4">小四</option><option value="g5">小五</option><option value="g6">小六</option><option value="g7">國一</option><option value="g8">國二</option><option value="g9">國三</option><option value="g10">高一</option><option value="g11">高二</option><option value="g12">高三</option></select></label>
<label class="zz-pfilter__sel"><span>階段</span><select name="stage"><option value="">全部</option><option value="elem">國小</option><option value="junior">國中</option><option value="senior">高中</option></select></label>
<label class="zz-pfilter__sel"><span>段考範圍</span><select name="nscope"><option value="">全部範圍</option><option value="11">上學期第一次段考／期中考</option><option value="12">上學期第二次段考</option><option value="13">上學期第三次段考／期末考</option><option value="21">下學期第一次段考／期中考</option><option value="22">下學期第二次段考</option><option value="23">下學期第三次段考／期末考</option></select></label>
<p class="zz-pfilter__count">共 <strong data-notes-count></strong> 張</p>
</div>
</div>
<script>
(function(){var f=document.querySelector('[data-notes-filter]');if(!f)return;
var q=f.querySelector('[name=nq]'),grade=f.querySelector('[name=grade]'),stage=f.querySelector('[name=stage]'),scope=f.querySelector('[name=nscope]'),count=f.querySelector('[data-notes-count]');
function apply(){var w=q.value.trim().toLowerCase(),n=0;
document.querySelectorAll('.zz-note[data-stage]').forEach(function(c){
var ok=(!grade.value||c.dataset.grade===grade.value)&&(!stage.value||c.dataset.stage===stage.value)&&(!scope.value||+c.dataset.scope<=+scope.value)&&(!w||c.dataset.t.indexOf(w)>-1);
c.hidden=!ok;if(ok)n++;});
document.querySelectorAll('[data-notes-section]').forEach(function(s){s.hidden=![].some.call(s.querySelectorAll('.zz-note'),function(c){return !c.hidden;});});
count.textContent=n;}
[q,grade,stage,scope].forEach(function(el){el.addEventListener('input',apply);el.addEventListener('change',apply);});apply();})();
</script>

## 國小

{{< notes kind="unit" stage="elem" >}}

## 國中

{{< notes kind="unit" stage="junior" >}}

## 高中

{{< notes kind="unit" stage="senior" >}}
