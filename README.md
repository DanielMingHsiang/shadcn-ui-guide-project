# shadcn/ui Base UI 離線參考專案

給 AI 程式助理（Claude Code）在**離線環境**開發**新的 Next.js / Vite 專案**時參考用的 shadcn/ui 標準參考專案。底層是 Base UI，樣式 `base-nova`，圖示 `lucide`。

- **AI 的入口是 [`AGENTS.md`](AGENTS.md)**（`CLAUDE.md` 會自動載入它）。
- 版本資訊：`reference/manifest.json`（release、上游 commit、CLI 版本），驗證過的套件版本見 `reference/VERSIONS.md`。

## 內容

| 位置 | 內容 |
|---|---|
| `reference/` | 給 AI 讀的知識庫：每個元件的官方文件、API、範例清單、依賴清單、AI 教材（`AI-GUIDE.md`）和 snippet；任務查找表 `TASKS.md`；總索引 `INDEX.md`；跨元件指南 |
| `registry/` | 官方程式碼：章節 demo、變體大全、blocks、改寫成 Base UI 的圖表 |
| `components/ui/` | 實際安裝的元件；RTL 版在 `components/ui-rtl/` |
| `public/r/` | 本地離線 shadcn registry（每個項目都是自包含的 JSON） |
| `templates/` | 離線可用的 Next.js、Vite starter |
| `app/` | 驗證網站：瀏覽每個元件、demo、block、圖表、指南 |
| `scripts/` | 同步（`sync`）、驗證（`verify`）、本地 registry 伺服器 |

## 啟動驗證網站

```bash
npm install
npm run dev        # http://localhost:3000
```

## 在其他專案使用（離線）

1. 把本專案放在專案旁邊，例如 `../shadcn-reference`。用 `claude --add-dir ../shadcn-reference`，或在 `.claude/settings.local.json` 的 `permissions.additionalDirectories` 加入這個路徑。
2. 把 `reference/target-project-snippet.md` 的內容貼進目標專案的 `CLAUDE.md`，並把 `<REF_ROOT>` 換成實際路徑。
3. 新專案：直接複製 `templates/starter-next` 或 `templates/starter-vite`，再 `npm install`。
4. 加元件：

```bash
node ../shadcn-reference/scripts/registry-serve.mjs
REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/dialog.json
```

詳細步驟見 [`reference/guides/offline-integration.guide.md`](reference/guides/offline-integration.guide.md)。

## 更新

在可連網的機器上，對 AI 說「**更新 shadcn 參考專案**」，或照 [`UPDATE-SOP.md`](UPDATE-SOP.md) 手動執行。完成後用 `git bundle` 帶進離線環境。

## 搬移與攜帶

- 整個資料夾可以直接複製，或用 git clone / bundle。到了新位置執行 `npm install` 即可，不需要任何全域工具或環境變數。
- `node_modules`、`.next`、`.verify` 都可以重新產生，不需要帶。
- 只有 `npm run sync` 需要網路；其他指令（dev、build、verify、registry 伺服器）都能離線執行。跑 `verify` 的 Playwright 步驟需要先安裝瀏覽器（`npx playwright install chromium`），沒有瀏覽器時可以加 `--no-browser` 略過。

## 驗證

```bash
npm run verify     # 測試、型別、Radix/離線檢查、一致性、建置、Playwright、starter
```

## 授權

上游 shadcn/ui 以 MIT 授權釋出，授權條款見 [`reference/LICENSE-shadcn.md`](reference/LICENSE-shadcn.md)。`registry/`、`*.official.md`、`.claude/skills/shadcn/`、`reference/official-skills/` 都來自上游。
