#!/usr/bin/env bash
# Dalin Select 改版：本機一鍵設定。請由使用者在「自己電腦的終端機」於專案根目錄執行：
#   bash scripts/setup-local.sh
# 適用 macOS／Linux（Windows 請用 WSL 或 Git Bash）。
#
# 這支腳本會：檢查環境 → 安裝 Shopify CLI → 找出「Horizon - Dalin 改版開發中」的主題 ID
#   → 填入 .claude/shopify-guard.json → 拉取主題 → 安裝截圖工具 → 詢問後 commit。
# 它不會發布主題、不會推送主題、不會 git push，也不會讀取或儲存任何密碼（登入與商店密碼由 Shopify CLI 在你的瀏覽器／終端機處理）。
# 事先必須在 Shopify 後台複製上線主題並命名為「Horizon - Dalin 改版開發中」（不要按發佈）。
set -euo pipefail

STORE="dalinselect.myshopify.com"
DEV_NAME="Horizon - Dalin 改版開發中"
GUARD=".claude/shopify-guard.json"

say()  { printf '\n\033[1m== %s\033[0m\n' "$*"; }
ok()   { printf '   ✓ %s\n' "$*"; }
die()  { printf '\n\033[31m✗ %s\033[0m\n' "$*" >&2; exit 1; }
ask()  { local a; read -r -p "   $1 [y/N] " a; [[ "$a" =~ ^[Yy]$ ]]; }

[[ -f "$GUARD" && -f CLAUDE.md ]] || die "請在專案根目錄（有 CLAUDE.md 和 .claude/ 的資料夾）執行這支腳本。"

say "1/6 檢查環境"
command -v git  >/dev/null || die "找不到 git，請先安裝。"
command -v node >/dev/null || die "找不到 Node.js，請先安裝 Node 20.10 以上。"
NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]')
(( NODE_MAJOR >= 20 )) || die "Node 版本太舊（$(node -v)），Shopify CLI 需要 20.10 以上。"
ok "git $(git --version | awk '{print $3}')、node $(node -v)"
if command -v claude >/dev/null; then ok "Claude Code 已安裝"; else printf '   ! 找不到 claude 指令。之後要用 claude --agent dalin-orchestrator 前請先安裝 Claude Code。\n'; fi

say "2/6 Shopify CLI"
if ! command -v shopify >/dev/null; then
  ask "尚未安裝 Shopify CLI，要執行 npm install -g @shopify/cli@latest 嗎？" || die "沒有 Shopify CLI 就無法繼續。"
  npm install -g @shopify/cli@latest
fi
ok "$(shopify version 2>/dev/null | head -1)"

