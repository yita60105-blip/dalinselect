# docs/qa：測試輸出與工具

dalin-tester 只能寫入這個資料夾。每一輪測試放在 `docs/qa/round-N/`（截圖、`results.json`、`report.md`）。

> ⚠️ Playwright WebKit 只是模擬，**不等於真實 iPhone Safari**。實機結果以使用者用自己的 iPhone 檢查為準。
> ⚠️ Checkout 與付款流程依規定**不測試**，任何報告都不可寫成「已測試通過」。

## 一次性安裝（需要使用者同意後才執行）

```bash
npm --prefix docs/qa/runner install
```

```bash
npx --prefix docs/qa/runner playwright install webkit
```

Linux 若缺系統套件，另外執行 `npx --prefix docs/qa/runner playwright install-deps webkit`（需要 sudo）。

## 截圖與基本檢查

前提：使用者已在自己的終端機執行 `shopify theme dev --store dalinselect.myshopify.com`（密碼自己輸入），預覽網址可連線。

```bash
node docs/qa/runner/shoot.mjs --base http://127.0.0.1:9292 --out docs/qa/round-1 --pages /,/collections/all,/products/<商品handle>,/cart
```

選項：

| 選項 | 預設 | 說明 |
|---|---|---|
| `--base` | `http://127.0.0.1:9292` | 預覽網址 |
| `--out` | `docs/qa/run-<日期>` | 輸出資料夾（必須在 `docs/qa/` 內） |
| `--pages` | `/,/collections/all,/cart` | 以逗號分隔的路徑 |
| `--browser` | `webkit` | `webkit`／`chromium`／`firefox` |
| `--viewports` | `iphone,desktop` | `iphone`（393×852）、`iphone-safari-ui`（393×659，近似 Safari 工具列出現時的可視範圍）、`desktop`（1440×900） |

輸出：每頁每個尺寸各一張首屏（`-fold.png`）與整頁（`-full.png`）截圖，以及 `results.json`，內容包括：
HTTP 狀態、Console 錯誤／警告、頁面錯誤、失敗請求與 4xx/5xx、DOMContentLoaded／load／LCP、請求數與傳輸量、
橫向溢出、手機上小於 44px 的點擊目標、缺 alt 的圖片、LINE／Threads 連結、title／meta description／JSON-LD／h1 數量、
即時庫存元素（`[data-dalin-source-stock]`、`[data-dalin-stock-message]`）是否存在。

腳本會攔截所有 `/checkout`、`/payments` 請求，不會進入結帳。
