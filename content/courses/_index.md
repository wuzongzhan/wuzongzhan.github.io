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
        目前帶 7 個班：國小 5 年級、國小 6 年級、國一、國二、國三、高二各一班，再加國小 3、5、6 年級混班一班。

        依年級分專區：[國小](elementary/)、[國一](g7-math/)、[國二](g8-math/)、[國三](g9-math/)。國一到國三每次段考都有一份一題多解樣卷，[全部 18 份一起看](exam-notes/)。
  - block: collection
    id: courses
    content:
      title: 國一最新內容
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
