---
title: 數學腦開發中｜吳宗展的國小・國中・高中數學
summary: 國小、國中、高中數學一題多解，全部免費、不用登入：國小依康軒南一翰林單元找題目，國中段考題與精選考卷，高中學測分科類題，每天一題附圖解，還有 AMC 8、AMC 10、AMC 12 資優競賽題庫。吳宗展老師整理。
seo:
  title: 數學腦開發中｜吳宗展的國小國中高中數學：一題多解・段考題・每日一題
type: landing
math: true
sections:
  # 第一屏：選年級＋今日一題（年級清單在 data/grades.yaml）
  - block: zz-daily
    id: daily
    content:
      h1: true
      kicker: 數學腦開發中・今日一題
      title: 一天一題，養出數學腦。
      subtitle: 段考的每一題，都講到你懂。
      lead: 國小、國中、高中都有。照段考範圍選年級，自己算，再看兩三種解法，卡住就看重點卡。<span class="zz-nb">全部免費</span>，<span class="zz-nb">不用登入</span>。
      start: '2026-12-12'
    design:
      spacing:
        padding: ['0', '0', '0', '0']
  # 本週挑戰題（data/weekly.json，每週日補題時換）
  - block: zz-weekly
    id: weekly
    content:
      kicker: 本週挑戰題
      title: 這週全家一起挑戰這一題
  - block: zz-paths
    id: entry
    content:
      title: 先從這裡開始
      text: 看重點、測數感、領考卷，三條路都免費。
      items:
        - kind: notes
          icon: 重
          title: 這個單元不會
          stat: 單元重點・國小到高中
          text: 每個單元一張總卡加小節卡，觀念、陷阱、延伸一次看懂。
          url: notes/
        - kind: check
          icon: 測
          title: 想知道程度
          stat: 數感檢測・6 題・3 分鐘
          text: 先測目前程度，拿到診斷報告和下一步練習路線。
          url: check/
        - kind: handouts
          icon: 卷
          title: 明天段考
          stat: 國中精選考卷・免費領取
          text: 照段考範圍練一份精選考卷，寫完對照解法。
          url: handouts/
  # 三種練法：練功房、闖關冒險、題庫（題數、章節數自動算）
  - block: zz-teacher
    id: teacher
    content:
      photo: media/photos/suit.jpg
      name: 吳宗展老師
      line: 成大半導體博士生，晚上教數學。每一題都給兩三種想法。
      tags:
        - 前台積電設備工程師
        - 交大應用數學系
      link_text: 給家長：3 分鐘測孩子的數感
      link_url: "/parents/"
  - block: zz-paths
    id: paths
    content:
      title: 三種練法
      text: 計算不熟先練功，學新單元去闖關，想多練就進題庫。
      items:
        - kind: dojo
          icon: 練
          title: 基礎練功房
          stat: 分關拿徽章
          text: 加減乘除、分數小數、單位換算，一關一關練到熟。
          url: courses/elementary/dojo/
        - kind: quest
          icon: 闖
          title: 闖關冒險
          text: 一個單元一個故事，選路線、過兩站，最後解開密碼鎖。
          url: courses/adventure/
        - kind: bank
          icon: 題
          title: 一題多解題庫
          text: 依學段、年級和單元找題目，不用一次做完，挑你現在的單元就好。每題都有兩三種解法。
          url: problems/
  # 國小專區：小五、小六、依版本找單元、基礎練功房四張卡片
  - block: zz-zones
    id: elem
    content:
      title: 國小專區
      text: 小五、小六也有一題多解；可以照康軒、南一、翰林的單元找題目，計算不熟的先去練功房。
      cards:
        - grade: 小五
          topic: 分數、面積、因數倍數
          hook: 一桶水先用掉三分之一，再用掉剩下的四分之一，還剩 12 公升。原來有幾公升？
          cta: 看三種解法
          url: courses/elementary/g5/#g5-set1-q3
          pic: g5-set1-q3
        - grade: 小六
          topic: 比、速率、圓面積
          hook: 雞和兔共 20 隻，腳共有 56 隻。雞和兔各有幾隻？
          cta: 看三種解法
          url: courses/elementary/g6/#g6-set1-q1
          pic: g6-set1-q1
        - grade: 依版本
          topic: 康軒・南一・翰林
          tag: 單元對照
          hook: 選課本版本和單元，題目跟著學校進度走。
          cta: 選版本找單元
          url: courses/elementary/
        - grade: 練功房
          topic: 加減乘除・四則計算
          tag: 闖關拿徽章
          hook: 計算不熟的先來這裡，一關一關練，答對就拿徽章。
          cta: 開始闖關
          url: courses/elementary/dojo/
  # 第二屏：國一、國二、國三三張專區卡片
  - block: zz-zones
    id: zones
    content:
      title: 國中專區
      text: 每個年級都有段考一題多解：同一題，兩三種想法。
      # 考試倒數：日期在 data/exams.json，會自動換到下一場
      countdown:
        main: [cap]
        minor: jh-final
      cards:
        - grade: 國一
          topic: 一元一次方程式
          hook: 來回共 50 分鐘，去程時速 18 公里，回程時速 12 公里，單程多遠？
          cta: 看三種解法
          url: courses/g7-math/
          pdf: /uploads/quiz-samples/g7/g7a-3.pdf
          pic: g7-trip
        - grade: 國二
          topic: 一元二次方程式
          hook: 直角三角形兩股相差 1 公分，面積 210 平方公分，斜邊多長？
          cta: 看解法
          url: courses/g8-math/#g8a-3-q10
          pdf: /uploads/quiz-samples/g8/g8a-3.pdf
        - grade: 國三
          topic: 三角形的外心、內心、重心
          hook: 等腰三角形兩腰都是 10、底邊 12，外接圓半徑是多少？
          cta: 看解法
          url: courses/g9-math/#g9a-3-q5
          pdf: /uploads/quiz-samples/g9/g9a-3.pdf
  - block: zz-zones
    id: senior
    content:
      title: 高中專區
      text: 高一到高三也有一題多解，含學測、分科類題。先自己想，再對照兩三種解法。
      cards:
        - grade: 高一
          topic: 多項式・數列・排列組合
          hook: 先挑你現在的單元做，不用從頭刷完整個題庫。
          cta: 進高一專區
          url: courses/senior/g10/
        - grade: 高二
          topic: 三角函數・指數對數・向量
          hook: 條件機率有闖關章節「已知之後」，先測起點再選路線。
          cta: 進高二專區
          url: courses/senior/g11/
        - grade: 高三
          topic: 極限・微積分・機率分布
          hook: 學測、分科類題都標好了，搜尋打「學測」或「分科」就找得到。
          cta: 進高三專區
          url: courses/senior/g12/
  - block: zz-more
    content:
      items:
        - title: 資優競賽
          text: AMC 8、AMC 10、AMC 12 三個級別，各有百多題：五選一，數論、計數、代數、幾何都有，先用自己的方法算，再看最漂亮的解法。
          links:
            - text: AMC 8 入門
              url: courses/competition/
            - text: AMC 10
              url: courses/competition/amc10/
            - text: AMC 12
              url: courses/competition/amc12/
        - title: 教學影片
          text: 一題多解的講解影片放在 YouTube 頻道「數學腦開發中」，陸續更新。
          links:
            - text: 看 YouTube 頻道
              url: https://www.youtube.com/@ZONG-JHANWu
  # 給家長：承諾＋數感檢測、一題兩種想法、老師介紹、聯絡方式（聯絡方式在 config/_default/params.yaml 的 zz.contact）
  - block: zz-parents
    id: parents
    content:
      kicker: 給家長
      promise_title: 不是多寫幾題，是養出會想的數學腦
      promise_text: 我想帶孩子練的是數感：還沒算就知道答案大概多大，看到題目先想「有沒有更聰明的路」。會這樣想的孩子，段考碰到沒看過的題型也不慌。
      cta:
        text: 3 分鐘測孩子的數感
        url: check/
        note: 小五到高三・6 題・免費・不用登入
      compare:
        title: 同一題，兩種想法
        question: 1 + 2 + 3 + … + 100 等於多少？
        brute:
          label: 多數孩子的做法
          steps:
            - 1 + 2 = 3，3 + 3 = 6，6 + 4 = 10……
            - 一個一個加，要加 99 次。
            - 中間錯一次，後面全錯，也看不出哪裡錯。
          result: 算很久，還不一定對。
        sense:
          label: 有數感的做法
          steps:
            - 把 1 到 100 的階梯，和倒過來的一份拼在一起。
            - 拼成 100 欄、每欄 101 格的長方形，共 10100 格。
            - 只要一半：10100 ÷ 2 = 5050。
          result: 一分鐘算完，還知道為什麼。
        note: 圖是 1 到 6 的小版本：兩份階梯拼成 6 × 7 = 42 格，一份就是 21。網站上每一題都像這樣，至少給兩種想法。
      title: 嗨，我是吳宗展
      photo: media/photos/suit.jpg
      text: 我在成大讀半導體博士，晚上教數學，現在主要帶小五到國三。之前在台積電當過三年工程師，也曾在外商半導體設備商 Camtek 服務，課餘玩鐵人三項。我相信數學跟耐力一樣，是一天一天練出來的。這個網站的每一題都至少有兩種解法，讓孩子看到「原來還可以這樣想」。
      tags:
        - 成大半導體博士生
        - 前台積電設備工程師
        - 交大應用數學系
      links:
        - text: 經歷
          url: experience/
        - text: 國中精選考卷
          url: courses/exam-notes/
      contact_title: 聯絡我
      contact_text: 想問孩子的學習狀況、題目卡關，或領取第三次段考免費精選考卷與預約完整版講義，都可以直接加 LINE 官方帳號（輸入「考卷」會自動傳送免費精選考卷）。隱私白話說：這個網站免費、不用登入；做題進度、錯題本和闖關紀錄只存在你這台裝置的瀏覽器裡，不會送到老師這裡，換裝置不會同步，清瀏覽器資料就會消失。網站有 Google Analytics 流量統計，預設不同意就不送資料，第一次進站時可以選「不用了」。
---
