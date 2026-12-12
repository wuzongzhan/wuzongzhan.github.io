# 數學腦開發中

吳宗展老師的國小～國中數學教學網站：小五到國三一題多解、段考題、每日一題附圖解、AMC 8 資優競賽入門。

網站：https://wuzongzhan.github.io/

## 兩套外觀

- **筆記本**（淺色模式）：米白方格紙、藍筆字、螢光筆畫重點。
- **黑板**（深色模式）：黑板綠、粉筆白字、粉筆黃重點。

訪客第一次來時跟著手機或電腦的深淺色設定，右上角的按鈕可以切換。

## 要改成自己的網站，改這些地方

| 要改的 | 在哪裡 |
| --- | --- |
| 品牌名、老師名字、分享圖說明、兩套外觀的顏色和標題字型 | `config/_default/params.yaml` 最下面的 `zz:` |
| 網站名稱、介紹文字、GA 追蹤碼 | `config/_default/params.yaml` 的 `hugoblox:` |
| 選單 | `config/_default/menus.yaml` |
| 首頁內容（標語、按鈕、標籤） | `content/_index.md` |
| Logo、頭像、分享圖 | `assets/media/`（`logo.svg`、`icon.png`、`sharing.*.png`） |
| 題目、答案、重點整理 | `data/*.json` |
| 附圖 | `assets/figs/*.svg` |

版型、樣式和對答案程式在 `layouts/`、`assets/css/`、`assets/js/`，裡面不放個人資料。

## 自動檢查

每個要合併進 main 的 PR 都會跑 `build-and-verify`：驗算每題答案、檢查附圖和公式、建置網站、檢查站內連結（`scripts/verify-content.mjs`）。

## 授權

- 網站內容（題目、解法、圖、文章）：© 吳宗展，採用 CC BY-NC-ND 4.0。
- 底層版型來自 [Hugo Blox](https://github.com/HugoBlox/kit)，MIT 授權，見 `LICENSE.md`。
