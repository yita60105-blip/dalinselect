# 實作紀錄（dalin-frontend-dev）

> 基準（`docs/dev/baseline.md`）：error 2465（MatchingTranslations 2464＋ValidSettingsKey 1）、warning 40。
> 雲端容器沒有預覽，所有「畫面」項目標示「待畫面驗證」。
> 受保護關鍵字比對：`grep -rnoE "dalin-dawn-purchase-guard|dalin-dawn-cart-guard|data-dalin-stock-message|data-dalin-cart-guard|dalin_stock|dalin-structured-data|dalin-contact-float|line\.me|lin\.ee"`（assets／config／layout／locales／sections／snippets／templates），基準 58 筆。

## P0　只改設定
**改動檔案**：`config/settings_data.json`（只動 `current`，不動 `presets`）、`sections/header-group.json`、`sections/footer-group.json`、`templates/index.json`、`templates/collection.json`、`templates/product.json`。

- 0-1 `settings_data.json`：scheme-1～5 全換成墨朱值；字型選擇器改 `arial_n4`（系統字，`system?` 為 true，不再 preload Murecho；`helvetica_n4` 會觸發 DeprecatedFontsOnSettingsData 警告所以不用；實際字型由 P1 CSS 堆疊決定）；`logo_width` 110；`spacing_grid_horizontal/vertical` 24／32；`variant_pills_radius`、`inputs_radius` 8；`card_color_scheme` scheme-2；`card/collection_card/blog_card/text_boxes/media_radius` 4；`media_border_thickness` 0；`popup_corner_radius` 12；`predictive_search_show_price` true；`currency_code_enabled` false。
- 0-2 `header-group.json`：`header` 國家／語言關閉；新增 `announcement-bar`（block `announcement`：文字「日本直送台灣｜LINE 諮詢」、連結為與頁尾相同的 LINE 官方帳號網址；scheme-4；不輪播），`order` 放在 `header` 前。
- 0-3 `footer-group.json`：footer scheme-4、國家／語言關、`enable_follow_on_shop` false、padding 48／32。`dalin_contact` LINE 網址與 `dalin-faq`（disabled）未動。
- 0-4 `index.json`：Hero `dalin_proxy_hero_enabled` false、`dalin_show_trust_row` false（slide-0 文字全不動；section `custom_css` 保留）；`home-categories` 四個 block 的 title／link／link_label 改成 食品零食→`/collections/食品`、日本好物→**空白（待使用者建立系列）**、衣服→`/collections/服飾`、全部商品→`/collections/all`，`text` 清空、`image` 移除，`custom_css` 清空，`column_alignment` left、padding 48；`all-products` 4 欄、8 件、padding 48、`custom_css` 清空；`home-services` `block_order` 改 mercari→wish→ichiban；`dalin-shopping-flow` scheme-1、padding 48；`order` 調整為 hero→categories→all-products→services→flow→faq（搜尋列於 P2 加入）。block ID 與 section ID 全部保留。
- 0-5 `collection.json`：每頁 24、`show_secondary_image` true、padding 24／48。
- 0-6 `product.json`：`main` padding 32／48。

**theme check**：error 1（非 MT，與基準相同）、MT 2464、warning 40（基準 40）。
**待畫面驗證**：墨朱配色整體觀感、商品圖在 `#ECEAE5` 底盤上的白底方框問題（design-system 第 9 節 2）。

## P1　全站樣式基礎
**改動檔案**：`layout/theme.liquid`（🔒）、新增 `assets/dalin-design-system.css`、`assets/base.css`、`assets/dalin-layout-polish.css`、`sections/header.liquid`。

