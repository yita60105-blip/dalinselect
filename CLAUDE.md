# Dalin Select Shopify 主題改版

這個 repo 用來改版 Dalin Select 的 Shopify 商店主題（Horizon）。所有代理都必須先讀完這份文件。
**一律用繁體中文（台灣用語）回報。**

## 專案背景

- 品牌：Dalin Select。在日本當地提供**一番賞代抽**與**日本代購**服務，客人主要是台灣的動漫、一番賞玩家。
- 導流：Threads（@dalin_select）。訂單與客服：LINE。
- 網站語言：繁體中文（台灣用語）。幣別：新台幣 TWD。商店時區：日本 JST（Asia/Tokyo）。
- 商店：`dalinselect.myshopify.com`（2026-12-14 查詢時為試用方案）。
- 目標：做出有高級感、品牌辨識度高，而且**手機上（特別是 iPhone Safari）好看又好用**的商店。
- 這次是**改版現有的 Horizon 主題**。不可以建立 React／Next.js 或任何新的前端框架專案。

### 主題清單（2026-12-14 以 Admin API 唯讀查詢）

| 主題 ID | 名稱 | 角色 | 可否推送 |
|---|---|---|---|
| 186219921623 | Horizon - Dalin 即時庫存確認 | **MAIN（上線中）** | ❌ 絕對不可 |
| 187725414615 | Horizon - Dalin 首頁服務卡（草稿） | UNPUBLISHED | ❌ 不可 |
| 186113851607 | DalinSelect - Original + SEO Safe | UNPUBLISHED | ❌ 不可 |
| （待建立） | Horizon - Dalin 改版開發中 | UNPUBLISHED | ✅ 唯一可推送，ID 由使用者填入 `.claude/shopify-guard.json` 的 `devThemeId` |

## Shopify 安全規則（所有代理都必須遵守）

1. **絕對不可以執行 `shopify theme publish`**，也不可以推送到上線中的主題（role: MAIN／live）或上表任何受保護主題。
2. 只能推送到使用者指定的開發用主題：`shopify theme push --theme <devThemeId>`，**每次推送前都要先問使用者**。
3. 本機預覽一律用 `shopify theme dev`。商店密碼由使用者自己在終端機輸入；代理**不可以要求、讀取或儲存任何密碼、token、API 金鑰**（包含 `--store-password`、`.env`、Shopify CLI 登入檔）。
4. 不可以修改商品、價格、庫存、訂單、折扣、客戶等商店資料。不使用 Admin API 寫入（GraphQL mutation）。這次只改主題。
5. 不可以送出真實訂單或進行付款。**Checkout 與付款流程沒有實際測過，任何報告都不可以寫成「已測試通過」**。
6. 不可以破壞下方「受保護的既有功能」。
7. 改動前先讀 Horizon 現有的 `sections/`、`blocks/`、`snippets/`、`config/settings_schema.json` 與主題根目錄的 `AGENTS.md`（Horizon 官方撰寫規範）。優先沿用 Horizon 的 theme blocks 架構與主題設定，讓使用者之後能在主題編輯器調整。**不要把內容寫死在程式碼裡**（文案、圖片、連結走 block／section 設定或 locales）。
8. 不擅自部署、發布或公開網站，也不修改跟這次改版無關的功能。

這些規則有 hook 強制執行（`.claude/settings.json` 與 `.claude/hooks/`）。被 hook 擋下時，**不要想辦法繞過**，改為回報主控／使用者。

## 受保護的既有功能

以下清單是 2026-12-14 從上線主題唯讀讀取得出。主題拉到本機後，第一次改動前請再用 Grep 確認（關鍵字：`dalin`、`dalin_stock`、`data-dalin`、`line.me`、`lin.ee`、`threads`）。

### 1. 即時庫存確認（日本來源庫存檢查）
- `assets/dalin-source-stock.js`：商品頁即時向日本來源確認庫存
- `assets/dalin-purchase-guard.js`：購物車／結帳前的庫存防護
- `snippets/dalin-source-stock-data.liquid`：輸出 `<script type="application/json" data-dalin-source-stock>` 與 `[data-dalin-stock-message]`（`role="status"`、`aria-live="polite"`，狀態 `data-state="sold_out|unknown|..."`）
- `snippets/dalin-cart-stock-data.liquid` ＋ `templates/cart.dalin-stock.liquid`：`/cart?view=dalin-stock` JSON 端點，給 purchase guard 使用
- `config/settings_schema.json` 的 `dalin_stock_endpoint` 設定（外部檢查服務：Cloudflare Worker `dalinselect-stock-check`）

### 2. 日本來源庫存同步寫入的商品資料（metafields）
- 商品與變體 metafields：`dalin_stock.source_url`、`dalin_stock.source_color`、`dalin_stock.source_size`
- 這些值在頁面上的輸出位置與格式不可被移除或改名

### 3. 購物車、加入購物車、商品選項（上線主題中已被客製過的 Horizon 檔案）
- `assets/product-form.js`、`assets/variant-picker.js`、`assets/sticky-add-to-cart.js`
- `blocks/buy-buttons.liquid`、`blocks/accelerated-checkout.liquid`、`snippets/quick-add.liquid`
- `snippets/cart-summary.liquid`、`snippets/scripts.liquid`（import map）、`sections/quick-order-list.liquid`
- 購物車抽屜（`cart_type: drawer`）、`snippets/cart-drawer.liquid`、`assets/cart-drawer.js`、`assets/component-cart-items.js`
- 改這些檔案前必須先讀完並比對 Horizon 原始行為；保留變體 ID、可售狀態、數量規則、加速結帳與送出語意

