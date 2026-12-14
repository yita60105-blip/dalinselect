# Dalin Select 設計系統（design system）

> 產出：dalin-ui-designer｜2026-12-14｜狀態：**第一版，等主控整合互審與使用者同意**
> 依據（優先順序）：`docs/design/brand-brief.md` 第 5～8 節使用者回覆 → `docs/design/visual-direction.md`（art-director 第一版）→ 基底主題 189083877591 唯讀快照（`config/settings_schema.json`、`config/settings_data.json`、`layout/theme.liquid`、`templates/index.json`／`product.json`／`collection.json`／`page.mercari-quote.json`、`sections/header-group.json`／`footer-group.json`、`sections/slideshow.liquid`、`sections/header.liquid`、`sections/footer.liquid`、`sections/main-product.liquid`（相關段落）、`sections/main-collection-product-grid.liquid`、`sections/main-cart-footer.liquid`、`sections/dalin-*.liquid`、`snippets/card-product.liquid`、`snippets/buy-buttons.liquid`、`snippets/cart-notification.liquid`、`snippets/product-disclosures.liquid`、`snippets/dalin-*.liquid`、`snippets/social-icons.liquid`、`snippets/header-drawer.liquid`、`assets/base.css`、`assets/dalin-*.css`、`locales/zh-TW.json`）。
>
> **未截圖。** 本機預覽還沒架好、Playwright 不能用。本文所有「目前畫面」的描述與座標都是**依程式碼推論、待畫面驗證**，文中以「（待驗證）」標示。對比度是用 WCAG 2.x 公式實際計算的（見 1-3）。
>
> 基底主題是 **Dawn 系列（theme_info 顯示 Rise 16.0.0）**，沒有 `blocks/`。本文的設定 ID 全部以這份 `settings_schema.json` 與各 section schema 為準。

---

## 0. 已定案的前提（使用者 2026-12-14 決定，不再討論）

| 項目 | 決定 | 本文如何處理 |
|---|---|---|
| 配色 | C「墨朱」 | 第 1-1 節給 scheme-1～5 完整值 |
| Hero 文案 | 維持現在設定值 | 不改 `slide-0` 的任何文字設定，只改版型與樣式 |
| 「售價已含國際運費」 | 先不放首頁 | Hero 不放、信任列關閉 |
| 首頁分類 | 食品零食／日本好物／衣服／全部商品 | 沿用 `home-categories` 與 4 個 block ID，只改設定值；「日本好物」連結待填 |
| 國家／語言切換 | 隱藏 | 用 header、footer 既有設定關閉 |
| 社群 | 只留 LINE、Threads（新增設定）、Instagram | 新增全站設定 `social_threads_link` |
| 網站主要用途 | 客人自己找商品、自己下單 | 版面優先序：找商品（分類、搜尋）→ 看商品 → 加入購物車 |

---

## 1. Tokens 對照表

### 1-1. 色彩配置（`color_schemes`，`settings_schema.json` 的 `color_scheme_group`）

這個主題每組配色只有 7 個欄位：`background`、`background_gradient`、`text`、`button`、`button_label`、`secondary_button_label`、`shadow`。主題會自動產生：內文色＝`text` 的 75% 不透明（`layout/theme.liquid` 的 `body { color: rgba(var(--color-foreground), 0.75) }`）、連結色＝`secondary_button_label`、次要按鈕底＝`background`。

**scheme-1　主背景**（全站預設、頁首、商品頁、購物車、首頁所有段落）

| 欄位 | 建議值 | 目前值 |
|---|---|---|
| `background` | `#F6F5F2` | `#faf6f0` |
| `background_gradient` | （清空） | `#faf6f0` |
| `text` | `#161616` | `#121212` |
| `button` | `#161616` | `#121212` |
| `button_label` | `#F6F5F2` | `#ffffff` |
| `secondary_button_label` | `#161616` | `#121212` |
| `shadow` | `#161616` | `#121212` |

**scheme-2　次背景／表面**（商品圖底盤、分類磚、Mercari 報價面板；**不拿來當整段背景**，理由見第 9 節互審第 4 點）

| 欄位 | 建議值 | 目前值 |
|---|---|---|
| `background` | `#ECEAE5` | `#f3f3f3` |
| `background_gradient` | （清空） | （空） |
| `text` | `#161616` | `#121212` |
| `button` | `#161616` | `#121212` |
| `button_label` | `#F6F5F2` | `#f3f3f3` |
| `secondary_button_label` | `#161616` | `#121212` |
| `shadow` | `#161616` | `#121212` |

**scheme-3　售完徽章**（`sold_out_badge_color_scheme` 指向它）

| 欄位 | 建議值 | 目前值 |
|---|---|---|
| `background` | `#E2DFD8` | `#242833` |
| `background_gradient` | （清空） | （空） |
| `text` | `#161616` | `#ffffff` |
| `button` | `#161616` | `#ffffff` |
| `button_label` | `#F6F5F2` | `#000000` |
| `secondary_button_label` | `#161616` | `#ffffff` |
| `shadow` | `#161616` | `#121212` |

**scheme-4　深色反白**（公告列、頁尾、特價徽章 `sale_badge_color_scheme`）

| 欄位 | 建議值 | 目前值 |
|---|---|---|
| `background` | `#161616` | `#121212` |
| `background_gradient` | （清空） | （空） |
| `text` | `#F6F5F2` | `#ffffff` |
| `button` | `#F6F5F2` | `#ffffff` |
| `button_label` | `#161616` | `#121212` |
| `secondary_button_label` | `#F6F5F2` | `#ffffff` |
| `shadow` | `#000000` | `#121212` |

**scheme-5　品牌強調「朱」**（**不套在任何段落上**；它的 `background` 值是全站 `--dalin-accent` 的來源，使用者在編輯器改這一格就能統一調整朱色）

| 欄位 | 建議值 | 目前值 |
|---|---|---|
| `background` | `#B23A26` | `#334fb4` |
| `background_gradient` | （清空） | （空） |
| `text` | `#FFFFFF` | `#ffffff` |
| `button` | `#FFFFFF` | `#ffffff` |
| `button_label` | `#B23A26` | `#334fb4` |
| `secondary_button_label` | `#FFFFFF` | `#ffffff` |
| `shadow` | `#161616` | `#121212` |

> 為什麼 scheme-5 不能當段落背景：主題內文是 75% 不透明的白字，疊在朱色上只有 **4.04:1**（未達 4.5:1），見 1-3。編輯器的 scheme-5 名稱旁無法加說明，所以寫進第 6 節「編輯器使用注意」。

**其他與色彩相關的全站設定**

| 設定 ID | 建議值 | 目前值 | 理由 |
|---|---|---|---|
| `card_color_scheme` | `scheme-2` | `scheme-1` | 商品卡圖片區（`card__inner`）用次背景當「底盤」，讓來源不同的商品圖看起來是同一套 |
| `collection_card_color_scheme` | `scheme-2` | `scheme-2` | 不變 |
| `blog_card_color_scheme` | `scheme-2` | `scheme-2` | 不變 |
| `sold_out_badge_color_scheme` | `scheme-3` | `scheme-3` | 不變（值改了） |
| `sale_badge_color_scheme` | `scheme-4` | `scheme-4` | 不變。特價不用紅色 |
| `cart_color_scheme` | `scheme-1` | `scheme-1` | 不變 |

### 1-2. 衍生 token（主題設定做不到，需要 CSS custom property）

| Token | 值 | 用途 | 放哪裡、為什麼 |
|---|---|---|---|
| `--dalin-accent` | `{{ settings.color_schemes['scheme-5'].settings.background }}`（預設 `#B23A26`） | 朱色：只用在 1-4 列出的地方 | `layout/theme.liquid` 既有 `{% style %}` 的 `:root` 內新增一行（需要 Liquid 讀配色）。這樣朱色仍可在編輯器調整，不另開新設定。frontend-dev 請確認 `settings.color_schemes['scheme-5']` 取值語法；若不支援，改用迴圈找 `scheme.id == 'scheme-5'` |
| `--dalin-surface` | scheme-2 的 `background`（預設 `#ECEAE5`） | 商品頁圖片底盤、Mercari 面板、分類磚、停用按鈕底 | 同上，在 scheme-1 的頁面裡也要能拿到「次背景」色 |
| `--dalin-line` | `rgba(var(--color-foreground), .12)` | 段落分隔細線、清單分隔線（裝飾用，不需達 3:1） | 新檔 `assets/dalin-design-system.css`。用目前配色的文字色算，深色頁尾裡會自動變成淺色線 |
| `--dalin-line-strong` | `rgba(var(--color-foreground), .55)` | 需要被「看見是可操作元件」的邊框：輸入框、未選的選項按鈕、篩選膠囊 | 同上。與 `inputs_border_opacity`／`variant_pills_border_opacity` 的 55% 一致 |
| `--dalin-text-muted` | `rgba(var(--color-foreground), .68)` | 次要文字（說明、eyebrow 以外的小字、商品數、運費說明） | 同上。在 scheme-1 上約等於 `#5E5E5D`，對比 5.95:1；在深色頁尾上約 `#AEAEAC`，對比 8.16:1。用透明度而不是固定色碼，換配色時不必改 |
| `--dalin-status-ok` | `#2F6B3F` | 庫存「可購買」、Mercari「目前顯示可購買」 | 同上。語意色不屬於品牌配色，不放進 scheme |
| `--dalin-status-warn` | `#8A5A00` | 庫存「無法確認」、一般提醒 | 同上 |
| `--dalin-status-error` | `#8C2232` | 庫存「缺貨」、表單錯誤 | 同上。酒紅（色相約 350°）刻意跟朱（約 9°）拉開，且一律搭配圖示＋文字，不只靠顏色 |
| `--dalin-status-pending` | `var(--dalin-text-muted)` | 庫存「確認中」 | 同上 |
| `--dalin-font-sans` | `-apple-system, BlinkMacSystemFont, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", "Helvetica Neue", Arial, sans-serif` | 全站字型 | 同上，並覆蓋 `--font-body-family`、`--font-heading-family`（見 1-5） |
| `--dalin-tap` | `4.4rem` | 最小點擊範圍 44px | 同上 |
| 間距、字級、動態 token | 見 1-6、1-7、1-10 | | 同上 |

> 既有的 `--dalin-mobile-gutter`（`assets/dalin-layout-polish.css`）與 `--dalin-motion-fast`／`--dalin-motion-ui`／`--dalin-motion-ease`（`assets/base.css` 尾段）沿用，只調值（見 1-7、1-10）。

### 1-3. 對比度（WCAG 2.x 相對亮度公式，實際計算）

方法：每個色版 c/255 → 若 ≤ 0.04045 則 c/12.92，否則 ((c+0.055)/1.055)^2.4；L = 0.2126R + 0.7152G + 0.0722B；對比 = (L亮+0.05)/(L暗+0.05)。半透明文字先以 sRGB 線性混色算出實際顯示色再計算。

