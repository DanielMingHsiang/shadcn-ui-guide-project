# 實作驗收報告：shadcn/ui Base UI 離線參考專案

- 日期：2026-12-31
- 分支：`main`，已推送到 https://github.com/DanielMingHsiang/shadcn-ui-guide-project
- 規格：`docs/superpowers/specs/2026-12-30-shadcn-reference-project-design.md`（第 5 版）
- 計畫：`docs/superpowers/plans/2026-12-31-shadcn-reference-project.md`
- 版本：release `2026.12`，上游 `shadcn-ui/ui` @ `00d00f6a6c64c5854dcfa5be1351d9f00c57383c`，shadcn CLI 4.24.1

---

## 1. 一句話結論

計畫的 P0 到 P4 全部完成。最後一次完整驗證（`npm run verify`）全部通過；同一個 commit 從頭重新同步，git 沒有任何差異；沒有上下文的 AI 回答 8 題驗收問題，全部答對。實作途中沒有遇到需要你決策才能繼續的問題。下面列出的是我代為做的判斷，以及值得你看一眼的地方。

## 2. 你可以這樣驗收（約 10 分鐘）

```bash
cd D:/My-Folder/workspace-v2/my-shadcn-ui-nextjs
git log --oneline -60                                           # 所有變更
npm run dev                                                    # 打開 http://localhost:3000 瀏覽網站
```

建議看這幾頁：

| 網址 | 看什麼 |
|---|---|
| `/components/dialog` | Official、Showcase、Guide patterns 三個分頁 |
| `/components/sidebar` | 完整版指南，以及 sidebar blocks |
| `/ai-elements/chat` | AI 聊天 demo，離線、使用腳本化的假資料 |
| `/charts/chart-area-interactive` | 從 Radix 改寫成 Base UI 的圖表 |
| `/guides/forms/react-hook-form` | 指南頁裡的 demo |

用 AI 的角度驗收：開一個新的 Claude Code 對話，問「Dialog 怎麼搭配表單？」或「怎麼更新這個專案？」，看它會不會從 `AGENTS.md` 找到正確的文件。

完整驗證（需要 Playwright 瀏覽器）：

```bash
npm run verify
```

## 3. 成果數量

| 項目 | 數量 |
|---|---|
| 官方元件頁 / AI Elements / 只有 ui 檔的項目 | 66 / 21 / 1（sonner） |
| 官方章節 demo、showcase、blocks、圖表 | 約 600、69、28、70 |
| 官方指南（forms、dark mode、RTL、installation、core、registry…）與 changelog | 全部收錄（changelog 58 篇） |
| AI 指南 | 80 份（full 20、short 60），另有 7 個簡單元件只有自動產生的檔案 |
| 自寫 snippet | 87 個，全部能編譯，也在網站上渲染過 |
| 跨元件指南 | 離線整合、元件選擇、Radix 舊寫法對照、圖示、主題 token、2 個 hook |
| 本地離線 registry | `public/r/*.json`：所有 ui、hook、lib、block，每個都是自包含的項目 |
| starter | Next.js、Vite 各一個，離線可建置 |
| 測試 | 107 個單元測試；Playwright 逐頁渲染 261 頁（同時攔截所有外部請求），加上 13 種 overlay 開關測試；兩個 starter 在網路封鎖下安裝元件和 block，並確認已客製的檔案被保留 |

## 4. 我代為做的判斷（計畫外或與計畫不同）

每一項都記錄在執行紀錄裡，並附有「如果判斷錯誤，代價是什麼」。

### 影響使用方式的

1. **本地 registry 改成「自包含項目 + 本機伺服器」。** 實測發現 CLI 在 Windows 上無法解析檔案路徑形式的相依項目，而且安裝時會去 ui.shadcn.com 下載顏色檔。最後的做法：
   - 每個項目直接內含它需要的所有檔案。
   - 用零依賴的 `node scripts/registry-serve.mjs` 啟動本機伺服器，搭配 `REGISTRY_URL` 環境變數。
   - 同步時把顏色檔和 `index.json` 鏡像到本地。
   
   在網路完全封鎖的情況下，已實測安裝 dialog、sidebar、login-03、sidebar-07 到兩個 starter，都成功也都能建置。
   - 代價：使用者安裝前要先啟動本機伺服器。這點已寫進所有安裝說明。