- 1-1 `layout/theme.liquid`：只動三處——(a) viewport 加 `viewport-fit=cover`（使用者主控同意；配合 design-system.css 的 `body` 左右 `env(safe-area-inset-*)` 內距，橫向持握才不被瀏海切到；底部固定元素既有的 `env(safe-area-inset-bottom)` 現在才會真的有值，**待實機確認浮動 LINE 鈕位置**）；(b) `:root` 內用迴圈讀 `settings.color_schemes` 輸出 `--dalin-accent`（scheme-5 背景）與 `--dalin-surface`（scheme-2 背景）（用迴圈而非 `color_schemes['scheme-5']` 取值，因為迴圈寫法與檔案原有一致、確定可用）；(c) 在 `dalin-apple-rounding.css` 前載入 `dalin-design-system.css`。`render 'dalin-structured-data'`、`render 'dalin-contact-float'`、兩支 guard `<script>`、`<title>`、meta description 原封保留（行號因新增內容往後移 10 行，內容不變）。
- 1-2 `assets/dalin-design-system.css`（新）：tokens（`--dalin-line／-line-strong／-text-muted／-status-*／-tap／-space-N／-motion-*`，依配色 class 重新宣告）、字型堆疊覆蓋（蘋方、思源、微軟正黑；粗體 600）、焦點框變數、中文排版（`line-break: strict`、`text-wrap`、`.caption` 13／14px、價格 tabular-nums 且無負字距）、手機輸入框 16px、按鈕（高 52／48、停用樣式不用 50% 透明、`:active` 88%）、選項按鈕 44px、庫存訊息樣式、商品卡（左對齊、名稱 14／15px 兩行、價格 15／16px、去除滑過上移）、徽章（售完在左下、預購／現貨在左上框線）、`card--sold-out` 圖片 60%、首頁段落細線、段落標題朱色短線、分類磚（整格連結＋CSS 箭頭；連結空白的格子改虛線外框、無箭頭、字色淡，不像可點）、商品頁手風琴細線、`prefers-reduced-motion`。
  - 庫存訊息：讀過三支 JS，`data-state` 的值是 `checking`／`available`／`sold_out`／`unknown`（設計文件假設的四種語意對應成立）。**只對 `[data-dalin-stock-message]:not([hidden])` 加樣式，沒有對 `[hidden]` 設 display，沒有動結構／role／aria-live。** 因為 JS 用 `textContent` 寫入文字（會覆蓋內部 `<span>`），圖示與圓點用 `::before` 畫，不依賴子元素。缺貨／無法確認用「×／!」小圓徽（不用 icon-error.svg，那張是彩色圖，不能當 mask）。
  - 這個檔案內含受保護關鍵字 `data-dalin-stock-message`（純選擇器），所以關鍵字比對多出 10 筆都在這個新檔，屬預期。
- 1-3 `assets/base.css`：只改商品標題 `letter-spacing: -0.025em` → `0.02em`。字級由 design-system.css 覆蓋（26／34px）。
- 1-4 `assets/dalin-layout-polish.css`：`--dalin-mobile-gutter` 1.8 → 2rem；頁首手機左右內距改用同一個變數。
- 1-5 `sections/header.liquid`（`<style>`）：刪除選單寫死的 Microsoft JhengHei 字型；手機 `min-height` 7.15 → 5.6rem；手機 Logo 寬 6.5 → 8rem。

**theme check**：error 1（非 MT，同基準）、MT 2464、warning 40。
**未做**：手機選單抽屜 `100dvh`／`env(safe-area-inset-bottom)`（P1 清單沒列，留待畫面驗證後決定）；桌面頁首選單 15px／目前頁朱色底線（需要看過實際 header 結構，留待畫面驗證）。
**待畫面驗證**：Logo 寬 8rem 是否合適；`viewport-fit=cover` 後 iPhone 浮動 LINE 鈕、頁首、公告列是否被瀏海或 Home 指示條擋到；系統字後 `<head>` 不再 preload Murecho；分類磚的 stretched link／虛線格視覺；商品卡名稱兩行截斷；徽章位置與既有 `component-card.css` 的 `!important` 規則是否衝突；商品頁 `.product__accordion` 選擇器是否命中。

