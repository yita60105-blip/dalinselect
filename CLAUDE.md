# Dalin Select Shopify 主題改版

這個 repo 用來改版 Dalin Select 的 Shopify 商店主題（Horizon）。所有代理都必須先讀完這份文件。
**一律用繁體中文（台灣用語）回報。**

## 專案背景

- 品牌：Dalin Select。在日本當地提供**一番賞代抽**與**日本代購**服務，客人主要是台灣的動漫、一番賞玩家。
- 導流：Threads（@dalin_select）。訂單與客服：LINE。
- 網站語言：繁體中文（台灣用語）。幣別：新台幣 TWD。商店時區：日本 JST（Asia/Tokyo）。
- 商店：`ebhfru-de.myshopify.com`（Shopify CLI 要用這個；`dalinselect.myshopify.com` 是對外顯示的主要網域，CLI 不認）（2026-12-14 查詢時為試用方案）。
- 目標：做出有高級感、品牌辨識度高，而且**手機上（特別是 iPhone Safari）好看又好用**的商店。
- 這次是**改版現有的 Shopify 主題**。不可以建立 React／Next.js 或任何新的前端框架專案。
- **基底主題（2026-12-14 使用者決定）**：開發用主題「Horizon - Dalin 改版開發中」（ID 189083877591）其實是「DalinSelect - Original + SEO Safe」的副本，屬於 **Dawn 系列架構**（`sections/`＋`snippets/`＋JSON 模板，**沒有** Horizon 的 `blocks/` theme blocks 與主題根目錄的 `AGENTS.md`）。使用者要以它為基底繼續。上線中的 Horizon 主題只當參考，不是基底。
- **本文件與各代理檔中凡是寫「Horizon」「theme blocks」「`blocks/`」「`AGENTS.md`」之處，一律以實際基底主題的架構為準**：先讀 `config/settings_schema.json`、`layout/theme.liquid`、`sections/`、`snippets/`，沿用這個主題現有的 section 設定、`{% stylesheet %}`、`custom_css` 與 locales 寫法；設定 ID 以實際 schema 為準（例如配色是 `color_schemes`／`scheme-N`，不是 Horizon 的 `color_palette`）。
- 商店目前是私人狀態（試用方案、網站準備中），改開發用副本不影響客人；但**日後要發佈時**請對照下方「上線前必做」。

### 主題清單（2026-12-14 以 Admin API 唯讀查詢）

| 主題 ID | 名稱 | 角色 | 可否推送 |
|---|---|---|---|
| 186219921623 | Horizon - Dalin 即時庫存確認 | **MAIN（上線中）** | ❌ 絕對不可 |
| 187725414615 | Horizon - Dalin 首頁服務卡（草稿） | UNPUBLISHED | ❌ 不可 |
| 186113851607 | DalinSelect - Original + SEO Safe | UNPUBLISHED | ❌ 不可 |
| 189083877591 | Horizon - Dalin 改版開發中（實為 Original + SEO Safe 的副本） | UNPUBLISHED | ✅ 唯一可推送，ID 由使用者填入 `.claude/shopify-guard.json` 的 `devThemeId`（`scripts/setup-local.sh` 會自動填） |

## Shopify 安全規則（所有代理都必須遵守）

1. **絕對不可以執行 `shopify theme publish`**，也不可以推送到上線中的主題（role: MAIN／live）或上表任何受保護主題。
2. 只能推送到使用者指定的開發用主題：`shopify theme push --theme <devThemeId>`，**每次推送前都要先問使用者**。
3. 本機預覽一律用 `shopify theme dev`。商店密碼由使用者自己在終端機輸入；代理**不可以要求、讀取或儲存任何密碼、token、API 金鑰**（包含 `--store-password`、`.env`、Shopify CLI 登入檔）。
4. 不可以修改商品、價格、庫存、訂單、折扣、客戶等商店資料。不使用 Admin API 寫入（GraphQL mutation）。這次只改主題。
5. 不可以送出真實訂單或進行付款。**Checkout 與付款流程沒有實際測過，任何報告都不可以寫成「已測試通過」**。
6. 不可以破壞下方「受保護的既有功能」。
7. 改動前先讀基底主題現有的 `sections/`、`snippets/`、`layout/theme.liquid`、`config/settings_schema.json`（若有 `blocks/` 與 `AGENTS.md` 也要讀）。優先沿用現有的 section 設定與主題設定，讓使用者之後能在主題編輯器調整。**不要把內容寫死在程式碼裡**（文案、圖片、連結走 section／block 設定或 locales）。注意：這個主題既有的 LINE 網址與庫存檢查網址有幾處是寫死在檔案裡的（見下方），改版時要保留，需要時改成可設定並先回報。
8. 不擅自部署、發布或公開網站，也不修改跟這次改版無關的功能。

這些規則有 hook 強制執行（`.claude/settings.json` 與 `.claude/hooks/`）。被 hook 擋下時，**不要想辦法繞過**，改為回報主控／使用者。

## 受保護的既有功能

以下清單來自 2026-12-14 以 Admin API **唯讀**讀取「改版開發中」主題（189083877591）。標「已讀」的檔案內容已看過；標「未讀」的只確認檔名存在，改動前必須先完整讀過。拉到本機後，第一次改動前請用 Grep 再確認（關鍵字：`dalin`、`dalin_stock`、`data-dalin`、`line.me`、`threads`）。