各色相對亮度：`#F6F5F2` L=0.9131｜`#ECEAE5` L=0.8234｜`#E2DFD8` L=0.7390｜`#161616` L=0.0080｜`#66625C` L=0.1233｜`#B23A26` L=0.1263｜`#2F6B3F` L=0.1148｜`#8A5A00` L=0.1272｜`#8C2232` L=0.0695｜`#FFFFFF` L=1.0

| 前景 | 背景 | 對比 | 標準 | 結果 |
|---|---|---|---|---|
| 標題／主文字 `#161616` | 主背景 `#F6F5F2` | 0.9631 / 0.0580 = **16.60:1** | 4.5 | 通過 |
| 內文（主題以 75% 顯示，混色約 `#4E4E4D`，L=0.0760） | 主背景 | 0.9631 / 0.1260 = **7.64:1** | 4.5 | 通過 |
| 次要文字 `--dalin-text-muted`（約 `#5E5E5D`，L=0.1120） | 主背景 | **5.95:1** | 4.5 | 通過 |
| 參考：art-director 的 `#66625C` | 主背景／次背景 | **5.56:1／5.04:1** | 4.5 | 通過（本文改用透明度版本，理由見 1-2） |
| 主文字 `#161616` | 次背景 `#ECEAE5` | 0.8734 / 0.0580 = **15.05:1** | 4.5 | 通過 |
| 主按鈕字 `#F6F5F2` | 主按鈕 `#161616` | **16.60:1** | 4.5 | 通過 |
| 售完徽章字 `#161616` | `#E2DFD8` | 0.7890 / 0.0580 = **13.60:1** | 4.5 | 通過 |
| 頁尾標題 `#F6F5F2` | `#161616` | **16.60:1** | 4.5 | 通過 |
| 頁尾內文（75%，約 `#BEBDBB`，L=0.5093） | `#161616` | 0.5593 / 0.0580 = **9.64:1** | 4.5 | 通過 |
| 朱 `#B23A26` 小字（Hero eyebrow） | 主背景 | 0.9631 / 0.1763 = **5.46:1** | 4.5 | 通過 |
| 朱 `#B23A26` 小字 | 次背景 | 0.8734 / 0.1763 = **4.95:1** | 4.5 | 通過（但規則上不在次背景上用朱字） |
| 白字 `#FFFFFF` | 朱 `#B23A26` | 1.05 / 0.1763 = **5.96:1** | 4.5 | 通過 |
| 白字 75%（約 `#ECCEC9`，L=0.6620） | 朱 `#B23A26` | 0.7120 / 0.1763 = **4.04:1** | 4.5 | **不通過 → scheme-5 禁止當段落背景** |
| 輸入框／選項按鈕邊框 `rgba(#161616,.55)`（約 `#7B7B7A`，L≈0.198） | 主背景 | **3.88:1** | 3（UI） | 通過 |
| 焦點框（本文改為實心文字色 2px） | 主背景 | **16.60:1** | 3（UI） | 通過（原本 50% 透明約 3.34:1，勉強） |
| `--dalin-status-ok` `#2F6B3F` | 主背景／次背景 | **5.84:1／5.30:1** | 4.5 | 通過 |
| `--dalin-status-warn` `#8A5A00` | 主背景／次背景 | **5.44:1／4.93:1** | 4.5 | 通過 |
| `--dalin-status-error` `#8C2232` | 主背景／次背景 | **8.06:1／7.31:1** | 4.5 | 通過 |
| 停用按鈕字（`--dalin-text-muted`） | `--dalin-surface` | 約 **5.4:1** | 不強制 | 「售完」仍清楚可讀 |
| 細線 `--dalin-line`（約 `#DBDAD7`） | 主背景 | 約 1.3:1 | 不適用 | 純裝飾分隔，不承載資訊 |

### 1-4. 朱色使用規則（只有下列 4 處，第 5 點為明確排除，其他一律不用）

1. Hero eyebrow 文字（「日本在地選品」）
2. 段落標題（H2）前的短線：寬 1.4rem、高 0.2rem，與標題垂直置中，間距 0.8rem
3. Hero 次要連結（LINE）的底線：1px，`text-underline-offset: .5rem`
4. 桌面頁首選單「目前所在頁」的底線：2px
5. 集合頁手機分類膠囊「選中」時，膠囊下方不加；**不用**（選中一律用墨黑實心，見 4-8）——此處列出是為了明確排除

**禁止**：按鈕底色、價格、徽章、庫存狀態、錯誤訊息、焦點框、大面積背景、商品卡任何部分。

### 1-5. 字體

| 項目 | 設定 ID／CSS | 建議值 | 目前值 |
|---|---|---|---|
| 標題字型 | `type_header_font` | 在字型選擇器選任一「系統字型」（Shopify 標示為不需下載的字型；`settings.type_header_font.system?` 為 true 即可） | `murecho_n4` |
| 內文字型 | `type_body_font` | 同上 | `murecho_n4` |
| 實際字型堆疊 | CSS：`:root { --font-body-family: var(--dalin-font-sans); --font-heading-family: var(--dalin-font-sans); }` | 見 1-2 `--dalin-font-sans` | Murecho＋系統後備 |
| 內文粗細 | CSS `--font-body-weight` | 400 | 400 |
| 粗體 | CSS `--font-body-weight-bold` | **600**（主題預設算成 700，蘋方沒有 700） | 700 |
| 標題粗細 | CSS `--font-heading-weight` | **600** | 400 |
| 標題縮放 | `heading_scale` | 100（不變，字級由 1-6 直接指定） | 100 |
| 內文縮放 | `body_scale` | **100（必須維持）**：輸入框 16px 防縮放是以 1rem = 10px 計算 | 100 |

理由：選系統字後 `layout/theme.liquid` 就不會 preload Murecho 字檔（現在每頁都預載）；再用 CSS 覆蓋字型堆疊，確保 iPhone 是 SF Pro＋蘋方、Android 是思源黑體、Windows 是微軟正黑體。
另外 `sections/header.liquid` 的選單寫死 `font-family: "Microsoft JhengHei UI", ...`（Mac 上若裝了 Office 會變成微軟正黑體），要刪掉改繼承。

### 1-6. 字級、行高、字距

單位：px（主題 1rem = 10px）。手機 ≤ 749px，桌面 ≥ 990px；750～989px 用手機值，標題可用 `clamp()` 平滑過渡。

| 層級 | 用在 | 手機 字級／行高 | 桌面 字級／行高 | 字重 | 字距 |
|---|---|---|---|---|---|
| Display | 首頁 Hero H1 | 32／1.3 | clamp(44, 4vw, 56)／1.25 | 600 | 0.04em（手機）、0.03em（桌面） |
| H1 | 商品名、集合名、頁面標題、Mercari 標題 | 26／1.35 | 34／1.3 | 600 | 0.02em |
| H2 | 段落標題（商品分類、精選商品、常見問題…） | 22／1.4 | 28／1.4 | 600 | 0.04em |
| H3 | 服務列標題、購物流程步驟、手機選單項目 | 17／1.5 | 19／1.5 | 600 | 0.02em |
| H4 | 商品頁手風琴標題、FAQ 問題 | 16／1.6 | 17／1.6 | 600 | 0.02em |
| 內文 | 段落、FAQ 答案、商品描述 | 15／1.8 | 16／1.85 | 400 | 0.04em（≈ 現有 0.06rem，維持） |
| 小字 | 運費說明、商品數、提示、頁尾連結 | 13／1.7 | 14／1.7 | 400 | 0.04em |
| 最小字 | 徽章、eyebrow | 12～13／1.4 | 13／1.4 | 400（徽章 500） | 中文 0.08em；英文全大寫 0.12em |
| 商品卡名稱 | 商品卡 | 14／1.5（最多 2 行） | 15／1.5 | 400 | 0.02em |
| 商品卡價格 | 商品卡 | 15／1.4 | 16／1.4 | 600 | 0，`tabular-nums` |
| 商品頁價格 | 商品頁 | 24／1.3 | 28／1.3 | 600 | 0，`tabular-nums` |
| 按鈕 | 所有按鈕 | 16／1.2 | 16／1.2 | 600 | 0.06em |
| 輸入框、下拉選單 | 所有表單 | **16（不可小於）** | 16 | 400 | 0.02em |

**繁中排版規則**

- 字重只用 400 與 600。不出現 700／800（蘋方會被假加粗）。
- 標題：`text-wrap: balance`（避免最後一行只剩一個字）；內文段落：`text-wrap: pretty`（Safari 不支援時無影響）。
- **禁止 `word-break: keep-all`**（中文會整句不換行）；網址等長字串用 `overflow-wrap: anywhere`。
- `line-break: strict`：避免句號、逗號、右括號落到行首。
- 一行長度：內文 `max-inline-size: 36em`（約 36 個全形字）；手機自然約 20～22 字。FAQ 答案、Mercari 規則說明 `max-inline-size: 38em`。
- 中英、中數之間半形空格（現有文案已是如此，維持）。價格、數量、日期 `font-variant-numeric: tabular-nums`。
- 移除所有負字距：`.product__title h1`（`-0.025em`，在 `assets/base.css` 尾段）、`.dalin-contact-links__title`（`-.02em`）、`.dalin-faq__title`（`-.015em`）、`.dalin-about__title`（`-.035em`）。
- 主題 `.caption` 目前手機 10px、桌面 12px（商品頁運費說明就是用它），中文太小：改為 13／14px。

### 1-7. 間距、格線、段落節奏

**間距尺度**（`--dalin-space-N`，單位 rem）

| Token | 值 | 常用處 |
|---|---|---|
| `--dalin-space-1` | 0.4rem（4px） | 圖示與文字 |
| `--dalin-space-2` | 0.8rem（8px） | eyebrow→標題、按鈕群內距 |
| `--dalin-space-3` | 1.2rem（12px） | 標題→說明、手機商品格欄距 |
| `--dalin-space-4` | 1.6rem（16px） | 元件內距 |
| `--dalin-space-5` | 2.4rem（24px） | 說明→按鈕、段落標題→內容（手機） |
| `--dalin-space-6` | 3.2rem（32px） | 段落標題→內容（桌面）、手機 Hero 文字→照片 |
| `--dalin-space-7` | 4.8rem（48px） | 段落上下內距（桌面） |
| `--dalin-space-8` | 6.4rem（64px） | Hero 上下內距（桌面）、Hero 欄距 |
| `--dalin-space-9` | 9.6rem（96px） | 保留 |

**對應主題設定**

