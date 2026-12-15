---
linkTitle: 國一數學
title: 國一數學
summary: 國一數學上下學期六次段考常考題，每題至少兩種解法附圖解，每份精選考卷可以直接下載，每天新增一題。
seo:
  title: 國一數學段考一題多解：一元一次方程式、整數、分數｜{brand}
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

**闖關練習：**[負數地下城](integers/)（整數與數線）和[天平神殿](equation/)（一元一次方程式），各分三條路線，最後解開石門的密碼。

{{< hook title="來回共 50 分鐘，單程多遠？" source="出自國一講義例題 14（一元一次方程式的應用）" pic="g7-trip" >}}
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

{{< solution title="解法三：用速率比反推時間比（不用列方程式）" pic="g7-trip-m3" >}}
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

## 段考一題多解題庫

國一上、下六次段考，每次挑 3 題，每題至少兩種解法。每份精選考卷也可以直接下載。另外每天會新增一題，跟著學校進度出，放在題庫最後的「12 月每日新題」。

{{< unit-bank grade="g7" >}}

{{< yiti grade="g7" >}}

{{< notes grade="g7" kind="unit" >}}

{{< notes grade="g7" title="每日重點整理" >}}

## 單元重點整理與例題

- [國一上第三次段考 3-1～3-3 一元一次方程式](g7-final-3/)
- [例題 3：分式化簡陷阱](example-3/)