2. **伺服器用 4319 埠，不用 4873。** 4873 是 Verdaccio 的預設埠，很可能就是你們內部的 npm 鏡像。
3. **`npx shadcn info` 離線也能用了。** 官方 skill 一載入就會先執行它；原本離線會失敗，鏡像 `index.json` 後就能正常運作。前提是本機伺服器正在執行，而且設定了 `REGISTRY_URL`。
4. **RTL 啟用了規格裡的備案。** 已安裝的元件用的是實體方向的 class，RTL demo 顯示會錯，所以另外安裝一份 RTL 版到 `components/ui-rtl/`，並已用截圖確認方向正確。
5. **遠端圖片換成本地佔位圖。** 約 200 處、42 個檔案用了 github.com、unsplash、avatar.vercel.sh 的圖片，離線一定會失敗。同步時改寫成 `/placeholders/*.svg`，每一處都列在報告中。官方 `public/` 裡被引用到的圖片（avatars、placeholder.svg）則照原路徑複製。
6. **demo 依賴的套件，依官方宣告的版本範圍安裝。** 例如官方表單範例是用 zod 3 寫的，安裝最新的 zod 4 會出錯。但 CLI 安裝的 `components/ui` 所用的套件，維持 CLI 的版本，例如 react-day-picker 10。
7. **字型改成 fontsource。** 原本的 `next/font/google` 在建置時要連到 Google，離線一定會失敗。現在網站和兩個 starter 都改用 npm 套件，驗證也會擋下 `next/font/google`。

### 技術細節

- `@types/node` 升到 22（vitest 5 的要求）。加上 `.gitattributes`，所有檔案統一用 LF 換行，產生的檔案才能在不同環境保持一致。
- `api.md` 的 DOM props 每個檔案只列一次，避免檔案太大，影響 AI 讀取。
- 依照「同一種寫法出現在多份文件就要加規則」的原則，MDX 轉換器多處理了：Button 包 Link、Image、Accordion、CodeCollapsibleWrapper、DirectoryList，以及 MDX 註解。
- 有 8 個檔案用 override 手動改寫成 Base UI 寫法：2 個互動圖表、calendar-hijri、5 個表單範例。清單見 `CHANGELOG.md`。
- 網站上的 demo 只在瀏覽器端載入。這樣單一 demo 出錯不會讓整個建置失敗，而是顯示錯誤提示。
- `deps.md` 的手動複製清單，改成和本地 registry 項目的內容完全一致；demo 才用到的套件另外列在選用區塊。

## 5. 發現的上游問題（指南都已依實際安裝的程式碼撰寫）

| 問題 | 實際情況 | 指南怎麼寫 |
|---|---|---|
| 官方 skill 說 Slider 單一滑桿用數字（`defaultValue={50}`） | 已安裝的 wrapper 收到數字時，會渲染出**兩個**滑桿（已在網站上實測計數） | 一律用陣列 `[50]` |
| 官方 `dialog-demo` 把 `<form>` 包在 Dialog 外面 | DialogContent 是在 portal 裡渲染的，欄位值不會被送出 | form 要放在 DialogContent 裡面 |
| 官方文件寫 `react-day-picker/persian` | v10 已經移到 `@daypicker/persian` | 已用 override 修正，並在指南中說明 |
| 官方 toggle-group 文件仍寫 `type="single"` | 這是 Radix 的寫法 | 列入陷阱 |
| 官方 `command-dialog.tsx`（沒有文件引用它） | 沒有包 `<Command>`，打開就會出錯 | 列入陷阱 |
| 官方圖表範例的 Select 沒有傳 `items` | Select 會顯示原始值（例如 `90d`），而不是標籤 | 列入陷阱，並附上修正範例 |

另外，分批撰寫時，子 agent 之間的交叉審查也抓到並修正了幾個錯誤，**包括我自己寫的標竿指南**：
- Base UI 的 Button 預設是 `type="button"`，所以在表單裡要明確寫 `type="submit"`。我原本寫成相反的意思。
- 有人以為 Command 的每個項目都會被標成選取。實測後確認沒有這個問題，原因是 `shadcn/tailwind.css` 定義了自訂 variant。因此，目標專案的 CSS 一定要 import 這個檔案。

## 6. 最終審查

由一個獨立的 reviewer 審查全部手寫的程式碼和文件，結果：0 Critical、6 Important、8 Minor。

**6 項 Important 已全部修正**，每項都先寫了會失敗的測試：