### 1. 即時庫存確認（日本來源庫存檢查）
- `assets/dalin-source-stock.js`（未讀）：向日本來源檢查庫存的共用模組
- `assets/dalin-dawn-purchase-guard.js`（已讀）：商品頁送出加入購物車前先檢查庫存；用 `form.requestSubmit` 放行；依選到的變體選項比對變體 ID
- `assets/dalin-dawn-cart-guard.js`（未讀）：購物車端的防護
- `snippets/dalin-dawn-source-stock.liquid`（已讀）：輸出 `<script type="application/json" data-dalin-source-stock>` 與 `<div data-dalin-stock-message role="status" aria-live="polite" aria-atomic="true" hidden>`（狀態寫在 `data-state`）。**只有商品或變體有 `source_url` 時才輸出資料，但訊息容器一律輸出**
- `snippets/dalin-dawn-cart-stock-data.liquid`（已讀）＋ `templates/cart.dalin-stock.liquid`（已讀）：`/cart?view=dalin-stock` JSON 端點
- 外部檢查服務：Cloudflare Worker `dalinselect-stock-check.dalinselect.workers.dev/check-stock`，**網址寫死在兩個 snippet 裡**（沒有主題設定）。改版時不可更動
- 商品頁與購物車需要載入上述 JS／snippet 的位置（`sections/main-product.liquid`、購物車相關 section，未讀）：改這些檔案時必須保留 `product-form`、`variant-selects`、`[name="id"]` 等被防護腳本依賴的結構

### 2. 日本來源庫存同步寫入的商品資料（metafields）
- 商品與變體 metafield：`dalin_stock.source_url`（已確認被使用）。`source_color`／`source_size` 在上線的 Horizon 版本有用到，**這個基底主題的兩個 snippet 沒有讀它們**，若其他檔案有用到請 Grep 確認
- 這些值在頁面上的輸出位置與格式不可被移除或改名

### 3. 購物車、加入購物車、商品選項
- `sections/main-product.liquid`、`snippets/card-product.liquid`、`assets/global.js`、`layout/theme.liquid`（未讀，檔案很大，改前先讀相關段落）
- 購物車為 `cart_type: notification`（加入後的通知）；購物車頁與通知相關檔案改前先讀
- 保留變體 ID、可售狀態、數量規則、加速結帳與送出語意

### 4. SEO 與 AI 可讀性
- `snippets/dalin-structured-data.liquid`（未讀，8.6KB 結構化資料）、`snippets/meta-tags.liquid`（已讀：og／twitter meta）、頁面 `<title>`／meta description、網址結構、圖片 alt、`<h1>` 層級
- `templates/agents.md.liquid`（已讀）：給 AI 代理讀的商店說明頁（含服務頁網址、一番賞規則提醒、UCP）。**內容是營運規則，不要改寫**；新增或更名服務頁網址時要同步更新

### 5. LINE、Threads、Instagram 連結
- `snippets/dalin-contact-float.liquid`（已讀）：全站右下角浮動 LINE 按鈕（`position: fixed`，已處理 `env(safe-area-inset-bottom)`），連到 LINE 官方帳號
- `sections/dalin-contact-links.liquid`（已讀）：三個入口——LINE 官方帳號、LINE 社群（群組邀請連結）、Instagram `dalin_select`。**網址寫死在 section 內**
- `templates/index.json` Hero 的次要按鈕「加入 LINE 諮詢代購」
- **目前整個基底主題沒有 Threads 連結**；新增時要做成可在主題編輯器設定
- 不要在文件或回報中另外複製貼出這些連結以外的個人資料

### 6. 已經建好的店家內容與自訂區塊（改版時要保留內容與功能）
- 自訂 sections：`dalin-service-cards`（Mercari 代購／一番賞代抽／許願代購）、`dalin-shopping-flow`（購物流程）、`dalin-faq`（含運費、到貨時間、缺貨處理等營運說明）、`dalin-about`、`dalin-mercari-quote`、`dalin-mercari-card`、`dalin-contact-links`、`snippets/dalin-brand-catalog.liquid`、`snippets/dalin-faq-*.liquid`
- 自訂樣式與圖片：`assets/dalin-*.css`（`dalin-layout-polish`、`dalin-apple-rounding`、`dalin-brand-catalog`、`dalin-faq`）、`assets/dalin-service-*-illustrated.webp`
- 首頁 `templates/index.json` 目前結構：`hero-slideshow`（實拍 Hero 圖 `dalin-japan-proxy-hero-20261109.jpg`、LINE 次按鈕）→ `home-services` → `home-categories`（食品／飲品／果醬／禮盒）→ `all-products`（集合 `dalin-select-首頁精選`）→ `dalin-shopping-flow` → `dalin-faq`。**保留 section ID 與設定 ID**，避免使用者在編輯器的設定失效
- 運費、時程等 FAQ 文字是營運規則，**不得由代理自行改寫**，要改請先回報
- 疑似遺留的測試檔：`assets/dalin-write-test.txt`（2 bytes）。不要動，列入最終報告請使用者決定

### 上線前必做（日後要發佈改版主題時）
1. 完整跑過 `shopify theme check` 與本機預覽，確認商品頁、購物車的庫存防護仍會攔截缺貨商品（可用 `docs/qa/runner` 檢查元素是否存在；**實際攔截行為要使用者手動驗證**，checkout 與付款不由代理測）
2. 對照上線中 Horizon 主題在 2026-11-04 之後有沒有新增的設定或內容，避免遺漏（例如庫存檢查的 `dalin_stock_endpoint` 設定、`source_color`／`source_size` 的處理）
3. 使用者自己在後台決定是否發佈。代理不可發佈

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
- 本機預覽：使用者在自己的終端機執行 `shopify theme dev --store ebhfru-de.myshopify.com`，商店密碼自己輸入。預設網址 `http://127.0.0.1:9292`。代理只連這個網址，不自己帶密碼啟動。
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