| 設定 ID | 建議值 | 目前值 | 說明 |
|---|---|---|---|
| `page_width` | 1200 | 1200 | 不變。≥750px 時左右內距 5rem，內容寬 1100px |
| `spacing_sections` | 0 | 0 | 不變，段落距離由各 section 的 padding 控制 |
| `spacing_grid_horizontal` | **24** | 8 | 桌面欄距 24px；主題會自動在手機除以 2＝12px（目前手機只有 4px，太擠） |
| `spacing_grid_vertical` | **32** | 8 | 桌面列距 32px；手機 16px |
| `--dalin-mobile-gutter`（`assets/dalin-layout-polish.css`） | **2rem** | 1.8rem | 手機左右邊界 20px，與頁首內距（1.6rem）統一為 2rem |

**段落上下內距**（Dawn 的 section 會在手機自動 ×0.75；自訂 dalin section 要自己寫同樣的手機值）

| 段落 | 手機 上／下 | 桌面 上／下 | 怎麼設 |
|---|---|---|---|
| 一般段落（分類、精選商品、服務、購物流程、FAQ） | 36／36 | 48／48 | Dawn section：`padding_top`／`padding_bottom` = 48；dalin section：CSS 或既有 padding 設定 |
| Hero | 24／40 | 64／64 | `slideshow.liquid` 的 `.dalin-home-hero__inner` |
| 首頁搜尋列（新增，選用） | 8／8 | 16／16 | 新 section 設定 |
| 商品頁主區 | 24／36 | 32／48 | `main` 的 `padding_top` 32、`padding_bottom` 48 |
| 頁尾 | 36／24 | 48／32 | footer `padding_top` 48、`padding_bottom` 32 |

段落之間一律加一條 `--dalin-line` 細線（放在段落頂端、與內容同寬、不貼邊），背景不交替（理由見第 9 節）。

**格線**

| 斷點 | 商品格 | 分類磚 | Hero |
|---|---|---|---|
| 手機 < 750 | 2 欄，欄距 12 | 2 × 2 | 單欄，文字在上、照片在下 |
| 平板 750～989 | 3 欄（Dawn 預設） | 4 欄 | 單欄（文字寬上限 36em） |
| 桌面 ≥ 990 | 4 欄，欄距 24 | 4 欄 | 兩欄 5fr : 7fr，欄距 64 |

### 1-8. 圓角、邊框、陰影

| 設定 ID | 建議值 | 目前值 | 理由 |
|---|---|---|---|
| `buttons_radius` | 40（膠囊） | 40 | 不變；使用者看過的示意圖就是膠囊 |
| `buttons_border_thickness` | 1 | 1 | 不變 |
| `buttons_border_opacity` | 100 | 100 | 不變 |
| `buttons_shadow_opacity` | 0 | 0 | 不變 |
| `variant_pills_radius` | **8** | 12 | 選項按鈕用小圓角矩形，跟膠囊主按鈕區分「選擇」與「動作」 |
| `variant_pills_border_thickness` | 1 | 1 | 不變 |
| `variant_pills_border_opacity` | 55 | 55 | 不變（3.88:1） |
| `inputs_radius` | **8** | 12 | |
| `inputs_border_thickness` | 1 | 1 | 不變 |
| `inputs_border_opacity` | 55 | 55 | 不變（3.88:1） |
| `card_corner_radius` | **4** | 20 | 大圓角太「可愛」，改小圓角 |
| `card_border_thickness` | 0 | 0 | 不變 |
| `card_shadow_opacity` | 0 | 0 | 不變 |
| `collection_card_corner_radius` | **4** | 20 | |
| `blog_card_corner_radius` | **4** | 20 | |
| `text_boxes_radius` | **4** | 20 | `assets/dalin-apple-rounding.css` 用它套在 FAQ、Mercari 面板、購物車底部等 |
| `media_radius` | **4** | 20 | 商品圖、Hero 照片 |
| `media_border_thickness` | **0** | 1 | 圖片不加框 |
| `popup_corner_radius` | **12** | 20 | 購物車通知、彈出層 |
| `popup_border_thickness`／`opacity` | 1／10 | 1／10 | 不變 |
| `popup_shadow_opacity` | 5 | 5 | 不變（彈出層需要一點分層，數值已很小） |
| `drawer_border_thickness`／`opacity` | 1／10 | 1／10 | 不變 |
| `badge_corner_radius` | 40（膠囊） | 40 | 不變 |
| `badge_position` | `bottom left` | `bottom left` | 不變；左上角留給既有的「預購／現貨」標籤 |
| `card_image_padding` | 0 | 0 | 不變（`assets/base.css` 已用 CSS 給商品圖 7% 內距） |

**細線**：分隔線 1px `--dalin-line`；可操作元件邊框 1px `--dalin-line-strong`。**陰影**：除了彈出層與浮動 LINE 按鈕（既有）外，全站不用陰影；移除 `dalin-faq.css`、`dalin-about`、`dalin-brand-catalog.css` 的卡片陰影與滑過浮起。

### 1-9. 斷點（以 `assets/base.css` 實際使用為準）

| 名稱 | 條件 | 說明 |
|---|---|---|
| 手機 | `max-width: 749px` | 主要設計對象（393 × 852） |
| 平板 | `min-width: 750px` 且 `max-width: 989px` | 沿用 Dawn 行為 |
| 桌面 | `min-width: 990px` | 頁首選單展開、商品頁兩欄 |

不新增斷點。自訂 CSS 只用這三段，另外搭配 `(hover: hover) and (pointer: fine)`、`(prefers-reduced-motion: reduce)`。

### 1-10. 動態

| Token | 值 | 用在 |
|---|---|---|
| `--dalin-motion-fast` | 160ms（既有） | 按鈕、連結變色 |
| `--dalin-motion-ui` | 200ms（既有） | 手風琴、箭頭旋轉、選項切換 |
| `--dalin-motion-enter` | 280ms（新增） | 購物車通知、抽屜進出 |
| `--dalin-motion-ease` | `cubic-bezier(.2, .8, .2, 1)`（既有） | 全部 |

| 設定 ID | 建議值 | 目前值 |
|---|---|---|
| `animations_reveal_on_scroll` | true（保留；若截圖顯示首屏或商品格出現延遲，改 false） | true |
| `animations_hover_elements` | `none`（保留） | `none` |

規則：只動 `opacity`、`transform`；滑過效果只寫在 `(hover: hover) and (pointer: fine)`；`prefers-reduced-motion: reduce` 時所有 transition 設為 none、不位移（`assets/base.css` 尾段已有一部分，補齊新元件）。移除：Hero 按鈕滑過上移、聯絡卡片滑過上移、首頁商品卡 `translateY(-2px)`（`templates/index.json` 的 `custom_css`）。保留：桌面商品圖滑過 `scale(1.015)`（既有，在上限內）。

---

## 2. 全站規則（iPhone Safari 與觸控）

| 規則 | 規格 | 目前狀況（依程式碼） |
|---|---|---|
| 點擊範圍 | 所有可點元素 ≥ 44 × 44px（`--dalin-tap`）；文字連結在段落內可例外，但獨立的連結（「查看全部」「繼續購物」「返回首頁」）要撐到 44px 高 | 集合頁分類膠囊只有 36px → 改 44px；頁尾連結需確認（待驗證） |
| 單手操作 | 手機主要按鈕滿版寬、位在畫面中下段；Hero 主按鈕約在 y ≈ 250～300（推論） | |
| 表單防縮放 | 手機所有 `input`（checkbox／radio 除外）、`select`、`textarea` 字級 16px | **Mercari 網址輸入框 15px、集合排序下拉 `.select__select` 13px，在 iPhone 會自動放大**，必修 |
| 視窗高度 | 不用 `100vh`。Hero 高度由內容決定；如需最小高度用 `svh`；全高抽屜用 `100dvh`（後備 `100vh`） | Hero 已無 100vh；選單抽屜高度待驗證 |
| 安全區域 | 底部固定元素加 `env(safe-area-inset-bottom)` | 浮動 LINE 已處理。注意：`layout/theme.liquid` 的 viewport 沒有 `viewport-fit=cover`，`env()` 可能回傳 0；**實機若發現浮動鈕太貼近 Home 指示條，再討論是否加 `viewport-fit=cover`**（加了要全站檢查固定元素，不預設加） |
| 固定元素 | 頁首 `on-scroll-up`（往上滑才出現）、浮動 LINE 右下；兩者不重疊。購物車通知由上方出現，不會蓋到浮動鈕 | |
| 滑過效果 | 只在 `(hover: hover) and (pointer: fine)` | 大多已如此；`dalin-faq.css`、`dalin-contact-links` 已遵守；`dalin-brand-catalog.css`、`dalin-service-cards` 未包，要補 |
| 點擊回饋 | `-webkit-tap-highlight-color: transparent`（既有）＋ `:active` 時按鈕底色加深約 8%（用 `filter: brightness(.92)` 或 `opacity: .88`），60ms 內出現 | |
| 文字縮放 | `html { -webkit-text-size-adjust: 100%; }`（避免橫向時字放大） | 未設定 |
| 字體平滑 | 深色區（scheme-4）`-webkit-font-smoothing: antialiased` | 未設定 |
| 抽屜捲動 | 選單、篩選抽屜 `overscroll-behavior: contain` | 待驗證 |

---

## 3. 各頁面版面規格

座標為估計值（待驗證）。「→ 設定」表示用主題設定達成；「→ CSS」表示需要改樣式。

### 3-1. 首頁

**區塊順序**（只改 `templates/index.json` 的 `order`；所有既有 section ID、block ID、設定 ID 保留）

| 新順序 | Section ID（類型） | 變動 |
|---|---|---|
| 1 | `hero-slideshow`（slideshow） | 位置不變；切換版型 |
| 2 | `home-search`（**新增 `dalin-home-search`，選用**） | 新增，可在編輯器刪除或隱藏 |
| 3 | `home-categories`（multicolumn） | 從第 3 位維持，內容改 4 類 |
| 4 | `all-products`（featured-collection） | 不變 |
| 5 | `home-services`（dalin-service-cards） | **從第 2 位移到這裡** |
| 6 | `dalin-shopping-flow` | 不變 |
| 7 | `dalin-faq` | 不變（營運文字一字不改） |

`order` 建議值：`["hero-slideshow", "home-search", "home-categories", "all-products", "home-services", "dalin-shopping-flow", "dalin-faq"]`（若不做搜尋列，就拿掉 `home-search`）。

**手機（393 × 852）**