say "3/6 找出開發用主題（會開瀏覽器請你登入 Shopify）"
LIST_JSON=$(shopify theme list --store "$STORE" --json 2>/dev/null || true)
DEV_ID=""
if [[ -n "$LIST_JSON" ]]; then
  DEV_ID=$(printf '%s' "$LIST_JSON" | GUARD="$GUARD" DEV_NAME="$DEV_NAME" node -e '
    const fs = require("fs");
    let themes; try { themes = JSON.parse(fs.readFileSync(0, "utf8")); } catch { process.exit(0); }
    if (!Array.isArray(themes)) process.exit(0);
    const guard = JSON.parse(fs.readFileSync(process.env.GUARD, "utf8"));
    const protectedIds = Object.keys(guard.protectedThemeIds || {});
    const hit = themes.filter(t => t.name === process.env.DEV_NAME && String(t.role).toLowerCase() !== "live" && !protectedIds.includes(String(t.id)));
    if (hit.length === 1) process.stdout.write(String(hit[0].id));
  ' || true)
fi
if [[ -z "$DEV_ID" ]]; then
  printf '   找不到名為「%s」的未發布主題，或有多個同名主題。目前的主題清單：\n' "$DEV_NAME"
  shopify theme list --store "$STORE" || true
  read -r -p "   請輸入開發用主題的 ID（純數字；不要輸入標示 [live] 的那個）：" DEV_ID
fi
[[ "$DEV_ID" =~ ^[0-9]+$ ]] || die "主題 ID 必須是純數字。"
GUARD="$GUARD" DEV_ID="$DEV_ID" node -e '
  const fs = require("fs");
  const g = JSON.parse(fs.readFileSync(process.env.GUARD, "utf8"));
  if (Object.keys(g.protectedThemeIds || {}).includes(process.env.DEV_ID)) { console.error("這是受保護的主題 ID（含上線中主題），不能當開發用主題。"); process.exit(1); }
' || die "拒絕使用受保護的主題 ID。請確認你複製出來的是新的那一份。"
ok "開發用主題 ID：$DEV_ID"
if ! ask "確認這個 ID 對應「$DEV_NAME」，且不是上線中的主題？"; then die "已取消。請到後台確認後再執行。"; fi
GUARD="$GUARD" DEV_ID="$DEV_ID" node -e '
  const fs = require("fs");
  const g = JSON.parse(fs.readFileSync(process.env.GUARD, "utf8"));
  g.devThemeId = process.env.DEV_ID;
  fs.writeFileSync(process.env.GUARD, JSON.stringify(g, null, 2) + "\n");
'
ok "已寫入 $GUARD"

if git ls-files --error-unmatch layout/theme.liquid >/dev/null 2>&1; then
  say "4/6 主題檔案已在 git 裡（雲端已建立快照並開始改版），跳過拉取"
  printf '   拉取會覆蓋改版中的檔案，所以這一步不執行。要比對 Shopify 上的最新版，請先告訴主控。\n'
else
  say "4/6 拉取主題到本機（會覆蓋專案根目錄的主題檔案）"
  ask "從主題 $DEV_ID 拉取到目前資料夾？" || die "已取消。"
  shopify theme pull --theme "$DEV_ID" --store "$STORE" --path .
fi
[[ -f layout/theme.liquid && -d sections && -d snippets ]] || die "拉取後找不到 layout/theme.liquid 或 sections/、snippets/，請檢查上面的輸出。"
ok "主題檔案已就位（架構：$([[ -d blocks ]] && echo 'Horizon／theme blocks' || echo 'Dawn 系列，沒有 blocks/')）"
# 即時庫存相關檔案：Horizon 版與 Dawn 版檔名不同，只要求至少有庫存檢查模組與 JSON 端點
for f in assets/dalin-source-stock.js templates/cart.dalin-stock.liquid; do
  if [[ -f "$f" ]]; then ok "受保護檔案存在：$f"; else printf '   ! 找不到受保護檔案：%s（請告訴主控）\n' "$f"; fi
done
GUARDS=$(ls assets/dalin-*guard*.js 2>/dev/null | tr '\n' ' ')
if [[ -n "$GUARDS" ]]; then ok "購買防護：$GUARDS"; else printf '   ! 找不到任何 assets/dalin-*guard*.js 購買防護檔案（請告訴主控）\n'; fi

say "5/6 截圖工具"
if command -v claude >/dev/null; then
  if claude mcp list 2>/dev/null | grep -q '^playwright'; then ok "Playwright MCP 已設定"
  else claude mcp add playwright --scope project -- npx -y @playwright/mcp@latest --browser webkit --output-dir docs/qa/screenshots && ok "已加入 Playwright MCP（webkit）"; fi
fi
npm --prefix docs/qa/runner install
(cd docs/qa/runner && npx playwright install webkit)
ok "截圖腳本與 WebKit 已安裝"

say "6/6 commit（本機，不會 push）"
git status --short | head -15
if ask "把目前的變更 commit 起來，方便之後回溯？"; then
  git add -A
  git commit -m "拉取開發用主題（$DEV_NAME）並設定 devThemeId" >/dev/null
  ok "已 commit"
fi

cat <<EOF

完成。接下來：
  視窗 A：shopify theme dev --store $STORE      （商店密碼由你自己輸入，不要貼給任何人）
  視窗 B：claude --agent dalin-orchestrator      （和主控對話，並回覆 docs/design/brand-brief.md 的問題）
預覽網址預設為 http://127.0.0.1:9292
EOF
