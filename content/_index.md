---
title: 吳宗展的國中小數學教學
summary: 小五到國三數學一題多解：國中段考題與樣卷、國小依康軒南一翰林單元找題目，每天一題附圖解，還有 AMC 8 資優競賽入門。吳宗展老師整理。
seo:
  title: 數學腦開發中｜吳宗展的國中小數學：一題多解・段考題・每日一題
type: landing
math: true
sections:
  # 第一屏：頻道名＋標語（標語可以改）
  - block: zz-hero
    content:
      kicker: 吳宗展的數學頻道
      channel: 數學腦開發中
      slogan: 一題多解，練出數學腦。
      tags:
        - 成大半導體博士生
        - 前台積電設備工程師
        - 小五到國三數學
      buttons:
        - text: 看國小專區
          url: '#elem'
        - text: 看國中專區
          url: '#zones'
        - text: YouTube 頻道
          url: https://www.youtube.com/@ZONG-JHANWu
    design:
      spacing:
        padding: ['0', '0', '0', '0']
  - block: zz-find
    content:
      title: 想找什麼？輸入關鍵字直接過去
      placeholder: 例如：國一、樣卷、期末考、上課
      chips: [國小專區, 小五, 小六, 練功房, 國一, 國二, 國三, AMC 8, 期末考樣卷, 上課與聯絡]
      routes:
        - keys: [國一, 七年級, 7年級, 一元一次, 一題多解]
          url: courses/g7-math/
        - keys: [國二, 八年級, 8年級, 聯立]
          url: courses/g8-math/
        - keys: [國三, 九年級, 9年級, 會考, 一元二次]
          url: courses/g9-math/
        - keys: [重點, 重點整理, 整理, 公式, 三心, 外心, 內心, 重心]
          url: courses/exam-notes/#notes
        - keys: [樣卷, 段考, 期末, 期中, 考卷, 考古題, 月考]
          url: courses/exam-notes/
        - keys: [小五, 五年級]
          url: courses/elementary/g5/
        - keys: [小六, 六年級]
          url: courses/elementary/g6/
        - keys: [練功房, 計算, 加減乘除, 四則, 徽章, 練功]
          url: courses/elementary/dojo/
        - keys: [康軒, 南一, 翰林, 版本, 單元]
          url: courses/elementary/
        - keys: [競賽, 資優, 挑戰, 奧林匹亞, amc, amc8, amc 8]
          url: courses/competition/
        - keys: [國小, 小學, 國小專區]
          url: courses/elementary/
        - keys: [上課, 聯絡, line, email, 信箱, 補習, 家教, 報名, 時間, 費用, 學費, 試聽]
          url: '#contact'
        - keys: [影片, youtube, 頻道]
          url: https://www.youtube.com/@ZONG-JHANWu
        - keys: [經歷, 履歷, 台積電, 學歷]
          url: experience/
        - keys: [關於, 老師, 吳宗展, 鐵人]
          url: '#about'
    design:
      spacing:
        padding: ['0', '0', '0', '0']
  # 今日一題：小五、小六、國一、國二、國三、AMC 各有一題，每天自動換
  - block: zz-daily
    id: daily
    content:
      kicker: 今日一題多解
      title: 每天一題，練出數學腦
      start: '2026-12-12'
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
      countdown:
        date: '2027-01-11'
        label: 離期末考還有
        note: 國中約 1/11～1/19 考，依學校而定
      cards:
        - grade: 國一
          topic: 一元一次方程式
          hook: 來回共 50 分鐘，去程時速 18 公里，回程時速 12 公里，單程多遠？
          cta: 看三種解法
          url: courses/g7-math/
          pdf: /uploads/quiz-samples/g7/g7a-3.pdf
          pic: g7-trip
        - grade: 國二
          topic: 梯形
          hook: 等腰梯形三邊都是 6 公分，底角 60°，面積是多少？
          cta: 看三種解法
          url: courses/g8-math/#g8b-3-q7
          pic: card-g8-trap
          pdf: /uploads/quiz-samples/g8/g8a-3.pdf
        - grade: 國三
          topic: 相似形
          hook: 身高 1.6 公尺的人走近路燈 2 公尺，影子從 2.4 公尺變成 1.6 公尺，路燈多高？
          cta: 看兩種解法
          url: courses/g9-math/#g9a-1-q7
          pic: g9a-1-q7
          pdf: /uploads/quiz-samples/g9/g9a-3.pdf
  - block: zz-more
    content:
      items:
        - title: 資優競賽
          text: 從 AMC 8 開始：五選一，數論、計數、代數、幾何都有，先用自己的方法算，再看最漂亮的解法。
          links:
            - text: AMC 8 入門
              url: courses/competition/
        - title: 關於我
          id: about
          text: 我是吳宗展，在成大讀半導體博士，晚上教數學，主要帶小五到國三。之前在台積電做過離子佈植設備工程師。課餘玩鐵人三項，相信數學跟耐力一樣，是練出來的。
          photos:
            - src: media/photos/suit.jpg
              alt: 吳宗展
            - src: media/photos/triathlon.jpg
              alt: 吳宗展鐵人三項完賽
              caption: 鐵人三項完賽
          links:
            - text: 經歷
              url: experience/
            - text: 全部段考樣卷
              url: courses/exam-notes/
        - title: 聯絡我
          id: contact
          text: 想問上課時間、孩子的程度或教材，用 LINE 或 Email 找我都可以。<br>LINE：0988766027<br>Email：wzongzhan@gmail.com
          links:
            - text: 寄 Email 給我
              url: mailto:wzongzhan@gmail.com
---