```
 y=0   ┌───────────────────────────────────┐
       │      日本直送台灣｜LINE 諮詢         │ 公告列 scheme-4，13px，高 36（新增）
  36   ├───────────────────────────────────┤
       │ [≡]          [LOGO]       [⌕] [袋] │ 頁首 56 高，三個圖示各 44×44
  92   ├───────────────────────────────────┤ ← 細線
       │                                   │ 24
       │ 日本在地選品                        │ eyebrow 13px 朱
       │ 日本好物代購                        │ H1 32px／600（第二行設定空白則不顯示）
       │ 精選日本商品・在地代購・安心收貨       │ 說明 15px，次要色
       │                                   │ 24
       │ ┌───────────────────────────────┐ │
       │ │          開始選購商品            │ │ 主按鈕：滿版、高 52、墨黑膠囊
       │ └───────────────────────────────┘ │
       │       加入 LINE 諮詢代購             │ 文字連結 15px、置中、朱底線、高 44
       │                                   │ 32
       │ ┌───────────────────────────────┐ │
       │ │                               │ │ 照片 4:3（353×265）、圓角 4
       │ │         Hero 實拍照片           │ │   object-fit: cover（焦點待驗證）
       │ └───────────────────────────────┘ │
 ~690  │                                   │ 40
       ├───────────────────────────────────┤
       │ [⌕ 搜尋商品名稱、品牌            ] │ 搜尋列（選用）：高 48、16px
 ~770  ├───────────────────────────────────┤ ← 細線
       │ ─ 商品分類                          │ 下一段標題露出＝往下滑的暗示
 852   └───────────────────────────────────┘     右下浮動 LINE（既有）
```

往下：

```
       │ ─ 商品分類                          │ H2 22px，前綴朱色短線
       │ ┌──────────────┐ ┌──────────────┐ │
       │ │ 食品零食    → │ │ 日本好物    → │ │ 分類磚：次背景、高 64、圓角 4
       │ └──────────────┘ └──────────────┘ │   整格可點，名稱 16px／600
       │ ┌──────────────┐ ┌──────────────┐ │
       │ │ 衣服        → │ │ 全部商品    → │ │
       │ └──────────────┘ └──────────────┘ │
       ├───────────────────────────────────┤
       │ ─ 精選商品                 查看全部 │ 「查看全部」文字連結，高 44
       │ ┌──────────────┐ ┌──────────────┐ │
       │ │  商品圖 1:1   │ │  商品圖 1:1   │ │ 底盤＝次背景，圖 contain＋7% 內距
       │ │[售完]         │ │              │ │ 徽章左下
       │ └──────────────┘ └──────────────┘ │
       │ 商品名稱最多兩行   商品名稱…        │ 14px
       │ NT$1,280          NT$680         │ 15px／600
       │ …共 8 件（2 × 4 列）                 │
       ├───────────────────────────────────┤
       │ ─ 代購服務                          │ 標題改為顯示（設定可關）
       │ Mercari 日本代購                  → │ 服務列：細線分隔，整列可點，高 ≥ 72
       │ 貼上商品連結，自動報價，立即下單       │   說明 14px 次要色
       │ ───────────────────────────────── │
       │ 許願代購                          → │
       │ ───────────────────────────────── │
       │ 一番賞代抽                        → │
       ├───────────────────────────────────┤
       │ ─ 購物流程                          │ 既有 01／02／03 版型
       ├───────────────────────────────────┤
       │ ─ 常見問題                          │ 手風琴，細線分隔
       │ 查看完整 FAQ →                      │ 文字連結
       └───────────────────────────────────┘
       頁尾（scheme-4 深色）
```

**桌面（1440 × 900）**

```
 y=0   ┌──────────────────────────────────────────────────────────────────────┐
       │                       日本直送台灣｜LINE 諮詢                            │ 36
  36   ├──────────────────────────────────────────────────────────────────────┤
       │ [LOGO]  （main-menu 選單，15px）                  [⌕]  [帳號]  [袋]      │ 76
 112   ├──────────────────────────────────────────────────────────────────────┤
       │        ←──────────────── 內容寬 1100 ────────────────→                │ 64
       │   日本在地選品                      ┌───────────────────────────┐       │
       │   日本好物代購                      │                           │       │
       │   （display clamp 44–56）          │   Hero 照片 4:3（604×453）  │       │
       │   精選日本商品・在地代購・安心收貨    │                           │       │
       │   [ 開始選購商品 ]  加入 LINE 諮詢代購 │                           │       │
       │   ←── 5fr（約 432）──→   64  ←──── 7fr（約 604）────→              │
 ~693  ├──────────────────────────────────────────────────────────────────────┤
       │   [⌕ 搜尋商品名稱、品牌                     ]（最寬 640，靠左）         │ 搜尋列
 ~790  ├──────────────────────────────────────────────────────────────────────┤
       │   ─ 商品分類                                                          │ 露出
 900   └──────────────────────────────────────────────────────────────────────┘
```

往下：分類 4 欄一列（磚高 88）；精選商品 4 欄 × 2 列；服務 3 欄（每欄頂端細線＋標題＋說明＋箭頭，不是卡片）；購物流程 3 欄（既有）；FAQ 單欄最寬 960。

**Hero（`hero-slideshow`）設定與切換方式**

| 設定 | 建議值 | 目前值 | 說明 |
|---|---|---|---|
| section `dalin_proxy_hero_enabled` | **false** | true | 關掉後就會走 `elsif dalin_brand_hero_enabled` 分支，顯示 `dalin-home-hero`（文字欄＋照片欄、不壓字）。要切回舊版只要在編輯器勾回來 |
| section `dalin_brand_hero_enabled` | true | true | 不變 |
| section `dalin_show_trust_row` | **false** | true | 信任列關閉（四格圖示＋文字；且 `dalin-home-hero` 版本的信任列文字寫死在 `slideshow.liquid`） |
| section `auto_rotate` | false | false | 不輪播 |
| block `slide-0` 所有文字與連結 | **不變** | — | 使用者決定維持 |
| block `slide-0` `color_scheme` | scheme-1 | scheme-1 | 需讓 `.dalin-home-hero` 外層加上 `color-{{ hero_block.settings.color_scheme }} gradient`，取代寫死的 `#fbf8f3`／`#49392f` |
| section `custom_css` | 保留不動 | — | 只作用在一般輪播，對 `dalin-home-hero` 無影響 |

Hero 樣式重點（`sections/slideshow.liquid` 內 `<style>` 的 `.dalin-home-hero*` 規則）：所有寫死的咖啡色改用 `rgb(var(--color-foreground))`、`--dalin-text-muted`、`--dalin-accent`；主按鈕改用主題按鈕色（`rgb(var(--color-button))`／`rgb(var(--color-button-text))`）；次要按鈕改成文字連結樣式（4-1）；`min-height: 46rem` 拿掉；手機照片 `aspect-ratio: 4/3`、桌面 `4/3`；圓角用 `var(--media-radius)`。

**分類（`home-categories`）設定**

| 設定 | 建議值 | 目前值 |
|---|---|---|
| `title` | 商品分類 | 商品分類 |
| `columns_desktop`／`columns_mobile` | 4／2 | 4／2 |
| `column_alignment` | `left` | `center` |
| `background_style` | `none` | `none` |
| `image_ratio` | `square`（日後有分類照時使用） | `square` |
| `padding_top`／`padding_bottom` | 48／48 | 20／20 |
| `custom_css` | **清空**（移除白底卡片與咖啡色膠囊按鈕），改由 `assets/dalin-design-system.css` 的 `.dalin-category-tiles`（或 `#shopify-section-…home-categories`）規則 | 4 條 |
| block `category-food`：`title`／`text`／`link`／`link_label`／`image` | 食品零食／（空）／`/collections/食品`（**待使用者確認**）／瀏覽食品零食／（空） | 食品／日本食品與零食／`/collections/食品`／查看商品／澤屋商品圖 |
| block `category-drinks`：同上 | 日本好物／（空）／**待填**／瀏覽日本好物／（空） | 果汁・飲品／…／`/collections/澤屋-果汁-飲品` |
| block `category-jam`：同上 | 衣服／（空）／`/collections/服飾`（**待使用者確認**）／瀏覽衣服／（空） | 果醬／… |
| block `category-gifts`：同上 | 全部商品／（空）／`/collections/all`／瀏覽全部商品／（空） | 禮盒／… |

> block ID 保留（`category-drinks` 名稱對不上內容沒關係，ID 是給編輯器用的，改了會讓使用者既有設定失效）。`食品`、`服飾` 這兩個集合 handle 在 `sections/main-collection-product-grid.liquid` 裡被特別處理，推論是現有集合（待使用者確認）。
> `link_label` 用 CSS 視覺隱藏、但保留給讀屏軟體，並把連結撐滿整格（stretched link）；格子右側用 CSS 畫一個 `→`（裝飾）。這樣畫面只有分類名，讀屏會唸「瀏覽食品零食」。
> 日後補了分類照片（`asset-requests.md` 第 4 項）：在 block 放圖即可，版型變成「上圖 1:1＋下方分類名」，不用改程式。

**精選商品（`all-products`）設定**

| 設定 | 建議值 | 目前值 |
|---|---|---|
| `columns_desktop` | **4** | 5 |
| `products_to_show` | **8** | 10 |
| `show_view_all`／`view_all_style` | true／`link` | true／`link` |
| `show_secondary_image` | true（只桌面滑過） | true |
| `image_ratio` | `square` | `square` |
| `padding_top`／`padding_bottom` | 48／48 | 8／20 |
| `custom_css` | **清空**（移除商品名置中、卡片上移） | 8 條 |

**服務（`home-services`）設定**：block 順序改為 `service-mercari` → `service-wish` → `service-ichiban`（Mercari 報價是使用者喜歡的功能放第一；一番賞是附加服務放最後）。文字設定不變。新增 section 設定見第 6 節。

**購物流程（`dalin-shopping-flow`）設定**：`color_scheme` 由空字串改 `scheme-1`；`padding_top`／`padding_bottom` 48／48；文字不變。

**首頁搜尋列（新增 `sections/dalin-home-search.liquid`，選用）**

- 一個真正的 `<form action="{{ routes.search_url }}" method="get" role="search">`，`input type="search" name="q"`、`enterkeyhint="search"`、16px、高 48、左側搜尋圖示、`<label>` 視覺隱藏「搜尋商品」；可包在主題既有的 `predictive-search` 元件裡（參考 `snippets/header-search.liquid`）取得即時建議。沒有 JS 也能用。
- 設定：`placeholder`（預設「搜尋商品名稱、品牌」）、`color_scheme`、`padding_top`／`padding_bottom`。
- 理由：使用者明確喜歡「分類和搜尋」；手機頁首只有一個放大鏡圖示，第一次來的客人不一定會注意到。

### 3-2. 商品列表（集合頁、搜尋結果）

`templates/collection.json` 的 `product-grid`：

| 設定 | 建議值 | 目前值 |
|---|---|---|
| `products_per_page` | **24** | 16 |
| `columns_desktop`／`columns_mobile` | 4／2 | 4／2 |
| `image_ratio` | `square` | `square` |
| `show_secondary_image` | **true**（與首頁一致，只桌面滑過） | false |
| `enable_filtering`／`filter_type`／`enable_sorting` | true／`vertical`／true | 同左 |
| `padding_top`／`padding_bottom` | 24／48 | 20／36 |

**手機**

