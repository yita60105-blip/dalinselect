#!/usr/bin/env node
// 全域 PreToolUse(Bash) 防護：所有代理（含主控）執行 Bash 前都會經過這裡。
// 擋下發布、推送到非開發用主題、碰觸密碼／金鑰、呼叫 Admin API、進入結帳等行為。
import { readInput, projectDir, loadGuardConfig, deny, ask, pass, segments, themeFlag } from './lib.mjs';

const input = readInput();
const command = String(input?.tool_input?.command ?? '');
if (!command.trim()) pass();

const cfg = loadGuardConfig(projectDir(input));
const devId = String(cfg.devThemeId ?? '').trim();
const protectedIds = Object.keys(cfg.protectedThemeIds ?? {});
const flat = command.replace(/\s+/g, ' ');

// ---- 1. 密碼、token、API 金鑰：一律不碰 ----
if (/--store-password|--password\b|SHOPIFY_CLI_THEME_TOKEN|SHOPIFY_FLAG_STORE_PASSWORD|SHOPIFY_FLAG_PASSWORD|\bshp(at|ss|ca|pa|tka)_/i.test(flat)) {
  deny('代理不可要求、讀取、儲存或在指令中帶入任何密碼、token 或 API 金鑰。商店密碼請由使用者在自己的終端機輸入。');
}
if (/(^|[\s/'"])\.env(\.|\b)|(\.config|Preferences|AppData[\\/]Roaming)[\\/]+shopify|shopify-cli-(kit|store)|\.shopify[\\/]+.*(token|session)/i.test(flat)) {
  deny('不可讀取 .env 或 Shopify CLI 的登入／設定檔（可能含金鑰）。');
}

// ---- 2. Admin API、商店資料、結帳 ----
if (/myshopify\.com\/admin|\/admin\/api\/|admin\.shopify\.com/i.test(flat) && /\b(curl|wget|http|fetch|node|python)/i.test(flat)) {
  deny('不可直接呼叫 Shopify Admin API。這次改版只改主題，不改商品、價格、庫存、訂單、折扣等商店資料。');
}
if (/\b(curl|wget)\b.*\/(checkouts?|payments?)\b/i.test(flat)) {
  deny('不可進入結帳或付款流程，也不可送出真實訂單。');
}

for (const seg of segments(command)) {
  const s = seg.replace(/\s+/g, ' ');
  const isShopify = /(^|\s|\/)(shopify|@shopify\/cli(@\S+)?)(\s|$)/i.test(s);
  const themeCmd = s.match(/\btheme\s+([a-z-]+)/i)?.[1]?.toLowerCase();

  // ---- 3. Shopify CLI ----
  if (isShopify && /\bapp\s+(deploy|release|versions?)\b/i.test(s)) {
    deny('不可部署或發布 Shopify App。');
  }
  if (isShopify || themeCmd) {
    if (/\btheme\s+publish\b/i.test(s)) {
      deny('絕對不可執行 shopify theme publish。發布由使用者本人在 Shopify 後台決定。');
    }
    if (/\btheme\s+(delete|rename)\b/i.test(s)) {
      deny('不可刪除或重新命名任何主題。');
    }
    if (/--allow-live|--live(?![\w-])|(^|\s)-l(\s|=|$)/i.test(s) && themeCmd) {
      deny('不可對上線中主題（live / MAIN）做任何操作。');
    }
  }

  if (themeCmd === 'push') {
    if (/--publish(?![\w-])|(^|\s)-p(\s|$)/i.test(s)) deny('theme push 不可帶 --publish。');
    if (/--unpublished(?![\w-])|(^|\s)-u(\s|$)/i.test(s)) deny('不可用 --unpublished 建立新主題；只能推送到使用者指定的開發用主題。');
    const id = themeFlag(s);
    if (!id) deny('theme push 必須明確指定 --theme <開發用主題 ID>。');
    if (protectedIds.includes(id)) deny(`主題 ${id}（${cfg.protectedThemeIds[id]}）受保護，不可推送。`);
    if (!devId) deny('尚未設定開發用主題 ID。請使用者在 .claude/shopify-guard.json 填入 devThemeId 後再推送。');
    if (id !== devId) deny(`只能推送到開發用主題 ${devId}，不可推送到 ${id}。`);
    ask(`即將把本機主題推送到開發用主題 ${devId}。每次推送都需要使用者本人同意。`);
  }

  if (themeCmd === 'dev') {
    const id = themeFlag(s);
    if (id) {
      if (protectedIds.includes(id)) deny(`theme dev --theme ${id} 會把檔案同步到受保護主題，不允許。請不帶 --theme 執行 shopify theme dev。`);
      if (id !== devId) deny(`theme dev 只能搭配開發用主題 ${devId || '（尚未設定）'}，或不帶 --theme。`);
    }
  }

  if (themeCmd === 'pull') ask('theme pull 會覆蓋本機的主題檔案，請使用者確認。');
  if (['share', 'duplicate', 'init', 'package', 'console', 'open'].includes(themeCmd) && (isShopify || /\btheme\b/.test(s))) {
    ask(`shopify theme ${themeCmd} 不在一般工作流程內，請使用者確認。`);
  }

  // ---- 4. git：推送需同意，強制推送禁止 ----
  if (/^git\s+push\b/i.test(s)) {
    if (/--force|--force-with-lease|(^|\s)-f(\s|$)|\s\+\S+/i.test(s)) deny('不可強制推送 git。');
    ask('git push 會把變更送到遠端，請使用者確認。');
  }
  if (/^git\s+(reset\s+--hard|clean\s+-\S*f)/i.test(s)) ask('這個 git 指令會丟棄本機變更，請使用者確認。');
}

pass();
