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