```
 92    ├───────────────────────────────────┤ 頁首下
       │ 食品                               │ H1 26px（.dalin-collection-heading）
       │ 集合描述（次要色 14px，最寬 36em）    │
       │                                   │ 16
       │ (全部)(零食)(調味料)(…)  →可橫滑     │ 分類膠囊：高 44、16px 內距、膠囊圓角
       │                                   │   未選：細框；選中：墨黑實心
       │ [ 篩選和排序 ]  [ 商品排序 ▾ ]       │ 既有 Dawn 篩選抽屜＋dalin 手機排序選單
       │ (只看有貨商品)                       │ 只在 /collections/all 出現；改成膠囊樣式
       │ 共 24 件商品                         │ 13px 次要色
       │ ┌──────────────┐ ┌──────────────┐ │
       │ │              │ │              │ │ 商品卡同首頁
       │ └──────────────┘ └──────────────┘ │
       │  …                                │
       │      ‹  1  2  3  ›                │ 分頁：每個數字 44×44
```

**桌面**：左側直立篩選欄（Dawn `vertical`，寬約 240），右側 4 欄商品格；排序下拉在篩選欄上方（既有）。H1 與描述在最上方、左對齊。

- `dalin-product-type-bar` 與 `dalin-stock-shortcut`：只改 `{% style %}` 內的樣式（膠囊 44px、顏色用 token），**不動**底下的 `<script>`（橫滑、參數處理）。
- 「服飾準備中」空狀態（既有，`collection.handle == '服飾'` 且無商品）：H2 22px、一句說明 15px、一顆主按鈕，置中，上下內距 48。文字來自 locales，不改。
- 搜尋結果頁（`main-search`）：沿用同一套商品卡與篩選；搜尋框 16px。

### 3-3. 商品頁（最重要）

`templates/product.json` 的 block 順序**不變**（title → price → variant-picker → quantity-selector → buy_buttons → product-inventory → description）。

| `main` 設定 | 建議值 | 目前值 |
|---|---|---|
| `media_size` | `medium` | `medium` |
| `gallery_layout` | `stacked`（桌面圖片直向排、右欄資訊黏住） | `stacked` |
| `media_fit` | `contain` | `contain` |
| `mobile_thumbnails` | `show` | `show` |
| `enable_sticky_info` | true | true |
| `image_zoom` | `lightbox` | `lightbox` |
| `padding_top`／`padding_bottom` | **32／48** | 36／36 |
| variant-picker `picker_type`／`swatch_shape` | `button`／`circle` | 同左 |
| buy_buttons `show_dynamic_checkout` | true（既有邏輯：有日本來源庫存資料的商品會自動不顯示加速結帳，保留） | true |

**手機**

```
 92    ├───────────────────────────────────┤
       │ ┌───────────────────────────────┐ │
       │ │                               │ │ 商品圖：滿寬 1:1，底盤 --dalin-surface
       │ │           商品圖（可滑）         │ │   contain，不裁切
       │ └───────────────────────────────┘ │
       │ [■][□][□][□]                       │ 縮圖列：每格 ≥ 56，選中＝1px 墨黑框
       │                                   │ 24
       │ 商品名稱（H1 26px，最多不限行）      │
       │ NT$1,280                          │ 價格 24px／600／tabular-nums
       │ ───────────────────────────────── │
       │ 國際運費：一般上架商品已含運；…       │ 運費說明 13px 次要色（文字是 locales，不改）
       │ 台灣配送：7-ELEVEN NT$60、…   運費說明│ 上下細線框成一塊，內距 12 0
       │ ───────────────────────────────── │
       │ 尺寸                               │ 選項標題 14px／600
       │ [ S ][ M ][ L ][ XL ]              │ 選項按鈕：高 44、最小寬 56、圓角 8
       │ 顏色：黑色                          │ 顏色名稱顯示在標題旁
       │ ( ● )( ● )( ● )                    │ 色票 32 圓（點擊範圍 44）
       │ 數量                               │
       │ [ − ][ 1 ][ + ]                    │ 高 48、寬 140，按鈕各 44
       │ ┌───────────────────────────────┐ │
       │ │           加入購物車             │ │ 主按鈕：滿版、高 52、墨黑膠囊
       │ └───────────────────────────────┘ │ （若顯示加速結帳：本按鈕變外框、加速結帳在下）
       │ ● 日本來源庫存確認中…                │ [data-dalin-stock-message]（位置不動）
       │ 庫存剩 3 件                         │ 既有 inventory block
       │ 商品描述（內文 15px／1.8）            │
       ├───────────────────────────────────┤
       │ 商品詳情                         ⌄ │ disclosures：三個手風琴，細線分隔，H4 16px
       │ 運送說明                         ⌄ │   每列高 ≥ 56
       │ 購買須知                         ⌄ │
       ├───────────────────────────────────┤
       │ ─ 你可能也喜歡                      │ related-products 2 × 2
       ├───────────────────────────────────┤
       │ ─ 聯絡 Dalin Select                 │ dalin-contact-links：4 列清單
       └───────────────────────────────────┘
```

**桌面**：左 55% 圖片直向排（每張 1:1、間距 8），右 45% 資訊欄黏住（`product__column-sticky`），資訊欄最寬 480，順序同手機。加入購物車按鈕最寬同資訊欄。

**庫存訊息的位置**：`[data-dalin-stock-message]` 由 `snippets/buy-buttons.liquid` 輸出在 `product-form` 內、表單之後，也就是**加入購物車按鈕正下方**。這是受保護結構，**不搬動**；它是 `role="status"`、緊貼在「加入購物車」這個動作旁邊，客人按下後看得到結果，位置本身合理（與 visual-direction「放在價格下方」不同，見第 9 節）。

**尺寸說明**（衣服）：主題 `main-product` 有現成的 `popup` block（以頁面內容開彈出視窗）。建議做法：新增 `templates/product.apparel.json`（複製 `product.json`，在 variant-picker 後加一個 `popup` block，文字「尺寸說明」，連到使用者建立的尺寸頁），由使用者在後台把衣服商品的範本改成 `apparel`。需要使用者提供尺寸資料（`asset-requests.md` 第 5 項），**這一輪不做**，列為 P3。

### 3-4. 購物車

`cart_type: notification`（加入後跳出通知）**不變**。

**加入購物車通知（`snippets/cart-notification.liquid`）—手機**

```
 0     ┌───────────────────────────────────┐
       │ ✓ 商品已加入購物車             [✕] │ 13px；✕ 44×44；勾勾用文字色（不用綠）
       │ ┌────┐ 商品名稱（15px，最多 2 行）    │ 縮圖 70 × 70、底盤 surface、圓角 4
       │ │    │ 尺寸：M／顏色：黑色（13px）     │
       │ └────┘                             │
       │ ┌───────────────────────────────┐ │
       │ │        檢視購物車 (1)            │ │ 次要按鈕：外框、高 48
       │ └───────────────────────────────┘ │
       │ （庫存訊息，若有）                    │ [data-dalin-stock-message]，位置不動
       │ ┌───────────────────────────────┐ │
       │ │             結帳                │ │ 主按鈕：墨黑、高 48
       │ └───────────────────────────────┘ │
       │           繼續購物                  │ 文字連結，高 44
       └───────────────────────────────────┘
```

圓角 `popup_corner_radius` 12（只有下方兩角在手機看得到）、內距 20、背景 scheme-1。出現：由上方 `translateY(-8px)`＋淡入 280ms；reduced-motion 直接出現。桌面：靠右上、寬 380（Dawn 既有）。

**購物車頁（`/cart`）—手機**

```
       │ 購物車（H1 26px）                    │
       │ ───────────────────────────────── │
       │ ┌────┐ 商品名稱                      │ 縮圖 80、名稱 15px、選項 13px 次要色
       │ │    │ 尺寸：M                       │
       │ └────┘ NT$1,280                     │ 15px／600
       │        [ − ][ 1 ][ + ]   [刪除]     │ 數量 44 高；刪除圖示 44×44
       │ ───────────────────────────────── │
       │ （下一件）                            │
       │ ═════════════════════════════════ │
       │ 小計                     NT$2,560   │ 金額 22px／600／tabular-nums
       │ 日本採購・國際運費依商品說明・台灣配送   │ dalin-cart-trust：13px 次要色，一行，去掉 ✓ 方塊
       │ 稅金與運費在結帳時計算…（13px）         │ tax-note（文字不改）
       │ 購買條款文字（13px）                   │ dalin-cart-terms（文字不改）
       │ （庫存訊息）                           │ [data-dalin-stock-message]，位置不動
       │ ┌───────────────────────────────┐ │
       │ │             結帳                │ │ 主按鈕：滿版、高 52
       │ └───────────────────────────────┘ │
```

**桌面**：左 2/3 商品清單（細線分隔、無卡片框）、右 1/3 小計區（頂端細線，不加底色盒）。購物車頁不放推薦商品、不放促銷橫幅。

### 3-5. Mercari 報價頁（`/pages/mercari-quote`，`sections/dalin-mercari-quote.liquid`）

只改 `{% stylesheet %}`；**不動** `{% javascript %}`、`data-endpoint`／`data-purchase-endpoint`、所有 `dalin.quote.*` 文字。

**手機**

```
       │ ← 返回首頁                          │ 14px，高 44
       │                                   │ 24
       │ MERCARI · JAPAN                    │ 12px，次要色，字距 0.16em
       │ Mercari 日本代購報價                 │ H1 26px／600（目前 500）
       │ 貼上日本 Mercari 商品連結，…          │ 15px 次要色（文字不改）
       │ ┌───────────────────────────────┐ │ 面板：--dalin-surface、圓角 4、內距 20
       │ │ Mercari 商品網址（15px／600）     │ │
       │ │ [https://jp.mercari.com/item/…] │ │ 輸入框：**16px**、高 52、邊框 strong、底 scheme-1
       │ │ ┌───────────────────────────┐   │ │
       │ │ │        查詢報價             │   │ │ 主按鈕：滿版、高 52
       │ │ └───────────────────────────┘   │ │
       │ │ 報價以查詢當下的商品資料為準…       │ │ hint 13px 次要色
       │ │ ── 結果（查詢後出現）──            │ │
       │ │ [圖88] 商品名（17px／600）         │ │
       │ │        ● 目前顯示可購買            │ │ --dalin-status-ok
       │ │ 日本商品價格           ¥12,000   │ │ dl：每列高 48、細線分隔、數字 tabular
       │ │ 商品折合台幣           NT$2,600  │ │
       │ │ 代購服務費             NT$200    │ │
       │ │ 參考總額               NT$2,800  │ │ 末列 20px／600
       │ │ [        確定代購            ]   │ │ 主按鈕
       │ └───────────────────────────────┘ │
       │ 確認代購後可建立專屬商品…（規則全文）   │ 14px／1.8，--dalin-text-muted，最寬 38em
```

