# 題庫對照歷屆試題：執行流程（給 Muse）

> 先讀 [SPEC.md](SPEC.md)。這份是照順序做的步驟，每一步有要跑的指令、做完的檢查，和**要停下來等老師**的地方（標 🛑）。
> 你沒有之前的對話紀錄也能做：需要的規則都寫在 SPEC 和這份裡。看不懂或兩份文件互相矛盾時，停下來問老師，不要自己猜。

## 0. 規則（整個流程都適用）

- **公開網站 repo 不放任何原題內容**：考卷 PDF、逐題筆記、判定檔、報告都只放私人 repo。網站 repo 的 commit、PR 標題和說明也不要貼原題文字。
- **每一批的順序固定：逐題筆記 → 總整理 → 🛑 老師看總整理 → 比對報告 → 🛑 老師核准 → 套用。** 不能從筆記直接跳到比對。
- **老師沒核准的報告，不改網站。** 工具 `apply` 沒有 `approved_by` 會拒絕，不要手動繞過。
- **老師沒點頭，不補題。** 補題一律草稿 PR、不開自動合併（第 5A 步）。
- 網站 repo：`wuzongzhan/wuzongzhan.github.io`，主分支 `main`，有 CI 檢查 `build-and-verify`，有自動合併。
- 每天早上另一個流程會在 `data/*.json` 加每日新題。改網站前一定從最新的 `main` 開分支；PR 有衝突時，**不要手動合併 JSON**，丟掉分支，從新的 `main` 重開，再跑一次 `apply`（工具可以重跑，結果一樣）。
- 回報給老師時用中文，給網址（老師不要截圖，要直接貼網址）。

## 1. 網站先支援「類題」標籤 🛑

只做一次。目的：讓 `problem_tags.json` 的 `past` 能在題目頁顯示（規格見 SPEC 第 8 節）。

1. `git checkout main && git pull`，開分支 `exam-audit/past-tag`。
2. 改這四個檔：
   - `content/problems/_content.gotmpl`：讀 `$t.past`，照 SPEC 第 8 節的表算出顯示文字和彙整標籤；彙整標籤加進 `$tagList`；顯示用的清單放進 `$params`（例如 `"past" (slice (dict "label" "113 會考類題" "tag" "會考類題" "hint" "解法和 113 年會考第 23 題相同，數字不同"))`）。
   - `layouts/_shortcodes/problem.html`：在 `zz-tagrow` 難度標籤後面，用 `_zztag` 的方式輸出 `zz-tagchip--past` 標籤（連到彙整標籤頁，`title` 放提示），最多兩個，其餘顯示「+N」。
   - `assets/css/custom.css`：加 `.zz-tagchip--past`（實線框、強調色），參考 `.zz-tagchip--level`。
   - `scripts/verify-content.mjs`：在 problem_tags 那段檢查 `past`（SPEC 第 8 節「檢查」）。
   - `data/problem_tags.json` 的 `_說明`：補一句「past 是對到的歷屆試題（類題標籤）」。
3. 本機測試：暫時在某一題加 `past`（例如 `g9-b1-q10` 加 `{"exam":"會考","year":"113","no":"23"}`），跑：
   ```bash
   node scripts/verify-content.mjs
   hugo --gc -d /tmp/pub
   grep -o '113 會考類題' /tmp/pub/problems/g9-b1-q10/index.html
   ls /tmp/pub/tags/ | grep 類題
   ```
   再加一個格式錯的 `past`（`"exam":"會考試"`），確認 `verify-content.mjs` 報錯。**測完把測試用的 `past` 都拿掉**，這個 PR 不帶任何標籤資料。
4. 開**草稿 PR**，標題「題目頁支援歷屆試題類題標籤」，說明寫 Before/After（Before：題目頁只有年級、單元、難度、解法標籤；After：有對到歷屆試題的題目會多一個「113 會考類題」標籤，目前還沒有任何題目有）。**不要開自動合併。**
5. 🛑 告訴老師 PR 網址，等老師合併。合併後才能做第 5 步的套用。

## 2. 準備私人 repo

1. 確認私人 repo 存在且是 Private（建議名稱 `wuzongzhan/exam-audit`）：`gh api repos/wuzongzhan/exam-audit --jq .private` 要印出 `true`。不存在或不是 Private → 🛑 停下來問老師。
2. 照 SPEC 第 6 節建資料夾：`papers/`、`notes/`、`notes/legacy/`、`decisions/`、`reports/`。
3. 兩個 repo 都 clone 到同一層，以下指令假設：
   ```
   ~/work/wuzongzhan.github.io
   ~/work/exam-audit
   ```

## 3. 讀考卷、寫逐題筆記（一個年級群一批）

順序（老師決定，照他主要教的範圍）：

| 批次 | 考卷 | 總整理（第 3A 步） | 產出的年級報告（第 4 步） |
|---|---|---|---|
| 1 | 會考 110～114 | 會考-總整理.md | g9、g8、g7 |
| 2 | AMC 8（2020、2022～2025）；國小段考 小三～小六各 5 份 | AMC8-總整理.md、國小段考-總整理.md | amc8；g6、g5、g4、g3 |
| 3 | 學測 111～115、分科 111～115；AMC 10、AMC 12 2021～2025 | 學測分科-總整理.md、AMC10-12-總整理.md | g12、g11、g10；amc10、amc12 |

