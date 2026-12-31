# 更新 SOP（shadcn 參考專案）

> 觸發語：使用者說「**更新 shadcn 參考專案**」、"update the shadcn reference"、"sync shadcn" 等。AI 依本文件逐步執行，不要跳步驟。
> 更新必須在**可連網的機器**上進行；完成後再把專案帶進離線環境。

## 0. 前置條件

- Node 22 以上（見 `.nvmrc`）、npm、git，且能連到 GitHub、ui.shadcn.com 和 npm。
- 工作樹乾淨：`git status` 沒有未提交的變更。
- 已安裝依賴：`npm install`。要跑完整驗證，還需要安裝 Playwright 瀏覽器：`npx playwright install chromium`。

## 1. 記錄目前版本

```bash
node -e "const m=require('./reference/manifest.json');console.log(m.release, m.upstream.commit, m.cli)"
```

記下 release、upstream commit 和 CLI 版本，最後回報時要用。

## 2. 同步上游

```bash
npm run sync                         # 抓上游 main 的最新 commit
# 或鎖定特定 commit：
npm run sync -- --commit <sha>
```

同步會做這些事（細節見 `scripts/sync/index.ts`）：

- 稀疏 clone 上游，只取需要的路徑。
- 改寫 import 和圖示，把遠端圖片換成本地佔位圖，隔離無法解析的檔案。
- 轉換文件，用 CLI 安裝元件（`components/ui` 和 RTL 版 `components/ui-rtl`）。
- 依上游的版本線安裝 npm 套件。
- 產生 `api.md`、`examples.md`、`deps.md`、索引、manifest、本地 registry（`public/r`），並鏡像 colors 和 `index.json`。

同步會印出 `upstream checkout: <路徑> @ <commit>`，這是暫存資料夾裡的上游 clone。之後需要 `<clone>` 的指令（`--upstream-dir`、`--print-hash`）都用這個路徑，可以省下重新下載。

同步失敗時（前置條件已要求工作樹乾淨，所以可以整個還原）：

```bash
git checkout -- .
git clean -fd          # node_modules、.next 在 .gitignore 裡，不會被刪
npm install            # 讓 node_modules 回到 package-lock.json 的狀態
```

然後依錯誤訊息處理：

- **上游路徑不存在**：上游改了目錄結構。修改 `scripts/sync/config.ts` 的 source map，再重跑同步。
- **網路錯誤**：確認可以連到 GitHub 和 ui.shadcn.com。

## 3. 閱讀同步報告，並先向使用者摘要

打開 `reference/SYNC-REPORT.md`，逐段檢查：

| 段落 | 處理方式 |
|---|---|
| Added / Removed / Changed | 摘要給使用者，例如新增了哪些元件或 demo、刪除了什麼 |
| Unresolved imports / Quarantined | 新出現的項目要判斷：能用 override 救回就寫 override（見 `scripts/sync/overrides/README.md`）；確定是官網專用的，就記到 `scripts/sync/config.ts` 末尾的說明 |
| Unconverted MDX | 同一種標籤出現在多個檔案 → 在 `scripts/sync/mdx-to-md.ts` 加規則，**先寫測試**；只出現一次就保留，並在報告中說明 |
| Overrides: `stale` | 上游改了被 override 的檔案。重新比對上游新內容，更新 override，再用 `npm run sync -- --upstream-dir <clone> --print-hash <path>` 取得新的 hash，填回 override 的第一行 |
| New npm packages | 確認合理，版本已寫進 `package.json` |
| UI items missing / extra | 上游增減了 ui 元件，確認沒有遺漏 |
| Live drift | 同一個 commit 重跑，`components/ui`、`components/ui-rtl` 或鏡像的 `public/r/colors/*`、`public/r/index.json` 內容卻變了（這些取自線上 ui.shadcn.com），要列出來給使用者看 |
| Guides needing review | 下一步要處理的指南清單 |

**在動手修改教材之前，先把以上摘要回報給使用者。**

## 4. 更新教材層（authored）

- **新元件**：
  - 在 `reference/categories.json` 加上分類和層級（full / short / generated）。
  - 依 `reference/components/dialog/AI-GUIDE.md`、`reference/components/field/AI-GUIDE.md` 的格式撰寫 `AI-GUIDE.md` 和 `snippets/`。
  - 需要的話，更新 `reference/TASKS.md`。
- **被標記需要檢查的指南**：只看報告列出的「變動輸入」，修改受影響的段落。
- **上游刪除的元件**：把它的 `AI-GUIDE.md` 和 `snippets/` 移到 `reference/_archived/<name>/`，並從 `categories.json` 和 `TASKS.md` 移除。
- **每份改過的指南都要打戳記**：

```bash
npm run guide:stamp -- <key>         # 例：dialog、ai-elements/chat
```

- 如果有新 snippet，重跑一次同步，讓它出現在網站上：`npm run sync -- --upstream-dir <clone> --skip-install`。

## 5. 驗證

```bash
npm run verify
```

必須全部通過，檢查項目包括：

- 單元測試、型別檢查
- Radix 寫法和離線檢查（`asChild`、`@radix-ui`、`next/font/google`）
- 一致性檢查
- 建置
- Playwright 逐頁渲染和 overlay 測試
- 兩個 starter 透過本地 registry 安裝並建置

沒有瀏覽器的環境可以用 `--no-browser`。

## 6. 版本號、CHANGELOG、commit

- release 由同步自動決定：格式是 `YYYY.MM`（取上游 commit 的日期），同一個月第二次更新會加 `.2`。也可以用 `--release <tag>` 指定。
- 在 `CHANGELOG.md` 最上方新增一段，標題用新的 release，寫明 upstream commit、CLI 版本、主要變更和 override 變更。
- 提交到本機 git（**不要 push**）：

```bash
git add -A
git commit -m "chore: sync shadcn reference <release> (upstream <short sha>)"
```

## 7. 帶進離線環境

```bash
git bundle create shadcn-reference-<release>.bundle --all
```

到離線機器上：

```bash
git clone shadcn-reference-<release>.bundle shadcn-reference
cd shadcn-reference && npm install            # 從內部 npm 鏡像安裝
```

如果離線機器上已經有舊版，在舊版資料夾裡執行：

```bash
git pull <path>/shadcn-reference-<release>.bundle
npm install
```

## 已知例外（不是錯誤）

- `components/ui` 和 `components/ui-rtl` 是由 CLI 從**線上** registry 安裝的，不受上游 commit 鎖定；`public/r/colors/*.json` 和 `public/r/index.json` 也是從線上 ui.shadcn.com 鏡像的。同一個 commit 重跑也可能有差異，報告的 Live drift 段落會列出來。鏡像檔任何一個下載失敗，同步就會直接失敗（避免離線 `shadcn add`/`info` 壞掉）。
- `--only` 子集同步只供開發同步工具時使用：它會清掉所有產生的內容、只匯入子集，下一次完整同步的報告會變成「initial import」。正式更新不要用。
- 同步安裝新套件時，`package-lock.json` 會跟著變動。
- 官網專用的 `preview`、`preview-02` blocks 一律會被隔離，原因寫在 `scripts/sync/config.ts`。