建立商品後出現的三個連結（JS 產生，同 class）：第 1 個「加入購物車」＝主按鈕、第 2 個「直接購買」＝次要外框按鈕、第 3 個「查看專屬商品頁面」＝文字連結（用 `.dalin-mercari-quote__purchase a:nth-of-type(n)` 區分，不改 JS）。成功訊息 `p` 用 `--dalin-status-ok`；錯誤訊息（JS 直接寫進結果區的文字）維持主文字色＋ 15px。
**桌面**：內容最寬 1100，intro 最寬 700；面板內輸入框與按鈕同一列（輸入框 flex 1、按鈕寬 160）。

### 3-6. 頁首、公告列、手機選單

**公告列**：在 `sections/header-group.json` 新增一個 `announcement-bar` section（新 ID，例如 `announcement-bar`，放在 `header` 之前）

| 設定 | 值 |
|---|---|
| block `announcement` 的 `text` | 日本直送台灣｜LINE 諮詢（使用者已同意） |
| block `link` | 與 Hero 次要按鈕相同的 LINE 官方帳號網址（使用者可改） |
| `color_scheme` | scheme-4 |
| `show_line_separator` | false |
| `auto_rotate` | false |
| `show_social` | false |
| `enable_country_selector`／`enable_language_selector` | false／false |

樣式：13px、字距 0.08em、高 36、置中、整條可點（≥ 36 高、全寬，符合 24px 目標尺寸下限；文字不加底線，滑過才加）。

**頁首（`header`）**

| 設定 | 建議值 | 目前值 |
|---|---|---|
| `logo_position` | `middle-left` | `middle-left` |
| `mobile_logo_position` | `center` | `center` |
| `menu` | `main-menu`（內容由使用者在後台排：建議「食品零食／日本好物／衣服／代購服務」） | `main-menu` |
| `menu_type_desktop` | `dropdown` | `dropdown` |
| `sticky_header_type` | `on-scroll-up` | `on-scroll-up` |
| `show_line_separator` | true | true |
| `color_scheme`／`menu_color_scheme` | scheme-1／scheme-1 | 同左 |
| `enable_country_selector` | **false** | true |
| `enable_language_selector` | **false** | true |
| `padding_top`／`padding_bottom` | 16／16 | 16／16 |
| 全站 `logo_width` | 暫定 **110**（看到 Logo 原檔再定） | 90 |

CSS（`sections/header.liquid` 的 `<style>`）：手機 `.header` `min-height` 由 7.15rem 改 5.6rem；手機 Logo 寬由寫死的 6.5rem 改為 8rem（待看 Logo 後調）；選單字型寫死的 `"Microsoft JhengHei UI"…` 刪除。桌面選單 15px／400、字距 0.04em、項目左右內距 1.2rem、高 44；滑過底線 1px（`(hover: hover)`）；目前頁 2px 朱底線（1-4 第 4 點）。

**手機選單抽屜（`snippets/header-drawer.liquid`）**

```
 ┌─────────────────────────────┐
 │ [✕]                          │ 關閉 44×44
 │ 食品零食                   › │ 每列高 52、17px／600、細線分隔
 │ 日本好物                   › │ 有子選單的列：右側 ›，點進第二層
 │ 衣服                       › │
 │ 代購服務                   › │
 │                              │
 │ ──────────────────────────── │
 │ 登入                          │ 15px
 │ Threads   Instagram           │ 社群：文字或圖示，各 44×44
 └─────────────────────────────┘
```

抽屜高度 `100dvh`（後備 `100vh`）、`overscroll-behavior: contain`、底部內距加 `env(safe-area-inset-bottom)`。國家／語言已由設定關閉，不會出現。

### 3-7. 頁尾（`footer`）

| 設定 | 建議值 | 目前值 |
|---|---|---|
| `color_scheme` | **scheme-4** | scheme-1 |
| `newsletter_enable` | true（保留，樣式收斂） | true |
| `newsletter_heading` | 不變 | 掌握 Dalin Select 最新消息 |
| `enable_follow_on_shop` | **false**（建議；「在 Shop 上追蹤」是紫色 Shop 品牌按鈕，跟品牌不搭） | true |
| `show_social` | false（社群由 `dalin_contact` 區塊列出） | false |
| `enable_country_selector`／`enable_language_selector` | **false／false** | true／true |
| `payment_enable`／`show_policy` | true／true | true／true |
| `padding_top`／`padding_bottom` | **48／32** | 28／24 |
| block 順序 | `contact` → `shopping` → `services`（不變） | 同左 |

`dalin_contact` 區塊列出順序：LINE 官方帳號、LINE 社群、Threads（**新增**，讀 `settings.social_threads_link`）、Instagram。

**手機**：三個區塊是手風琴（既有，預設展開），每個連結列高 44、15px；電子報：標題 17px／600＋一行說明 13px＋輸入框（16px、高 48、按鈕在框內右側 44×44）；付款圖示；政策連結 13px；版權 13px 次要色。
**桌面**：4 欄（聯絡我們／購物協助／服務／電子報），上方內距 48；底列付款圖示與政策連結。

### 3-8. FAQ（首頁 `dalin-faq` 與完整 FAQ 頁）

只改樣式（`assets/dalin-faq.css`），**文字一字不改**。

- 拿掉清單外框、圓角、陰影、底色；改成：清單上方一條細線、每題下方一條細線。
- 問題：H4 規格 16／17px、600、行高 1.6；整列高 ≥ 56、左右內距 0（與段落文字對齊），右側 + 號 24px（點擊範圍是整列）。
- 展開：+ 轉 45° 變 ×（200ms）；答案 15／16px、行高 1.85、`rgba(var(--color-foreground), .8)`、最寬 38em、下方內距 20。
- 「查看完整 FAQ」：文字連結＋ →，高 44，靠左，不用膠囊外框。
- 完整頁（`full_page` 時 H1）：分類標題（`dalin-faq__category`）H3 規格，上方間距 48。
- `dalin-faq.css` 目前同一個選擇器重複定義兩輪（檔案前段與後段），整理時合併，保留後段的數值意圖。

---

## 4. 元件規格

### 4-1. 按鈕

| 種類 | 外觀 | 尺寸 | 用在 |
|---|---|---|---|
| 主要 `.button--primary`、`.product-form__submit`、Hero 主按鈕 | 底 `rgb(var(--color-button))`（墨黑）、字 `button_label`、膠囊 | 高 52（手機）／48（桌面）、左右內距 32、16px／600 | 一個畫面最多一顆 |
| 次要 `.button--secondary` | 透明底、1px 文字色框、文字色字 | 同上 | 檢視購物車、直接購買 |
| 文字連結（含 Hero LINE 連結） | 文字色、底線 1px（Hero 用朱色底線）、`text-underline-offset: .5rem` | 高 44（inline-flex） | 查看全部、繼續購物、LINE |

| 狀態 | 主要 | 次要 | 文字連結 |
|---|---|---|---|
| 預設 | 墨黑底 | 外框 | 底線 |
| hover（僅 `(hover: hover)`） | 底色 `rgba(var(--color-button), .86)` | 底色 `rgba(var(--color-foreground), .05)` | 底線加粗 2px |
| focus-visible | 2px 實心文字色外框、外推 3px，中間 3px 背景色間隔 | 同左 | 同左 |
| active（按下） | `opacity: .88`，無位移 | 同左 | 文字 `--dalin-text-muted` |
| disabled（含「售完」） | 底 `--dalin-surface`、字 `--dalin-text-muted`、無框、`cursor: not-allowed`（不用 Dawn 預設的 50% 透明，確保「售完」清楚） | 框與字 `--dalin-text-muted` | 不適用 |
| loading | 字變透明、中間顯示主題既有 `loading-spinner`（`.loading__spinner`），按鈕寬度不變，`aria-disabled` | 同左 | 不適用 |
| 錯誤 | 按鈕本身不變色；錯誤寫在旁邊的訊息區 | | |

### 4-2. 輸入框、下拉選單、核取方塊

- 高 48（Mercari 52）、16px、內距 0 16、邊框 1px `--dalin-line-strong`、圓角 `inputs_radius` 8、底色 scheme 背景。
- placeholder：`--dalin-text-muted`。
- focus-visible：邊框改 2px 文字色（不另加光暈）。
- 錯誤：邊框 `--dalin-status-error`＋下方 13px 錯誤文字（前面加錯誤圖示，`aria-describedby` 連結）。
- disabled：底 `--dalin-surface`、字 `--dalin-text-muted`。
- 核取方塊／單選（篩選）：點擊範圍是整列標籤，高 44。

### 4-3. 商品選項（`variant-picker`，`picker_type: button`）

| 狀態 | 外觀 |
|---|---|
| 預設 | 1px `--dalin-line-strong` 框、透明底、15px 文字、高 44、最小寬 56、內距 0 16、圓角 8 |
| hover | 框改文字色 |
| 選中 | 文字色實心底、背景色字（Dawn 既有行為） |
| focus-visible | 同按鈕焦點框 |
| 不可選（該組合無貨或不存在） | 文字 `rgba(var(--color-foreground), .55)`＋斜線（Dawn 既有）；**仍可讀出名稱** |
| 色票（有色票資料時） | 32px 圓、外圈 1px 框；選中＝2px 文字色外圈＋2px 間隔；點擊範圍 44；**選到的顏色名稱顯示在選項標題旁**（「顏色：黑色」），不只靠顏色 |

選項之間間距 8；選項組之間 20。選項標題 14px／600。

### 4-4. 數量

高 48、寬 140、邊框 strong、圓角 8；− ＋ 按鈕各 44×44；數字 16px／tabular-nums。到下限時 − 為 disabled 樣式。

### 4-5. 徽章

| 種類 | 配色 | 位置 | 文字 |
|---|---|---|---|
| 售完 | scheme-3（`#E2DFD8` 底、墨黑字，13.60:1） | 圖片左下（`badge_position`） | 主題 locales「售完」 |
| 特價 | scheme-4（墨黑底、紙色字，16.60:1） | 同上 | 主題 locales |
| 預購／現貨（`dalin-card-status`，依商品標籤） | 透明底＋1px `--dalin-line-strong` 框、墨黑字 | 圖片左上，距邊 8 | 卡片 snippet 內既有文字 |

12px、500、字距 0.08em、內距 4 10、膠囊。售完商品卡：圖片 `opacity: .6`（文字與價格維持全對比）——需在 `snippets/card-product.liquid` 外層加一個 `card--sold-out` class（受保護檔，見第 7 節 P3）。

### 4-6. 商品卡（`snippets/card-product.liquid`，樣式寫在 CSS 檔）