每一批都是：第 3 步（筆記）→ 第 3A 步（總整理）🛑 → 第 4 步（比對）🛑 → 第 5 步（套用）。

每份考卷：
1. 下載官方 PDF（來源見 SPEC 第 2 節），存到私人 repo `papers/<考試>/`。下載被網站擋（403、驗證頁）→ 🛑 告訴老師哪幾份下載不了，請他手動下載放進去，先做下載得到的。
2. 拿到官方答案（會考、學測、分科在同一頁；AMC 在 AoPS 的 Answer Key 頁）。
3. 逐題寫 `notes/<考試>/<卷別>.json`（格式見 SPEC 第 4 節）。每題都要寫，包含不在題庫範圍的題。
4. 檢查：題數對（會考 25 選 + 非選；AMC 25；學測依當年結構），每題都有 `grade`、`unit`、`givens`、`ask`、`key_idea`、`answer`。
5. 國小段考卷的選法：同年級 5 份來自不同學校，110 學年以後，上下學期都有。卷子的學校和考別寫在檔名和 `source`。**老師還沒決定用哪幾份（SPEC 第 7.1 節 TODO）**，選好的清單只算暫定，寫在國小段考總整理的開頭請老師確認。
6. Commit 到私人 repo：`git commit -m "筆記：會考 113"`。

舊筆記：私人 repo 建好後 `notes/legacy/` 會有之前整理的會考 112、113、學測 115、AMC 2024、國小 6 份的表格。可以參考，但正式筆記照新格式重寫（補數字和條件）。

## 3A. 寫這一批的總整理 🛑

這一批的逐題筆記全部寫完、檢查過，才做這步。**還沒做這步、老師還沒看過，不要開始第 4 步的比對。**

1. 匯出這一批要對的年級題庫（後面比對也會用到）：
   ```bash
   cd ~/work/wuzongzhan.github.io && git checkout main && git pull
   python3 scripts/exam-audit/audit.py dump --grade g9 > ~/work/exam-audit/reports/bank-g9.md
   ```
2. 照 SPEC 第 4.1 節寫 `~/work/exam-audit/reports/<考試>-總整理.md`：最重要的結論、各單元出題數（五年逐年＋合計＋題庫現有，標必考和很少考）、常考題型（解法、情境、陷阱，附年度題號）、題庫缺口（單元、題型、年度題號、題庫最接近的題、建議補幾題）。
3. 缺口每一項都要在題庫匯出裡查過。
4. Commit 到私人 repo：`git commit -m "總整理：會考 110～114"`，push。
5. 🛑 告訴老師總整理的網址（私人 repo 裡那個檔案的 GitHub 網址），停下來等他看過。
   - 老師有意見 → 照他的話改，push，回覆他改了什麼。
   - 老師說可以 → 才開始第 4 步。
   - 老師說要補哪些缺口 → 記下來，比對做完再照第 5A 步補。**老師沒說要補，不補。**

## 4. 比對一個年級、產生報告 🛑

前提：這一批的總整理老師看過了（第 3A 步）。

以 g9 為例，其他年級換代碼（g3～g12、amc8、amc10、amc12）。

1. 匯出題庫：
   ```bash
   cd ~/work/wuzongzhan.github.io && git checkout main && git pull
   python3 scripts/exam-audit/audit.py dump --grade g9 > ~/work/exam-audit/reports/bank-g9.md
   ```
   這份照單元排好，每題有 key、單元、難度、題目、選項、答案。
2. 找候選：把筆記裡 `grade` 是 g9 的題目照 `unit` 分組。對題庫裡每一題，跟**同單元**的歷屆題比；單元相近的（例如「二次函數」和「二次方程式」）也看一下。
3. 判定：照 SPEC 第 3 節的定義和兩個問題判。每一題寫一項進 `decisions/g9.json`，**這個年級的每一題都要有一項**（不標也要寫，`reason` 一句話）。在「類題」和「不標」之間拿不準的，判**待定**：`verdict` 先寫 `不標`，加 `"unsure": true`，`reason` 寫為什麼拿不準，讓老師決定。
4. 「一樣」的題目寫新題（`replacement`），要求見 SPEC 第 7 節，**不能是單純計算題**：原題是計算題的，替換題要改成有情境、關係推導或陷阱，不能只換數字。寫完：
   - 新題拿去對一次筆記，確認新題不會又是「一樣」或「類題」。
   - `verify` 程式最後一行印出答案。
5. 檢查判定檔（不會改任何東西）：
   ```bash
   python3 scripts/exam-audit/audit.py check --decisions ~/work/exam-audit/decisions/g9.json
   ```
   要 0 個錯誤，而且沒有「還有 N 題沒有判定」的注意。
6. 產生報告：
   ```bash
   python3 scripts/exam-audit/audit.py report --decisions ~/work/exam-audit/decisions/g9.json > ~/work/exam-audit/reports/g9.md
   ```
   **報告一定要在套用之前產生**（套用後題庫題已經換掉，報告會對不起來）。
