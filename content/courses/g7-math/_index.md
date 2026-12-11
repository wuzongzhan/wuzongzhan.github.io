---
linkTitle: 國一數學
title: 國一數學
date: 2026-12-10
weight: 10
type: docs
math: true
tags:
  - Course
  - 國一
  - 數學

content_meta:
  content_type: 'Course'
  difficulty: 'Beginner'
---

{{< hook title="來回共 50 分鐘，單程多遠？" source="出自國一講義例題 14（一元一次方程式的應用）" >}}
某人從甲地到乙地，再沿原路回到甲地，來回共花 50 分鐘。去程時速 18 公里，回程時速 12 公里。請問甲、乙兩地相距多少公里？
{{< /hook >}}

{{< solution title="解法一：設距離（最直覺）" >}}
設單程距離為 $d$ 公里。時間＝距離÷速率，去程加回程等於 50 分鐘，也就是 $\frac{5}{6}$ 小時：

$$
\begin{aligned}
\frac{d}{18}+\frac{d}{12} &= \frac{5}{6} \\
2d+3d &= 30 \qquad (\text{兩邊同乘 }36) \\
5d &= 30 \\
d &= 6
\end{aligned}
$$

**答：6 公里。**

驗算：去程 $6\div 18=\frac{1}{3}$ 小時＝20 分鐘，回程 $6\div 12=\frac{1}{2}$ 小時＝30 分鐘，合計 50 分鐘。
{{< /solution >}}

{{< solution title="解法二：設去程時間（換個未知數）" >}}
設去程花 $t$ 小時，回程就花 $\left(\frac{5}{6}-t\right)$ 小時。去程和回程走的是同一段路：

$$
\begin{aligned}
18t &= 12\left(\frac{5}{6}-t\right) \\
18t &= 10-12t \\
30t &= 10 \\
t &= \frac{1}{3}
\end{aligned}
$$

距離 $=18\times\frac{1}{3}=6$。**答：6 公里。**

驗算：回程 $\frac{5}{6}-\frac{1}{3}=\frac{1}{2}$ 小時，$12\times\frac{1}{2}=6$，兩邊一樣長。
{{< /solution >}}

{{< solution title="解法三：用速率比反推時間比（不用列方程式）" >}}
同一段路，速率越快，花的時間越少，時間比就是速率比倒過來：

$$
\begin{aligned}
\text{速率比} \quad 18:12 &= 3:2 \\
\text{時間比} \quad t_{\text{去}}:t_{\text{回}} &= 2:3
\end{aligned}
$$

把 50 分鐘照 $2:3$ 分開：去程 20 分鐘，回程 30 分鐘。

距離 $=18\times\frac{20}{60}=6$。**答：6 公里。**

驗算：$12\times\frac{30}{60}=6$，回程也是 6 公里。
{{< /solution >}}

{{< callout kind="trap" title="兩個常見陷阱" >}}
1. **單位沒換**：速率是「公里／小時」，50 分鐘要先換成 $\frac{5}{6}$ 小時，不能直接用 50。
2. **平均速率不是 15**：來回平均速率是總距離÷總時間 $=12\div\frac{5}{6}=14.4$，不是 $(18+12)\div 2=15$。
{{< /callout >}}

{{< callout kind="note" title="同一題，三種思考層次" chibi="good" >}}
解法一設距離，最直覺；解法二換成設時間，練習換未知數；解法三看到速率比就知道時間比，連方程式都不用列。
{{< /callout >}}

## 段考樣卷

每次段考一份小考樣卷：第 1 頁是整份題目，第 2 頁挑 2～3 題示範「一題多解」。

| 學期 | 第一次段考 | 第二次段考 | 第三次段考 |
| --- | --- | --- | --- |
| 國一上 | [樣卷](/uploads/quiz-samples/g7/g7a-1.pdf) | [樣卷](/uploads/quiz-samples/g7/g7a-2.pdf) | [樣卷](/uploads/quiz-samples/g7/g7a-3.pdf) |
| 國一下 | [樣卷](/uploads/quiz-samples/g7/g7b-1.pdf) | [樣卷](/uploads/quiz-samples/g7/g7b-2.pdf) | [樣卷](/uploads/quiz-samples/g7/g7b-3.pdf) |

## 目前進度

- 3-1～3-3 一元一次方程式重點整理已完成，共 16 題例題
- AI 教學影片先做必考題，進階題後面做
- 例題 3 分式化簡陷阱的教學影片製作中，完成後放在 YouTube 頻道

## 單元重點整理與例題

- [國一上第三次段考 3-1～3-3 一元一次方程式](g7-final-3/)
- [例題 3：分式化簡陷阱](example-3/)
