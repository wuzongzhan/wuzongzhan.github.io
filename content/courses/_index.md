---
title: 數學教學
summary: 國小、國中數學課程、重點整理與 AI 教學影片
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
        小五、小六到國三，每個年級都有一題多解：同一題，兩三種想法。

        依年級分專區：[小五](elementary/g5/)、[小六](elementary/g6/)、[國一](g7-math/)、[國二](g8-math/)、[國三](g9-math/)，另外有[資優競賽](competition/)。國一到國三每次段考都有一份樣卷，[全部 18 份一起看](exam-notes/)。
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
