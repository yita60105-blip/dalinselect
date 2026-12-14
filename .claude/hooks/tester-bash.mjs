// dalin-tester 專用 Bash 防護（由 agent-policy.mjs 呼叫）：
// 測試代理不可改主題程式碼、不可動 git 歷史、不可安裝套件（需使用者同意）、不可呼叫 Shopify CLI 的寫入指令。
// 全域的 shopify-guard.mjs 仍會另外執行。
import { deny, ask, segments } from './lib.mjs';

export function testerBash(command) {
  const QA = /^(["']?)(\.\/)?docs\/qa(\/|$)|^\/tmp\/|^\$TMPDIR|^\/dev\/null$/;

  // 重新導向寫檔：目標必須在 docs/qa/ 或暫存區。
  const redirects = [...command.matchAll(/(?<![0-9&])>{1,2}\s*([^\s;&|]+)/g)].map((m) => m[1]);
  for (const target of redirects) {
    if (!QA.test(target)) deny(`測試代理只能把輸出寫到 docs/qa/，不可寫入「${target}」。`);
  }

  for (const seg of segments(command)) {
    const s = seg.replace(/\s+/g, ' ').trim();

    if (/^git\s+(add|commit|push|reset|checkout|switch|restore|stash|merge|rebase|rm|mv|clean|cherry-pick|revert|apply|am|tag\s+\S|branch\s+-[dDmMcC])\b/.test(s)) {
      deny('測試代理不可修改 git 狀態或歷史。');
    }
    if (/(^|\s)(shopify|@shopify\/cli\S*)\s/.test(s) && !/\s(version|--version|theme\s+(list|info|check(?!.*(--auto-correct|\s-a\b))))\b/.test(s)) {
      deny('測試代理不可執行 Shopify CLI 的寫入指令，也不要自己啟動 theme dev（商店密碼需使用者輸入）。請回報主控。');
    }
    if (/^(sed|perl)\s+(-\S*i|--in-place)/.test(s)) deny('測試代理不可原地修改檔案。');
    if (/^(npm|pnpm|yarn)\b(\s+--?\S+(\s+[^-\s]\S*)?)*\s+(i|install|add|ci|update|uninstall|remove)\b/.test(s) || /^npx\b.*\bplaywright\s+install\b/.test(s)) {
      ask('安裝套件或瀏覽器需要使用者同意。安裝前請確認使用者已經同意這個指令。');
    }
    if (/^(rm|mv|cp|touch|mkdir|tee|truncate|ln|chmod)\b/.test(s)) {
      const operands = s.split(' ').slice(1).filter((t) => !t.startsWith('-'));
      // cp 的來源可以在任何地方，但目的地（最後一個參數）必須在 docs/qa/
      const checked = /^cp\b/.test(s) ? operands.slice(-1) : operands;
      const bad = checked.filter((t) => !QA.test(t));
      if (bad.length) deny(`測試代理只能在 docs/qa/ 內建立或刪除檔案，不可操作：${bad.join('、')}`);
    }
    if (/\b(curl|wget)\b/.test(s) && /(\s-X\s*(POST|PUT|PATCH|DELETE)|\s(-d|--data\S*|-F|--form)\s)/i.test(s)) {
      deny('測試代理只能用 GET 檢查網址，不可送出資料。');
    }
  }
}
