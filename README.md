# shadcn-ui-guide-project

**給 AI 程式助理用的 shadcn/ui（Base UI）離線參考專案。**

這個專案收錄了 shadcn/ui 官方能取得的全部 Base UI 內容：文件、範例、變體大全、blocks、圖表，以及官方 AI skill。另外加上為 AI 撰寫的使用教材、可以離線安裝的本地 registry，還有 Next.js / Vite 兩個 starter。

它的目的是讓 Claude Code 這類 AI 助理在**無法連網的環境**開發**新的 Next.js / Vite 專案**時，有一份完整、經過驗證、可以直接照著做的參考。

> 非官方專案。官方內容來自 [shadcn-ui/ui](https://github.com/shadcn-ui/ui)（MIT 授權），授權條款見 [`reference/LICENSE-shadcn.md`](reference/LICENSE-shadcn.md)。

| 項目 | 內容 |
|---|---|
| 元件庫 | shadcn/ui，底層 **Base UI**，樣式 `base-nova`，圖示 `lucide` |
| 版本 | release `2026.12`，上游 commit `00d00f6`，shadcn CLI 4.24.1 |
| 驗證環境 | Next.js 16.5.3、React 19.3.1、Tailwind CSS 4、`@base-ui/react` 1.10.0（完整清單：[`reference/VERSIONS.md`](reference/VERSIONS.md)） |
| 使用環境 | 離線，只需要內部 npm 鏡像；只有更新本專案時才需要網路 |

---

## 特色

- **官方內容全部收錄**：66 個元件文件頁、21 個 AI Elements、約 600 個章節 demo、69 個變體大全、28 個 blocks、70 個圖表（從 Radix 版改寫成 Base UI），以及表單、深色模式、RTL、安裝、CLI、registry 等官方指南和 changelog。
- **為 AI 撰寫的教材**：80 份 `AI-GUIDE.md`，每份都有「何時使用、組成結構、使用模式、樣式客製、擴充方式、無障礙、常見陷阱、離線整合清單」等章節，搭配 87 個可以編譯也能渲染的 snippet。指南內容都對照過實際安裝的原始碼和型別定義。
- **省 token 的查找方式**：任務查找表 [`reference/TASKS.md`](reference/TASKS.md)、總索引 [`reference/INDEX.md`](reference/INDEX.md)（附各檔案的 token 估計）、[`reference/llms.txt`](reference/llms.txt)，每個元件的資訊也拆成幾個小檔案。
- **離線也能用 `shadcn add`**：[`public/r/`](public/r) 是本地 registry，每個項目都自包含它需要的檔案；配合零依賴的本機伺服器，在斷網狀態下也能安裝元件和 block。
- **兩個離線 starter**：[`templates/starter-next`](templates/starter-next)、[`templates/starter-vite`](templates/starter-vite)，不用 Google 字型、不載入遠端資源，複製後 `npm install` 就能開始開發。
- **只用 Base UI 寫法**：不會出現 `asChild` 或 `@radix-ui/*`。[`reference/guides/radix-habits-to-avoid.guide.md`](reference/guides/radix-habits-to-avoid.guide.md) 列出常見的 Radix 舊寫法和對應的 Base UI 寫法。
- **可以重複更新**：同步程式會把上游鎖定在某個 commit。同一個 commit 重跑結果完全一致，更新時也會產生差異報告。

## 快速開始

```bash
git clone https://github.com/DanielMingHsiang/shadcn-ui-guide-project.git
cd shadcn-ui-guide-project
npm install
npm run dev          # http://localhost:3000，瀏覽所有元件、demo、block、圖表與指南
```

需要 Node 22 以上（見 [`.nvmrc`](.nvmrc)）。

## 給 AI 用

AI 的入口是 [**`AGENTS.md`**](AGENTS.md)。Claude Code 會透過 `CLAUDE.md` 自動載入它。AI 會依照下面的順序查資料：

1. [`reference/TASKS.md`](reference/TASKS.md)：用任務找檔案，例如登入頁、表單驗證、資料表格、側邊欄、聊天介面。
2. [`reference/INDEX.md`](reference/INDEX.md)：每個元件一行。
3. 元件資料夾 `reference/components/<name>/`（AI Elements 在 `reference/ai-elements/<name>/`）：

   | 檔案 | 內容 |
   |---|---|
   | `AI-GUIDE.md` | 使用方式、模式、陷阱（自寫） |
   | `docs.official.md` | 官方文件原文 |
   | `api.md` | 匯出項目、variants、props（從原始碼和型別產生） |
   | `examples.md` | 所有相關的官方 demo、變體大全、block |
   | `deps.md` | 要安裝的檔案、npm 套件和離線安裝指令 |
   | `snippets/*.tsx` | 自寫範例，可以編譯也能渲染 |

## 在其他專案使用（離線環境）

1. 把本專案放在你的專案旁邊，例如 `../shadcn-reference`，並讓 Claude Code 能讀取它：

   ```bash
   claude --add-dir ../shadcn-reference
   ```

   或在目標專案的 `.claude/settings.local.json` 加上：

   ```json
   { "permissions": { "additionalDirectories": ["../shadcn-reference"] } }
   ```

2. 把 [`reference/target-project-snippet.md`](reference/target-project-snippet.md) 的內容貼進目標專案的 `CLAUDE.md`，並把 `<REF_ROOT>` 換成實際路徑。
3. 新專案：複製 starter，再 `npm install`（從內部 npm 鏡像安裝）。
4. 安裝元件：

   ```bash
   # 在參考專案中啟動本機 registry（保持執行）
   node ../shadcn-reference/scripts/registry-serve.mjs

   # 在目標專案中安裝
   REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/dialog.json
   ```

   PowerShell：`$env:REGISTRY_URL="http://127.0.0.1:4319/r"; npx shadcn add http://127.0.0.1:4319/r/dialog.json`

完整步驟見 [`reference/guides/offline-integration.guide.md`](reference/guides/offline-integration.guide.md)。

## 目錄結構

```text
├── AGENTS.md                  AI 入口（CLAUDE.md 會載入它）
├── UPDATE-SOP.md              更新流程
├── CHANGELOG.md               版本紀錄
├── reference/                 給 AI 讀的知識庫
│   ├── TASKS.md  INDEX.md  llms.txt  VERSIONS.md  SYNC-REPORT.md
│   ├── components/<name>/     官方文件、API、範例清單、依賴、AI 指南、snippet
│   ├── ai-elements/<name>/
│   ├── guides/                官方指南（*.official.md）與跨元件指南（*.guide.md）
│   ├── theming/  hooks/  blocks/  charts/  changelog/  official-skills/
├── registry/                  官方程式碼：examples、showcase、blocks、charts
├── components/ui/             安裝的元件（RTL 版在 components/ui-rtl/）
├── public/r/                  本地離線 registry
├── templates/                 Next.js / Vite starter
├── app/                       驗證網站
├── scripts/                   sync（同步）、verify（驗證）、registry-serve（本機 registry）
└── .claude/skills/shadcn/     官方 shadcn skill（原樣收錄）
```

## 指令

| 指令 | 用途 |
|---|---|
| `npm run dev` / `npm run build` | 驗證網站 |
| `npm test` | 同步與驗證工具的單元測試 |
| `npm run verify` | 完整驗證：測試、型別、Radix 寫法與離線檢查、一致性、建置、Playwright 逐頁渲染、starter 離線安裝（可加 `--no-browser`、`--skip-starters`） |
| `npm run sync` | 從上游重新同步（需要網路，見 [`UPDATE-SOP.md`](UPDATE-SOP.md)） |
| `node scripts/registry-serve.mjs` | 啟動本機離線 registry（4319 埠） |

`npm run verify` 的 Playwright 步驟需要先安裝瀏覽器：`npx playwright install chromium`。

## 更新

在可以連網的機器上，對 AI 說「**更新 shadcn 參考專案**」，或照 [`UPDATE-SOP.md`](UPDATE-SOP.md) 手動執行：同步 → 閱讀差異報告 → 更新教材 → 驗證 → 記錄版本。

要帶進離線環境時：

```bash
git bundle create shadcn-reference-<release>.bundle --all   # 打包成單一檔案
```

到離線機器上：

```bash
git clone shadcn-reference-<release>.bundle shadcn-reference
cd shadcn-reference && npm install
```

## 搬移與攜帶

- 整個專案可以直接複製或 clone，到新位置 `npm install` 就能用，不需要全域工具或環境變數。
- `node_modules`、`.next`、`.verify` 都可以重新產生，不需要帶。
- 除了 `npm run sync` 以外，所有指令都能離線執行。

## 授權

- 上游 shadcn/ui 內容（`registry/`、`*.official.md`、`.claude/skills/shadcn/`、`reference/official-skills/`、`components/ui/` 等）以 MIT 授權釋出，條款見 [`reference/LICENSE-shadcn.md`](reference/LICENSE-shadcn.md)。
- 本專案與 shadcn 官方無關。
