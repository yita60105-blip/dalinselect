#!/usr/bin/env node
// 各代理的權限政策（PreToolUse，於 .claude/settings.json 註冊）。
// 依 hook 輸入的 agent_type 判斷目前是哪個代理在執行。agent_type 在兩種情況都有值：
//   1) 用 `claude --agent <名稱>` 啟動、代理就是主對話時
//   2) 被主控用 Agent 工具派出的子代理
// （實測：這版 Claude Code 在 `--agent` 主對話模式下不會執行代理檔 frontmatter 裡的 hooks，所以統一放在這裡。）
import { readInput, projectDir, deny, pass } from './lib.mjs';
import { restrictWrite } from './restrict-write.mjs';
import { orchestratorBash } from './orchestrator-bash.mjs';
import { testerBash } from './tester-bash.mjs';

const THEME_DIRS = ['assets', 'blocks', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates'];
const PROTECTED_FILES = [
  // 即時庫存確認（Dawn 基底與 Horizon 版檔名）
  'assets/dalin-source-stock.js',
  'assets/dalin-dawn-purchase-guard.js',
  'assets/dalin-dawn-cart-guard.js',
  'assets/dalin-purchase-guard',
  'assets/dalin-cart-guard',
  'snippets/dalin-',
  'templates/cart.dalin-stock.liquid',
  // 給 AI 代理讀的營運說明
  'templates/agents.md.liquid',
  // 商品頁、加入購物車、商品選項、購物車（Dawn 基底）
  'sections/main-product.liquid',
  'sections/main-cart-items.liquid',
  'sections/main-cart-footer.liquid',
  'snippets/buy-buttons.liquid',
  'snippets/cart-drawer.liquid',
  'snippets/cart-notification.liquid',
  'snippets/product-variant-picker.liquid',
  'snippets/product-variant-options.liquid',
  'assets/global.js',
  'assets/product-info.js',
  'assets/product-form.js',
  'assets/cart.js',
  'assets/cart-notification.js',
  'assets/cart-drawer.js',
  // Horizon 版（保留，避免日後切換基底時漏防）
  'assets/variant-picker.js',
  'assets/sticky-add-to-cart.js',
  'assets/component-cart-items.js',
  'blocks/buy-buttons.liquid',
  'blocks/add-to-cart.liquid',
  'blocks/accelerated-checkout.liquid',
  'snippets/quick-add.liquid',
  'snippets/cart-summary.liquid',
  'snippets/scripts.liquid',
  // SEO
  'snippets/meta-tags.liquid',
];

const input = readInput();
const agent = String(input?.agent_type ?? '');
if (!agent.startsWith('dalin-')) pass(); // 一般對話：只套用全域的 shopify-guard

const root = projectDir(input);
const tool = String(input?.tool_name ?? '');
const isWrite = ['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool);
const isBash = tool === 'Bash';
const command = String(input?.tool_input?.command ?? '');

switch (agent) {
  case 'dalin-orchestrator':
    if (isBash) orchestratorBash(command);
    if (isWrite) restrictWrite(input, root, ['docs']);
    break;

  case 'dalin-art-director':
  case 'dalin-ui-designer':
    if (isBash) deny('設計代理不可執行指令。');
    if (isWrite) restrictWrite(input, root, ['docs/design']);
    break;

  case 'dalin-frontend-dev':
    if (isWrite) restrictWrite(input, root, [...THEME_DIRS, 'docs/dev'], PROTECTED_FILES);
    break;

  case 'dalin-reviewer':
    if (isBash || isWrite) deny('dalin-reviewer 是唯讀代理，不可寫檔或執行指令。問題清單請寫在回報中。');
    break;

  case 'dalin-tester':
    if (isBash) testerBash(command);
    if (isWrite) restrictWrite(input, root, ['docs/qa']);
    break;

  default:
    // 未知的 dalin-* 代理：保守起見，不可寫檔
    if (isWrite) deny(`未登記的代理「${agent}」不可寫檔。`);
}

pass();
