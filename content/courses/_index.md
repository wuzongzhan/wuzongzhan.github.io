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

        先從國一開始做，重點整理、段考題和 AI 教學影片會陸續上架。其他年級之後再補。
  - block: collection
    id: courses
    content:
      title: 課程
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