| # | 問題 | 修正 |
|---|---|---|
| I1 | 用一般 clone 指定 `--upstream-dir` 時同步會失敗；SOP 沒說明 clone 從哪來 | 一般 clone 也能用；同步會印出 clone 的路徑；SOP 補上說明 |
| I2 | 鏡像檔取自線上，只要有一個下載成功就算過關 | 改成全部成功才算過關，並設逾時；報告新增「Live drift」段落；SOP 列為已知例外 |
| I3 | 被隔離的 demo 在網站上直接消失 | 改成顯示「Not imported」提示 |
| I4 | SOP 同步失敗後的復原指令不完整 | 改成 `git checkout -- . && git clean -fd && npm install` |
| I5 | 離線性沒有自動把關 | 渲染測試會攔截所有外部請求；檢查規則會擋 Google Fonts 和自動載入的遠端資源；starter 檢查會封鎖網路 |
| I6 | 「CLI 絕不覆蓋檔案」的說法不精確 | 文件改成：互動模式會詢問，預設 No；非互動模式會略過。starter 檢查也新增「已客製的 button.tsx 必須保留」的自動測試 |

修 I6 時遇到 starter 檢查卡住，原因是 CLI 在等「要覆蓋嗎？」的回答。這正好實際證明了互動模式下 CLI 會詢問。已改成以非互動方式執行，和 AI 助理在 shell 裡執行的情況相同。

I5 新加的「攔截外部請求」檢查，修完後立刻又抓到一處：RTL 指南頁會從 `v0.app` 載入一張徽章圖。現在官方文件裡的圖片，同步時一律轉成文字說明加連結，不管是遠端網址還是官網站內路徑，因為官網的 `public/` 不在本專案裡。

**修正後的最終完整驗證全部通過**：107 個單元測試、型別與各項檢查、建置、261 頁渲染（沒有任何外部請求）、starter 離線安裝。

### Minor 的處理（依你的指示，由我判斷後處理）

| # | 決定 | 處理結果 |
|---|---|---|
| M1 暫存資料夾殘留 | 處理 | starter 副本和 `--print-hash` 的暫存資料夾用完一定刪除；下載新的上游 clone 時會清掉舊的；單元測試改用專用的暫存資料夾，跑完整個刪除。已實測：跑完 verify 後零殘留 |
| M2 Ctrl+C 後 `components.json` 停在 RTL 設定 | 處理 | 切換前先備份；即使被強制中斷，下次同步開始時也會自動還原 |
| M3 放在 symlink 或 junction 下時伺服器不啟動 | 處理 | 改用實際路徑判斷；測試用真實的 junction 驗證，清理時也不會穿過 junction 刪到專案 |
| M4 block 清單解析太脆弱 | 處理 | 改成逐一切段解析，某個 block 缺少欄位時，不會借用到下一個 block 的資料 |
| M5 清理規則可能誤刪手寫檔 | 處理 | 改成比對完整檔名 |
| M6 starter 版本和 VERSIONS.md 不一致 | 處理 | `VERSIONS.md` 新增兩個 starter 各自鎖定的版本欄位 |
| M7 `--only` 的副作用 | 維持現狀 | SOP 已註明只供開發用，加程式碼防護的效益很低 |
| M8 不再使用的套件 | 處理 | 同步報告新增「可能已不再使用的套件」段落，只列出、不自動刪除；CSS 裡 import 的套件和 `react-dom` 都算成有使用 |

處理完後的完整驗證全部通過：120 個單元測試、261 頁渲染、starter 離線安裝。從頭重新同步，只有新增的報告段落和版本表有差異。

## 7. 已知限制

- **只有 `npm run sync` 需要網路**，其他指令都能離線執行。Playwright 驗證需要先安裝瀏覽器；沒有瀏覽器時可以加 `--no-browser` 略過。
- **`components/ui` 和鏡像檔取自線上 ui.shadcn.com**，不受上游 commit 鎖定。同一個 commit 重跑時，報告的「Live drift」段落會列出差異。這次重跑沒有出現差異。
- **網站上的樣式和官網不完全一樣**：AI Elements 在官網用 base-rhea 樣式，這裡用 base-nova；圖表是從 Radix 改寫過來的，頁面上都有標示。
- **有 2 個 block 被排除**：官網專用的設計系統預覽頁 `preview` 和 `preview-02`，原因寫在 `scripts/sync/config.ts`。
- **AI 指南有一部分是推論**：子 agent 回報過幾項「從原始碼推論、沒有在瀏覽器實測」的說法，例如 Tooltip 的 ARIA 屬性、Combobox 清除按鈕沒有 aria-label 等。重要的我都抽查過；其餘以「官方文件和已安裝的原始碼優先」為原則，指南開頭也都有註明。

## 8. 接下來可以考慮的事（不急）

1. 把專案帶進離線環境：`git bundle create shadcn-reference-2026.12.bundle --all`，詳見 `UPDATE-SOP.md` 第 7 節。
