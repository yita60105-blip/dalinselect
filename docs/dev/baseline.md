# 改版前基準（2026-12-14）

## 主題快照
- 來源：開發用主題「Horizon - Dalin 改版開發中」（ID 189083877591），以 Admin API **唯讀**讀出 382 個檔案，放在 repo 根目錄，commit 為改版起點。
- 二進位檔（webp、gif）已用 Shopify 提供的 MD5 驗證一致。
- 49＋13 個 JSON 檔（`config/settings_data.json`、`locales/*.json`、`templates/*.json`）MD5 與 Shopify 記錄不同，但全部可正常解析。推論是 Shopify 回傳時重新排版過 JSON；內容應相同，**待使用者在 Mac 上用 `shopify theme pull` 到另一個資料夾比對確認**（不要直接 pull 到 repo，會覆蓋改版）。
- 因為 repo 已有主題檔案，`scripts/setup-local.sh` 第 4 步會自動跳過 pull。

## `shopify theme check`（CLI 5.2.4）改版前結果
- errors 2465、warnings 40。
- 錯誤幾乎都是 `MatchingTranslations`（2464 筆）：非中文語系檔缺 `dalin.*` 翻譯。網站只用繁中，屬既有狀態，不在這次範圍。
- 另 1 筆既有錯誤：`templates/page.japan-proxy-faq.json` 的 `eyebrow` 設定在 `sections/dalin-faq.liquid` 不存在（ValidSettingsKey）。
- warnings：UndefinedObject 21、OrphanedSnippet 8（`dalin-brand-catalog`、`dalin-faq-1～6` 等未被引用）、UnclosedHTMLElement 3、其他 6。
- **改版驗收標準：除 MatchingTranslations 外，不可新增任何 error；warning 不可增加。**
