---
title: 吳宗展的國中小數學教學
type: landing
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
        - 國小到高中數學
      buttons:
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
      chips: [國一, 國二, 國三, 期末考樣卷, 國小, 上課與聯絡]
      routes:
        - keys: [國一, 七年級, 7年級, 一元一次, 一題多解]
          url: courses/g7-math/
        - keys: [國二, 八年級, 8年級, 聯立]
          url: courses/g8-math/
        - keys: [國三, 九年級, 9年級, 會考, 一元二次]
          url: courses/g9-math/
        - keys: [樣卷, 段考, 期末, 期中, 考卷, 考古題, 月考]
          url: courses/exam-notes/
        - keys: [小三, 三年級]
          url: courses/elementary/g3/
        - keys: [小五, 五年級]
          url: courses/elementary/g5/
        - keys: [小六, 六年級]
          url: courses/elementary/g6/
        - keys: [混班]
          url: courses/elementary/mixed/
        - keys: [國小, 小學]
          url: courses/elementary/
        - keys: [上課, 聯絡, line, email, 信箱, 補習, 家教, 報名, 時間, 費用, 學費, 試聽]
          url: '#contact'
        - keys: [影片, youtube, 頻道]
          url: https://www.youtube.com/@ZONG-JHANWu
        - keys: [半導體, 科普, 晶片]
          url: science/
        - keys: [經歷, 履歷, 台積電, 學歷]
          url: experience/
        - keys: [關於, 老師, 吳宗展, 鐵人]
          url: '#about'
    design:
      spacing:
        padding: ['0', '0', '0', '0']
  # 第二屏：國一、國二、國三三張專區卡片
  - block: zz-zones
    id: zones
    content:
      title: 國中專區
      text: 每個專區的第一題都是「一題多解」：同一題，三種想法。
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
        - grade: 國二
          topic: 二元一次聯立方程式
          hook: 一題多解還在整理，期末考樣卷可以先下載來練。
          cta: 進入國二
          url: courses/g8-math/
          pdf: /uploads/quiz-samples/g8/g8a-3.pdf
          coming: true
        - grade: 國三
          topic: 一元二次方程式
          hook: 一題多解還在整理，期末考樣卷可以先下載來練。
          cta: 進入國三
          url: courses/g9-math/
          pdf: /uploads/quiz-samples/g9/g9a-3.pdf
          coming: true
  - block: zz-more
    content:
      items:
        - title: 國小專區
          text: 小三、小五、小六和混班的教材準備中。
          links:
            - text: 進入國小
              url: courses/elementary/
        - title: 關於我
          id: about
          text: 我是吳宗展，在成大讀半導體博士，晚上教國小到高中數學。之前在台積電做過離子佈植設備工程師。課餘玩鐵人三項，相信數學跟耐力一樣，是練出來的。
          photos:
            - src: media/photos/suit.jpg
              alt: 吳宗展
            - src: media/photos/triathlon.jpg
              alt: 吳宗展鐵人三項完賽
              caption: 鐵人三項完賽
          links:
            - text: 經歷
              url: experience/
            - text: 半導體科普
              url: science/
            - text: 全部段考樣卷
              url: courses/exam-notes/
        - title: 聯絡我
          id: contact
          text: 想問上課時間、孩子的程度或教材，用 LINE 或 Email 找我都可以。<br>LINE：0988766027<br>Email：wzongzhan@gmail.com
          links:
            - text: 寄 Email 給我
              url: mailto:wzongzhan@gmail.com
---