- 無外框、無陰影（`card_style: standard`、`card_border_thickness: 0`）。
- 圖片區：`card_color_scheme` scheme-2 當底盤、1:1、`contain`＋7% 內距（既有）、圓角 4。
- 文字區：上方 10、左右 0；商品名 14／15px、行高 1.5、最多 2 行（`-webkit-line-clamp: 2`）、左對齊、主文字色（不是 75%）；價格 15／16px、600、tabular-nums。原價刪除線 13px `--dalin-text-muted`，特價本身仍是主文字色（不用紅）。
- 整張卡片可點（Dawn 既有），點擊範圍天然 > 44。
- 桌面滑過：第二張圖淡入（既有）、商品名加底線；手機無滑過效果。
- `show_vendor` false、`show_rating` false、`quick_add` none（維持；快速加入會繞過商品頁的庫存確認流程，不建議開）。

### 4-7. 庫存狀態訊息（`[data-dalin-stock-message]`，受保護）

**結構與 JS 一律不動**。只對既有屬性加樣式；容器是 `role="status"`、`aria-live="polite"`，狀態寫在 `data-state`。

`data-state` 的實際值請 frontend-dev 讀 `assets/dalin-dawn-purchase-guard.js`、`assets/dalin-source-stock.js`、`assets/dalin-dawn-cart-guard.js` 後對應到下表四種語意（本快照沒有這些 JS，無法確認值）。

| 語意 | 圓點顏色 | 文字顏色 | 圖示 | 對比（主背景） |
|---|---|---|---|---|
| 確認中 | `--dalin-status-pending`（8px 圓點，不閃爍） | `--dalin-text-muted` | 無 | 5.95:1 |
| 可購買 | `--dalin-status-ok` | 主文字色 | 無 | 16.60:1（文字）／點 5.84:1 |
| 缺貨 | `--dalin-status-error` | `--dalin-status-error` | 前置 × 圖示（`icon-error.svg`，16px） | 8.06:1 |
| 無法確認／錯誤 | `--dalin-status-warn` | 主文字色 | 前置 ! 圖示 | 16.60:1 |

規格：只寫在 `[data-dalin-stock-message]:not([hidden])` 上（**不可對 `[hidden]` 設 `display`**，會讓隱藏失效）；`display: flex; gap: .8rem; align-items: baseline`；14／15px、行高 1.6；上下外距 12；左對齊、與按鈕同寬。狀態改變時淡入 150ms（reduced-motion 時無）。顏色永遠搭配文字（＋缺貨／錯誤加圖示），不只靠顏色。容器的 Dawn class `product-form__error-message-wrapper` 預設 12px，要用 `[data-dalin-stock-message]` 選擇器覆蓋成 14／15px。
購物車通知與購物車頁的同名容器套用同一套樣式。

另一個 `role="alert"` 的一般錯誤容器（`buy-buttons.liquid` 上方）：`--dalin-status-error`＋既有錯誤圖示、14px。

### 4-8. 篩選膠囊（集合頁 `dalin-product-type-bar__item`、`dalin-stock-shortcut` 內的連結）

高 44、內距 0 16、膠囊、15px。未選：透明底＋1px `rgba(var(--color-foreground), .25)` 框、主文字色字。選中（`.is-active`／`aria-current`）：文字色實心、背景色字、600。focus-visible：同按鈕焦點框。橫向可滑，左右各留 20 邊界（與頁面邊界對齊），最後一顆露出一半暗示可滑。`dalin-stock-shortcut` 的連結從 `.button--secondary` 外觀改為同款膠囊（只改樣式；class 可加不可刪）。

### 4-9. 分類磚（首頁 `home-categories`）

次背景（`--dalin-surface`）、圓角 4、高 64（手機）／88（桌面）、內距 0 16、名稱 16／17px 600 左對齊、右側裝飾箭頭 → 16px 次要色。整格可點（stretched link）。hover：底色 `rgba(var(--color-foreground), .06)` 疊加；focus-visible：焦點框畫在整格外；active：`opacity: .88`。有圖片時：圖在上（1:1、圓角 4、底盤同色），名稱在下、不加底色。

### 4-10. 服務列（`dalin-service-cards` 改版）

手機：單欄清單；每列上方細線；整列是一個 `<a>`（目前只有按鈕可點）；標題 H3 17px／600；說明 14px 次要色；右側 → 20px。列高 ≥ 72。不顯示插畫、不顯示小圖示、不用螢光筆底線、不用咖啡色按鈕。
桌面：3 欄，每欄頂端細線、內距上 20，結構同手機。
`link_label`（立即使用／查看詳情／提出需求）：改為視覺隱藏、保留給讀屏（或做成標題後的小字，由主控決定；本文建議隱藏以減少字量）。
新設定見第 6 節。

### 4-11. 聯絡清單（`dalin-contact-links`，受保護：LINE 網址寫死）

4 列清單：LINE 官方帳號、LINE 社群、Threads（新增，讀 `settings.social_threads_link`，空白時不顯示）、Instagram。每列：左 24px 單色圖示（文字色，**不用 LINE 綠**）、名稱 15px／600、說明 13px 次要色、右側 ›；列高 ≥ 64；細線分隔；無圓角卡片、無底色、無滑過上移。桌面 2 × 2。標題 H2 規格、字距改 0.04em（移除負字距）。既有 LINE 網址與 `target`／`rel` **不動**。

### 4-12. 浮動 LINE 按鈕（`snippets/dalin-contact-float.liquid`，受保護）

保留現狀：LINE 綠 `#06C755`、54px（手機）／50px（桌面）、右下、`env(safe-area-inset-bottom)`、`--obscured` 隱藏機制。唯一建議（P3、需主控同意才動受保護檔）：tooltip 的米色與焦點框咖啡色 `#755742` 改為 scheme-1 背景與文字色。

### 4-13. 手風琴（商品頁 `product-disclosures`）

同 FAQ（3-8）：細線分隔、標題 H4 16／17px、整列 ≥ 56、右側 ⌄ 旋轉 180°（200ms）。`snippets/product-disclosures.liquid` 內有清除特定庫存文字的邏輯，**不動**，只改 CSS。

### 4-14. 段落標題

左對齊；前綴朱色短線（1-4 第 2 點）；與「查看全部」同一行時，連結靠右、基線對齊。套用在：`.collection__title .title`、`.multicolumn .title`、`.dalin-service-cards` 的標題、`.dalin-shopping-flow__heading`（目前置中 → 改左）、`.dalin-faq__title`、`.dalin-contact-links__title`、`related-products` 標題。

---

## 5. 無障礙要求

| 項目 | 要求 |
|---|---|
| 焦點樣式 | 覆蓋 `assets/base.css` 的 `--focused-base-outline` 為 `.2rem solid rgb(var(--color-foreground))`、`--focused-base-outline-offset: .3rem`、`--focused-base-box-shadow: 0 0 0 .3rem rgb(var(--color-background))`。只在 `:focus-visible` 顯示（既有規則已處理滑鼠點擊不顯示） |
| 對比 | 見 1-3；所有文字 ≥ 4.5:1，UI 邊框 ≥ 3:1。scheme-5 不當段落背景 |
| 標題層級 | 首頁：唯一 H1 在 Hero（`dalin-home-hero__heading`）；各段 H2；服務列、購物流程步驟 H3；FAQ 問題不是標題（`summary`）。商品頁：商品名 H1；手風琴 H2（視覺 H4）。集合頁：集合名 H1。Mercari：H1 報價頁標題、結果商品名 H2（既有）。新增的搜尋列不放標題 |
| 替代文字 | 商品圖沿用商品資料的 alt；Hero 用圖片 alt，沒有時用既有預設「日本選品商品與生活雜貨」；裝飾圖（服務插畫、分類箭頭）`alt=""`／`aria-hidden`；圖示按鈕必須有可讀名稱（既有 `aria-label`、`visually-hidden`） |
| 鍵盤 | Tab 順序＝視覺順序；選單抽屜、購物車通知開啟時焦點移入、Esc 關閉、關閉後回到觸發按鈕（Dawn 既有，改版時不可破壞）；選項按鈕是 radio 群組可用方向鍵（既有）；FAQ 用原生 `details/summary` |
| 狀態宣讀 | 庫存訊息 `role="status"`、價格 `role="status"`、Mercari 結果 `role="status"`（皆既有，保留） |
| 不只靠顏色 | 庫存狀態有文字（＋圖示）；選中選項有實心底；錯誤有圖示＋文字；目前頁選單有底線 |
| 文字縮放 | 使用 rem；瀏覽器放大到 200% 不出現水平捲動（商品格、篩選膠囊除外，膠囊本來就是橫滑） |
| 動態 | `prefers-reduced-motion: reduce` 時無位移、無淡入 |
| 外部連結 | LINE／Threads／Instagram 開新視窗者，保留既有 `rel="noopener"`；建議補視覺隱藏的「（在新視窗開啟）」（主題 locales 已有 `accessibility.link_messages.new_window`） |

---

## 6. 主題編輯器可調整項目

**全站設定（主題設定）**

| 群組 | 設定 ID | 本次值 | 說明 |
|---|---|---|---|
| 標誌 | `logo`、`logo_width`、`favicon` | 不變／110（暫）／不變 | |
| 色彩 | `color_schemes` scheme-1～5 | 見 1-1 | **scheme-5 的背景色＝全站朱色**；scheme-5 不要套到任何段落 |
| 字體 | `type_header_font`、`type_body_font` | 系統字 | 實際字型由 CSS 堆疊決定，換字型選擇器不會改變顯示（若日後要換品牌字型，需改 CSS） |
| 版面 | `page_width`、`spacing_grid_horizontal`、`spacing_grid_vertical` | 1200／24／32 | |
| 動畫 | `animations_reveal_on_scroll` | true | |
| 按鈕／選項／輸入框／卡片／媒體／彈出層／徽章 | 見 1-8 | | 圓角與框線全部可調 |
| 社群 | `social_instagram_link`、**`social_threads_link`（新增）** | 不變／Threads 網址 | 其他社群欄位維持空白 |
| 搜尋 | `predictive_search_show_price` | **true** | 搜尋建議顯示價格，客人不用點進去才知道多少錢 |
| 貨幣格式 | `currency_code_enabled` | **false**（建議） | 顯示「NT$1,280」而不是「NT$1,280 TWD」；客人都在台灣 |
| 購物車 | `cart_type` | notification | 不變 |

**Section／block 設定**

| 位置 | 可調 |
|---|---|
| 公告列（新增） | 文字、連結、配色 |
| 頁首 | 選單、Logo 位置、黏住方式、配色、國家／語言開關 |
| Hero（`hero-slideshow`） | 版型開關（代購主視覺／品牌 Hero）、信任列開關、eyebrow、主標題兩行、說明、主按鈕文字與連結、次要連結文字與網址、圖片、配色 |
| 首頁搜尋列（新增，選用） | 提示文字、配色、上下間距；可整段刪除 |
| 分類（`home-categories`） | 標題、每格名稱／連結／圖片、欄數、對齊、間距 |
| 精選商品（`all-products`） | 商品系列、數量、欄數、查看全部、第二張圖 |
| 服務（`home-services`） | 每列名稱／說明／連結；**新增**：顯示標題（`show_heading`，預設開）、顯示插畫（`show_illustrations`，預設關）、配色（`color_scheme`，預設 scheme-1） |
| 購物流程、FAQ | 既有所有文字與間距（文字是營運規則，由使用者自己改） |
| 集合頁 | 每頁數量、欄數、篩選、排序 |
| 商品頁 | block 順序、選項樣式、加速結帳、圖片版型 |
| 頁尾 | 配色、電子報、區塊、LINE 網址（`dalin_contact` 區塊既有）、付款圖示、政策 |