## P2　首頁與各段落
**改動檔案**：`sections/slideshow.liquid`、`sections/dalin-service-cards.liquid`、`sections/dalin-shopping-flow.liquid`、`assets/dalin-faq.css`、新增 `sections/dalin-home-search.liquid`、`config/settings_schema.json`、`config/settings_data.json`、`sections/footer.liquid`（🔒）、`snippets/social-icons.liquid`、`snippets/header-drawer.liquid`、新增 `assets/icon-threads.svg`、`sections/dalin-contact-links.liquid`（🔒）、`sections/dalin-mercari-quote.liquid`、`sections/main-collection-product-grid.liquid`、`templates/index.json`。

- 2-1 Hero（`slideshow.liquid`）：只動 `dalin-home-hero` 分支與 `<style>`。`dalin-proxy-hero` 分支、既有設定 ID 全部保留（`dalin_proxy_hero_enabled` 在 `index.json` 目前為 false，勾回即可切回舊版）。外層加 `color-{scheme} gradient`（讀 slide-0 的 `color_scheme`）；寫死的咖啡色全改成主題色／token；主按鈕用主題按鈕色，次要連結改成朱色底線文字連結（圖示隱藏）；拿掉 `min-height: 46rem` 與滑過上移；圖片比例手機 3:2、桌面 4:3，`object-fit: cover`；圖片維持 `loading: eager`＋`fetchpriority: high`，`sizes` 改為符合桌面 5fr:7fr 版面；桌面兩欄 5fr:7fr、欄距 6.4rem。
  - **新增 section 設定 `dalin_mobile_media_position`**（select：`top` 照片在上／`bottom` 文字在上；預設 `top`，`index.json` 已寫入 `top`）。這是 decisions D3 的可切換設定。
  - Hero 與首屏內容沒有加進場動畫（D4-C）。
  - 信任列（已關閉）文字仍寫死在 `slideshow.liquid`（原本就是，與 Hero 文案無關）；因為使用者決定關閉，**沒有搬到 locales**，只把顏色改成 token。若日後要開啟再處理。
  - **D3 驗收條件（393×659 內「開始選購商品」完整可見）無法在雲端驗證**，我用估算：頁首 92＋上內距 24＋照片 235＋間距 24＋eyebrow 18＋標題 42＋說明約 54＋按鈕 52 ≈ 約 600～640px，勉強在 659 內，**必須實機／截圖確認**；若超出請把 `dalin_mobile_media_position` 改 `bottom` 並回報。
