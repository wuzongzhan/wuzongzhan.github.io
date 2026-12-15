---
title: 數學教學
summary: 小三到高三各年級一題多解題庫和單元重點整理，國中精選考卷 18 份，加上 AMC 8、AMC 10、AMC 12 資優競賽題庫。
seo:
  title: 數學教學總覽：小三到高三一題多解與重點整理｜{brand}
type: landing

cascade:
  - target:
      path: '{/courses/*/**}'
    type: docs
    params:
      show_breadcrumb: true

sections:
  - block: markdown
    content:
      title: 數學教學
      text: |
        小三到高三，每個年級都有一題多解：同一題，兩三種想法，每個單元還有重點整理。

        依年級分專區：[小三](elementary/g3/)、[小四](elementary/g4/)、[小五](elementary/g5/)、[小六](elementary/g6/)、[國一](g7-math/)、[國二](g8-math/)、[國三](g9-math/)、[高一](senior/g10/)、[高二](senior/g11/)、[高三](senior/g12/)，另外有[資優競賽](competition/)（[AMC 8](competition/)、[AMC 10](competition/amc10/)、[AMC 12](competition/amc12/)）。國一到國三每次段考都有一份精選考卷，[全部 18 份一起看](exam-notes/)。
  - block: collection
    id: courses
    content:
      title: 最新內容
      filters:
        folders:
          - courses
    design:
      view: card
      show_read_time: false
      show_date: false
      show_read_more: false
      columns: 2
---