7. 在私人 repo 開 PR：分支 `report/g9`，標題「比對報告：國三（會考 110～114）」，說明第一行寫「一樣 N 題要換、類題 M 題要加標籤、待定 K 題請老師判斷」，附報告檔連結。
8. 🛑 告訴老師報告 PR 網址，等老師回覆：
   - 老師對某題有意見 → 照他的話改判定檔、重跑第 5、6 步、push 到同一個 PR，回覆他改了哪幾題。
   - 老師決定「待定」的題目 → 照他的決定改 `verdict`（類題或不標），拿掉 `unsure`。
   - **老師說核准（或合併報告 PR）** → 在判定檔填 `approved_by`（老師名字）、`approved_at`（日期）、`approval_link`（核准那則留言或 PR 的網址），commit 到私人 repo。
   - 一個年級可以一份報告，不用等前一個年級核准才做下一個，但套用要等各自的核准。

## 5. 套用到網站（老師核准後）

前提：第 1 步的 PR 已經合併。

```bash
cd ~/work/wuzongzhan.github.io
git checkout main && git pull
git checkout -b exam-audit/g9
python3 scripts/exam-audit/audit.py apply --decisions ~/work/exam-audit/decisions/g9.json
node scripts/verify-content.mjs
hugo --gc -d /tmp/pub
git add data assets/figs
git commit -m "國三題庫對照會考：換掉 N 題、加 M 個類題標籤"
git push -u origin exam-audit/g9
```

1. `verify-content.mjs` 要 0 個錯誤；`hugo` 不能有 ERROR。
2. 開 PR（不是草稿），標題「國三題庫對照會考 110～114：換 N 題、標 M 題類題」，說明列出換掉的 key 和加標籤的 key，**不要貼原題內容**。
3. 開自動合併：`gh pr merge <PR 編號> --auto --squash`。
4. 等 CI `build-and-verify` 通過、自動合併、GitHub Pages 部署完成（約 3～5 分鐘）。CI 失敗 → 看錯誤訊息修正，修不好 🛑 告訴老師。
5. 上線檢查：打開一題換掉的題目頁和一題類題的題目頁，例如
   `https://wuzongzhan.github.io/problems/g9-b1-q3/`、`https://wuzongzhan.github.io/problems/g9-b2-q7/`，確認新題、答案判分、附圖、標籤都正常；再看彙整頁 `https://wuzongzhan.github.io/tags/會考類題/`。
6. 回報老師（中文、直接給網址）：換了幾題、加了幾個標籤、兩三個題目頁網址、彙整頁網址。
7. 在私人 repo 的判定檔加 `"applied_pr": "<網站 PR 網址>"`，commit。

## 5A. 補題（老師說要補才做）🛑

總整理的題庫缺口，**老師點頭之前不補任何題**。要不要補、由誰寫、補幾題還沒定（SPEC 第 7.1 節 TODO），照老師當次的話做。

老師說要補時：
1. 從最新的 `main` 開分支 `exam-audit/fill-<考試>-<批號>`。
2. 照 SPEC 第 7 節寫題：不能是單純計算題、至少兩種解法、答案用程式驗算、附圖只在有幫助時畫、新題拿去對筆記不能又是一樣或類題。
3. `node scripts/verify-content.mjs` 0 個錯誤，`hugo` 沒有 ERROR。
4. 開**草稿 PR，不開自動合併**。說明列出每題的 key、單元、對應總整理哪一項缺口，不貼原題內容。
5. 🛑 告訴老師 PR 網址和兩三個預覽題目，等老師自己合併。

## 6. 全部做完

- 回報一次總表：每個年級 一樣／類題／不標 各幾題，網站 PR 清單。
- 之後新加的題目（每日新題等）不在這次範圍。若老師要持續檢查，新題用同一份 `notes/` 比對，流程同第 4、5 步。

## 附錄：常見問題

| 狀況 | 做法 |
|---|---|
| `check` 說「verify 印出…對不上」 | 程式算的和 `answers_entry` 不同，先確認哪個對，兩邊改成一致 |
| `check` 說新題單元或難度和原題不同 | 新題要維持原單元、原難度；真的要改就加 `unit_change_ok`／`level_change_ok` 並在 `reason` 說明，報告會讓老師看到 |
| 附圖名稱被用過 | 改成 `<key>-v2` |
| 網站 PR 有衝突 | 不要手動合併 JSON，從新的 `main` 重開分支，重跑 `apply` |
| 一題對到好幾題歷屆試題 | 全部寫進 `match`，網站最多顯示兩個標籤 |
| 歷屆題不屬於任何題庫單元 | 筆記照寫，比對時跳過 |
| 不確定判哪一種 | 照 SPEC 第 3 節的「拿不準」規則：類題和不標之間判待定（`unsure: true`），讓老師決定 |
| 筆記寫完想直接比對 | 不行，先寫總整理（第 3A 步）給老師看 |
| 總整理找到缺口想順手補題 | 不行，等老師說要補（第 5A 步），而且一律草稿 PR |
