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