### 4. SEO
- `snippets/meta-tags.liquid`、頁面 `<title>`、meta description、結構化資料（JSON-LD）、網址結構、圖片 alt 文字、`<h1>` 層級

### 5. LINE、Threads 連結
- 上線主題目前**沒有找到** LINE 或 Threads 的實際網址（頁尾 social-links 是 facebook.com 等預設空網址）。實際網址待使用者在 `docs/design/brand-brief.md` 提供。
- 舊主題 Instagram：`https://www.instagram.com/dalin_select`
- 新增的 LINE／Threads 連結要可在主題編輯器設定，不可寫死。

## 代理與分工

| 代理 | 模型 | 可改的檔案 | 職責 |
|---|---|---|---|
| `dalin-orchestrator` | opus | 只有 `docs/`（hook 限制） | 主控：拆解、分派、決策、驗收、報告。用 `claude --agent dalin-orchestrator` 啟動 |
| `dalin-art-director` | opus | 只有 `docs/design/` | 品牌視覺定位、Hero、視覺敘事、圖片與動態原則 |
| `dalin-ui-designer` | opus | 只有 `docs/design/` | 版面、資訊層級、元件、tokens（對應 Horizon 設定） |
| `dalin-frontend-dev` | sonnet | 主題程式碼 ＋ `docs/dev/` | **唯一**可改主題程式碼的代理 |
| `dalin-reviewer` | sonnet | 無（唯讀） | 截圖審查視覺、程式碼、效能、無障礙、既有功能 |
| `dalin-tester` | haiku | 只有 `docs/qa/` | 在 `shopify theme dev` 預覽上測試與截圖 |

### 檔案交接

| 檔案 | 產出者 | 讀者 |
|---|---|---|
| `docs/design/brand-brief.md` | 主控（使用者確認） | 全部 |
| `docs/design/visual-direction.md` | art-director | ui-designer、frontend-dev、reviewer |
| `docs/design/asset-requests.md` | art-director | 使用者（素材清單） |
| `docs/design/design-system.md` | ui-designer | frontend-dev、reviewer |
| `docs/design/review-ad-on-ui.md`／`review-ui-on-ad.md` | 兩位設計代理互審 | 主控 |
| `docs/design/decisions.md` | 主控 | 全部（設計分歧的最終決定） |
| `docs/dev/implementation-log.md` | frontend-dev | 主控、reviewer、tester |
| `docs/review/round-N.md` | 主控（整理 reviewer 的回報） | frontend-dev |
| `docs/qa/round-N/` | tester（截圖＋`report.md`） | reviewer、主控 |
| `docs/report/final-report.md` | 主控 | 使用者 |

### 平行規則
- 只有**互相不會改到同一份檔案**的工作可以平行。
- 主題程式碼同一時間只能有 `dalin-frontend-dev` 一個代理在改。
- reviewer 與 tester 都不改主題程式碼，可以平行。
- 修正迴圈最多兩輪；兩輪後仍有問題，整理清單交給使用者決定。

## 工作流程與「等使用者確認」關卡

1. 主控：環境檢查 ＋ `brand-brief.md` 草稿 → **等使用者確認**
2. art-director：`visual-direction.md`
3. ui-designer：讀完視覺方向後寫 `design-system.md`
4. 兩位設計代理互審一輪；分歧由主控決定並寫進 `decisions.md`
5. 主控把設計方向摘要給使用者 → **等使用者同意才實作**
6. frontend-dev 實作（每段落跑 `shopify theme check`）
7. reviewer ＋ tester 平行
8. 主控整合問題，「必修」交給 frontend-dev → 再審查與測試（最多兩輪）
9. 最終報告 ＋ 使用者 iPhone 實機檢查清單

## 本機預覽與環境

- 主題檔案放在 repo 根目錄（`shopify theme pull --theme <devThemeId> --path .`）。
- 本機預覽：使用者在自己的終端機執行 `shopify theme dev --store dalinselect.myshopify.com`，商店密碼自己輸入。預設網址 `http://127.0.0.1:9292`。代理只連這個網址，不自己帶密碼啟動。
- 截圖：Playwright MCP（伺服器名稱 `playwright`）與 `docs/qa/runner/`（Playwright WebKit 腳本）。**Playwright WebKit 只是模擬，不等於真實 iPhone Safari。**
- 實機檢查由使用者用自己的 iPhone 完成（可用 `theme dev` 輸出的分享預覽連結，或推送到開發用主題後的預覽連結）。

## 設計品質標準（摘要）

1. 視覺優先，但不能犧牲使用體驗與購買流程。
2. 不要 AI 模板感：不要只靠大量圓角卡片與漸層背景撐場面。
3. 重視字體、留白、比例、層次與節奏；**繁體中文的行高、字距要另外調**，不直接套英文設定。
4. 首頁要有明確視覺焦點，讓第一次來的台灣客人幾秒內就懂「這是在日本幫你抽一番賞、代購的服務」。
5. Hero 與服務介紹優先用使用者實拍（日本現場、代抽過程、開箱）；**商品圖不可用 AI 生成**；需要素材就列清單給使用者，不自己找網路圖片。
6. 動畫自然、流暢、有目的，並支援 `prefers-reduced-motion`。
7. 手機版另外設計：單手操作、點擊範圍、閱讀順序。
8. 優先確保 iPhone Safari 實際顯示（100vh／dvh、安全區域、固定定位、字體渲染）。
9. 所有頁面保持品牌一致。