- 2-2 `dalin-service-cards.liquid`：改為清單（手機單欄、桌面三欄，頂端細線，整列 stretched link，右側箭頭）；`link_label` 視覺隱藏但保留在連結名稱內（讀屏會唸「立即使用 Mercari 日本代購」）。**新增設定** `show_heading`（預設 true）、`show_illustrations`（預設 false）、`color_scheme`（預設 scheme-1）。移除標題前小圖示與螢光筆底線。插畫 webp 保留未刪。區塊名稱改為「代購服務清單」（只是編輯器顯示名；block 與 setting ID 未變）。`index.json` 的 `home-services` block_order 已改 mercari→wish→ichiban，順序在商品之後。
- 2-3 `dalin-shopping-flow.liquid`：只改 `{% style %}`：標題靠左（朱色短線由 design-system.css 提供）、手機 padding ×0.75、編號改 muted、手機字級 16／14、桌面 17／15。文字未動。
- 2-4 `assets/dalin-faq.css`：合併兩輪重複定義；無外框／圓角／陰影；上下細線；問題列高 ≥ 56；`+` 展開轉 45°（只用 transform，支援 reduced-motion）；答案最寬 38em；「查看完整 FAQ」改文字連結。**FAQ 文字與 `dalin-faq.liquid` 未動。**
- 2-5 新增 `sections/dalin-home-search.liquid`（真正的 GET 表單 `action=routes.search_url`、`type=search name=q`、16px、高 48、`enterkeyhint="search"`、label 用既有 `general.search.search`）；設定：`placeholder`、`color_scheme`、`padding_top/bottom`。使用者同意，已加進 `index.json`（section ID `home-search`，位置 Hero 後、分類前）。沒有接 predictive-search（沒有 JS 也能用；之後要即時建議可再接）。
- 2-6 Threads：`settings_schema.json` 新增 `social_threads_link`（social-media 群組，`type: text`；標籤與說明直接寫繁中字串，**沒有**加 `t:` 翻譯 key，因為新增 locale key 會讓 MatchingTranslations 錯誤數增加）；`settings_data.json` 預設 `https://www.threads.com/@dalin_select`；程式碼沒有寫死網址，空白時各處不顯示。
- 2-7 `footer.liquid`（🔒）：只在 `dalin_contact` 區塊 Instagram 前加一個 `{%- if settings.social_threads_link != blank -%}` 的 Threads 列。**LINE 兩列、block 設定 ID、LINE 網址完全未動**（git diff 無任何含 line.me 的刪除行）。
- 2-8 `social-icons.liquid`、`header-drawer.liquid`：Instagram 前加 Threads 圖示（同結構）；新增 `assets/icon-threads.svg`（Threads 標誌 path，**請目視確認圖形正確**）。
- 2-9 `dalin-contact-links.liquid`（🔒）：樣式改成清單（細線分隔、無卡片／底色／滑過上移、圖示用文字色不用 LINE 綠、桌面 2×2）；在 Instagram 前加 Threads 列（讀設定，空白不顯示，說明文字沿用既有 `dalin.contact.social`）。**既有三個連結的 href、`target`、`rel`、`role` 完全未動。**
- 2-10 `dalin-mercari-quote.liquid`：只改 `{% stylesheet %}`。輸入框 16px、高 52、token 化、按鈕層級（建立商品後的三個連結以 `nth-of-type` 區分主／次／文字連結）。**未動 JS、endpoint、`dalin.quote.*` 文字。**
- 2-11 `main-collection-product-grid.liquid`：只改 `{%- style -%}`。篩選膠囊 44px／15px／實心選中；`dalin-stock-shortcut` 內按鈕改膠囊；手機排序下拉 16px。**`<script>`、連結邏輯、`服飾`／`食品`／`all` 特例未動。**
- `templates/index.json`：加入 `home-search`；`home-services` 明確寫入 `show_heading/show_illustrations/color_scheme`；Hero 加 `dalin_mobile_media_position: top`；`order` 為 hero → search → categories → all-products → services → flow → faq。

**theme check**：error 1（非 MT，同基準）、MT 2464、warning 40。所有 JSON（保留檔頭註解）皆可解析。
**待畫面驗證**：Hero 3:2／4:3 裁切與焦點、手機首屏高度（見上）、分類磚虛線格（日本好物）與 stretched link、服務清單整列點擊與焦點框、FAQ 與手風琴、頁尾 Threads 位置、Threads 圖示形狀、Mercari 頁三個連結樣式、集合頁膠囊橫滑、段落間細線與標題朱色短線位置。

## P3　只做 3-1 與 3-5（3-2、3-3、3-4 本輪依指示不做）
- 3-1 `snippets/card-product.liquid`（🔒）：**只加一行** `{% unless card_product.available %} card--sold-out{% endunless %}`，加在 `.card` 外層的 class 清單。沒動結構、連結、`aria-labelledby`；此 snippet 沒有 render `dalin-dawn-source-stock`，也沒動。樣式在 `dalin-design-system.css`（`.card--sold-out .card__media` 不透明度 60%）。
- 3-5 寫死色改 token：`sections/dalin-about.liquid`（去漸層／陰影／大圓角／負字距，改 `--dalin-line`、`--dalin-text-muted`）、`sections/dalin-mercari-card.liquid`（`--dalin-surface`、前景色、焦點框）、`assets/dalin-brand-catalog.css`（去卡片外框／陰影／滑過浮起，改底盤 `--dalin-surface`、文字 token）。三個檔案已無寫死色碼（grep 確認）。這三個都不在首頁，**待畫面驗證**（`dalin-brand-catalog.css` 目前沒有任何檔案載入，屬孤兒）。

**theme check**：error 1（非 MT，同基準）、MT 2464、warning 40。