**編輯器使用注意（給使用者）**：朱色只改 scheme-5 的「背景」一格；不要把 scheme-5 套到段落（字會看不清楚）。

---

## 7. 給 frontend-dev 的實作清單

標記：🔒＝碰到 CLAUDE.md 列為受保護的檔案（只能照本項說明的範圍改，改前完整讀過，改後回報）；⚙＝只改設定 JSON；✎＝改程式。每段落跑 `shopify theme check`。

### P0　只改設定（不碰程式）

| # | 檔案 | 內容 | 保護 |
|---|---|---|---|
| 0-1 | `config/settings_data.json` | 1-1 五組配色；1-5 字型改系統字；1-7 格線 24／32；1-8 圓角與框線；`card_color_scheme` scheme-2；`predictive_search_show_price` true；`currency_code_enabled` false；`logo_width` 110 | ⚙ |
| 0-2 | `sections/header-group.json` | `header` 的國家／語言 false；新增 `announcement-bar` section（3-6），`order` 把它放在 `header` 前 | ⚙ |
| 0-3 | `sections/footer-group.json` | footer `color_scheme` scheme-4、國家／語言 false、`enable_follow_on_shop` false、padding 48／32；**不動** `dalin_contact` 的 LINE 網址；停用中的 `dalin-faq` 不動 | ⚙ |
| 0-4 | `templates/index.json` | Hero 三個開關（3-1）；`home-categories` 4 個 block 的設定值與 `custom_css` 清空；`all-products` 欄數／數量／padding、`custom_css` 清空；`home-services` block_order；`dalin-shopping-flow` color_scheme 與 padding；`order` 調整。**所有 section ID、block ID 保留**；「日本好物」連結先留空並在實作紀錄標示待填 | ⚙ |
| 0-5 | `templates/collection.json` | 3-2 表內的值 | ⚙ |
| 0-6 | `templates/product.json` | `main` padding 32／48；其餘不動（block 順序不動） | ⚙ |

### P1　全站樣式基礎

| # | 檔案 | 內容 | 保護 |
|---|---|---|---|
| 1-1 | `layout/theme.liquid` | 只在 `<head>` 的 `{% style %}` `:root` 加入 `--dalin-accent`、`--dalin-surface`（讀 scheme-5／scheme-2）；在 `base.css` 那行之後加 `{{ 'dalin-design-system.css' \| asset_url \| stylesheet_tag }}`（放在 `dalin-apple-rounding.css` 之前）。**不動** `</body>` 前的 `dalin-contact-float`、`dalin-dawn-purchase-guard.js`、`dalin-dawn-cart-guard.js`、`<title>`／meta description、`meta-tags`、`dalin-structured-data` | 🔒（CLAUDE.md 第 3 項列為改前必讀） |
| 1-2 | 新增 `assets/dalin-design-system.css` | 1-2 tokens、字型覆蓋、粗體 600、1-6 字級、1-6 排版規則、焦點框變數、2 節 iPhone 規則（16px 表單、text-size-adjust、active）、4-1～4-9 元件樣式、4-7 庫存訊息樣式、`.caption` 放大、移除負字距、段落細線與標題短線 | ✎（新檔；含對受保護元素的**純樣式**選擇器） |
| 1-3 | `assets/base.css` 尾段 | 只改「Dalin Select product page title」那段的 `letter-spacing: -0.025em` → `0.02em`；字級改用 1-6（或移到 1-2 的新檔並刪除這段） | ✎ |
| 1-4 | `assets/dalin-layout-polish.css` | `--dalin-mobile-gutter` 2rem；頁首內距 2rem | ✎ |
| 1-5 | `sections/header.liquid` | `<style>` 內：刪除選單寫死字型；手機 min-height 5.6rem、手機 Logo 8rem | ✎ |

### P2　首頁與各段落

| # | 檔案 | 內容 | 保護 |
|---|---|---|---|
| 2-1 | `sections/slideshow.liquid` | 只改 `dalin-home-hero` 的 HTML class（外層加配色 class）與 `<style>` 規則（3-1）；信任列文字若保留，移到 locales `dalin.hero.*`（既有 key 可共用）。**不動** `dalin-proxy-hero` 分支（使用者可切回）與 schema 既有設定 ID | ✎ |
| 2-2 | `sections/dalin-service-cards.liquid` | 改清單版型（4-10）；新增設定 `show_heading`、`show_illustrations`、`color_scheme`；插畫 webp 檔保留不刪 | ✎ |
| 2-3 | `sections/dalin-shopping-flow.liquid` | 編號色改 `--dalin-text-muted`、標題靠左、手機字級 16／14 | ✎ |
| 2-4 | `assets/dalin-faq.css` | 3-8 樣式；合併重複定義 | ✎ |
| 2-5 | 新增 `sections/dalin-home-search.liquid` | 3-1 搜尋列（選用，使用者同意才加進 `index.json`） | ✎ |
| 2-6 | `config/settings_schema.json`＋`locales/zh-TW.json`＋`locales/en.default.json`（與 schema 語系檔） | 新增 `social_threads_link`（social-media 群組，`type: text`）與標籤；`general.social.links.threads`＝Threads；`settings_data.json` 填 Threads 網址（待使用者確認） | ✎ |
| 2-7 | `sections/footer.liquid` | `dalin_contact` 區塊在 Instagram 前加 Threads 一列；**LINE 兩列與 block 設定 ID 不動** | 🔒（LINE 入口） |
| 2-8 | `snippets/social-icons.liquid`、`snippets/header-drawer.liquid`、新增 `assets/icon-threads.svg` | 加 Threads 圖示（與 Instagram 同結構） | ✎ |
| 2-9 | `sections/dalin-contact-links.liquid` | 4-11 樣式；加 Threads 列（讀設定，空白不顯示）。**既有 3 個連結網址、`target`、`rel` 不動** | 🔒 |
| 2-10 | `sections/dalin-mercari-quote.liquid` | 只改 `{% stylesheet %}`（3-5）：輸入框 16px、token 化、按鈕層級。**不動 JS、endpoint、文字** | ✎（營運文字所在，勿動文字） |
| 2-11 | `sections/main-collection-product-grid.liquid` | 只改 `{% style %}`：膠囊 44px 與配色（4-8）。**不動** `<script>`、`dalin-stock-shortcut` 的連結邏輯、`服飾`／`食品`／`all` 特例 | ✎ |

### P3　需要主控同意或使用者素材

| # | 檔案 | 內容 | 保護 |
|---|---|---|---|
| 3-1 | `snippets/card-product.liquid` | 外層加 `card--sold-out` class（`card_product.available == false`）供售完圖片 60% 透明。**只加 class，不動結構、不動 `dalin-dawn-source-stock` render、不動連結與 `aria-labelledby`** | 🔒 |
| 3-2 | `sections/main-cart-footer.liquid` | `dalin-cart-trust` 寫死的中文移到 locales（文字不改）、去掉 ✓ 方塊；樣式走 CSS 檔 | 🔒（購物車） |
| 3-3 | `snippets/dalin-contact-float.liquid` | tooltip 與焦點框改用 token 色（4-12） | 🔒 |
| 3-4 | `templates/product.apparel.json` | 尺寸說明 popup（3-3）；需要使用者提供尺寸頁內容並自己指派商品範本 | ✎ |
| 3-5 | `sections/dalin-about.liquid`、`sections/dalin-mercari-card.liquid`、`assets/dalin-brand-catalog.css` | 寫死的咖啡色、漸層、陰影改 token；這幾個不在首頁，可最後做 | ✎ |

**全程不碰**：`snippets/dalin-dawn-source-stock.liquid`、`snippets/dalin-dawn-cart-stock-data.liquid`、`templates/cart.dalin-stock.liquid`、`assets/dalin-*.js`、`snippets/meta-tags.liquid`、`snippets/dalin-structured-data.liquid`、`templates/agents.md.liquid`、`snippets/buy-buttons.liquid`（樣式用 CSS 檔處理即可）、`snippets/cart-notification.liquid`（同上）、`sections/main-product.liquid`（同上）、`assets/global.js`、`assets/dalin-write-test.txt`。

---

## 8. 需要使用者決定的事（越少越好）

1. **「日本好物」分類要連到哪個商品系列？** 另外請確認「食品零食」→ 現有的「食品」系列、「衣服」→ 現有的「服飾」系列對不對。
2. **首頁要不要加一條搜尋列？**（放在 Hero 下面，建議加；不要的話在編輯器刪掉就好）
3. **Threads 網址**是 `https://www.threads.com/@dalin_select` 嗎？

以下我們會照建議做，不同意再說：價格只顯示「NT$1,280」（拿掉後面的 TWD）；頁尾拿掉「在 Shop 上追蹤」按鈕；首頁服務區塊排到商品下面、標題顯示「代購服務」（想改成別的字可以自己在編輯器改）。

---

## 9. 待畫面驗證清單（預覽架好後由 tester／reviewer 截圖確認）

1. Hero 照片在 4:3 裁切下主體是否完整（目前推論主體在右側）。
2. 商品圖是否多為白底：放在 `#ECEAE5` 底盤上是否出現「白色方框」。若很明顯，備案：(a) 商品卡底盤改 scheme-1；或 (b) 圖片加 `mix-blend-mode: multiply` 讓白底融入底盤（會讓淺色商品略暗，需看圖決定）。
3. 系統字設定後，`<head>` 是否已不再 preload Murecho；iPhone 中文是否為蘋方。
4. `dalin-card-status`（預購／現貨）目前在快照中找不到樣式，實際長相與位置需截圖確認。
5. 頁尾連結、篩選抽屜內選項、分頁數字的點擊高度是否 ≥ 44。
6. 浮動 LINE 按鈕在 Safari 工具列收合時是否太貼近 Home 指示條。
7. 選單抽屜底部內容在 iPhone 是否被工具列蓋住。
8. 首屏是否露出下一段標題（手機約 y 770、桌面約 y 790）。
9. Logo 原檔顏色與比例（決定 `logo_width` 與手機 Logo 寬）。
10. 集合頁進入時的自動加上 `sort_by` 轉址（`main-collection-product-grid.liquid` 的 inline script）在 iPhone 上是否造成明顯的二次載入閃爍——這是既有功能，只觀察、不在本輪修改，結果回報主控。
