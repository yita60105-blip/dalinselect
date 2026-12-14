// dalin-orchestrator 專用 Bash 白名單（由 agent-policy.mjs 呼叫）：
// 只允許 git 唯讀指令、Shopify CLI 唯讀指令與 `shopify theme dev`，以及少量環境檢查指令。
// 全域的 shopify-guard.mjs 仍會另外執行。
import { deny, segments } from './lib.mjs';

export function orchestratorBash(command) {
  // 不允許輸出重新導向寫檔（2>&1、>/dev/null 除外）。
  const stripped = command.replace(/\d?>&\d|\d?>\s*\/dev\/null/g, '');
  if (/>/.test(stripped)) {
    deny('主控的 Bash 不可寫入檔案。需要改檔請交給 dalin-frontend-dev；文件請用 Write／Edit 寫在 docs/。');
  }

  const SHOPIFY = String.raw`(?:npx\s+(?:-y\s+)?@shopify\/cli(?:@\S+)?|shopify)`;
  const ALLOW = [
    // git 唯讀
    /^git\s+(status|log|diff|show|rev-parse|ls-files|blame|describe|shortlog|reflog|cat-file|ls-tree|grep)\b(?!.*--output)/,
    /^git\s+branch(\s+(-a|-r|-v|-vv|--list|--show-current|--contains\s+\S+|--merged|--no-merged))*\s*$/,
    /^git\s+remote(\s+-v)?\s*$/,
    /^git\s+tag(\s+(-l|--list)(\s+\S+)?)?\s*$/,
    /^git\s+config\s+--get\s+\S+\s*$/,
    // Shopify CLI 唯讀與本機預覽
    new RegExp(String.raw`^${SHOPIFY}\s+(version|--version|help|--help)\b`),
    new RegExp(String.raw`^${SHOPIFY}\s+theme\s+(list|info|--help|help)\b`),
    new RegExp(String.raw`^${SHOPIFY}\s+theme\s+check\b(?!.*(--auto-correct|\s-a\b|--init))`),
    new RegExp(String.raw`^${SHOPIFY}\s+theme\s+dev\b`),
    // 環境檢查
    /^(which|command\s+-v|type)\s+[\w@./-]+(\s+[\w@./-]+)*\s*$/,
    /^(node|npm|npx|git|shopify)\s+(-v|--version)\s*$/,
    /^npx\s+(--no-install\s+)?playwright\s+--version\s*$/,
    /^claude\s+(--version|mcp\s+list|mcp\s+get\s+\S+|agents)\s*$/,
    /^(pwd|date|whoami|uname(\s+-a)?)\s*$/,
    /^ls(\s+-[a-zA-Z]+)*(\s+[\w@./*-]+)*\s*$/,
    /^cd\s+\S+\s*$/,
    /^echo\b/,
    /^(head|tail|wc|grep|egrep|rg|sort|uniq|cut|cat|file|stat|du)\b(?!.*\s--pre(\s|=))/,
    // 唯讀搜尋（這版 Claude Code 在有 Bash 時不提供獨立的 Grep／Glob 工具）
    /^find\s(?!.*\s-(delete|exec|execdir|ok|okdir|fprint\S*|fls)\b)/,
    // 確認本機預覽有沒有在跑（只允許 GET localhost）
    /^curl\s+(-[sSIfLk]+\s+|--max-time\s+\d+\s+|-o\s+\/dev\/null\s+|-w\s+\S+\s+)*["']?https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/\S*)?["']?\s*$/,
    /^(lsof\s+-i(\s*:?\d+)?|ps(\s+\S+)*)\s*$/,
  ];

  for (const seg of segments(command)) {
    const s = seg.replace(/\s+/g, ' ').trim();
    if (!ALLOW.some((re) => re.test(s))) {
      deny(
        `主控的 Bash 只能用在 git／Shopify CLI 唯讀指令、shopify theme dev 與環境檢查。「${s}」不在允許範圍內。需要改主題程式碼請派 dalin-frontend-dev；需要跑測試請派 dalin-tester。`,
      );
    }
  }
}
