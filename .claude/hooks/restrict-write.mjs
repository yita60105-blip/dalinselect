// 寫檔路徑限制：只允許寫入指定的資料夾（相對於專案根目錄）。
// askList：寫入這些檔案（或前綴）前需要使用者確認，例如受保護的即時庫存檔案。
import path from 'node:path';
import { deny, ask } from './lib.mjs';

export function restrictWrite(input, root, allowed, askList = []) {
  const ti = input?.tool_input ?? {};
  const target = ti.file_path ?? ti.notebook_path ?? ti.path;
  if (!target) return;

  const abs = path.resolve(root, String(target));
  const rel = path.relative(root, abs).split(path.sep).join('/');

  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    deny(`不可寫入專案以外的路徑：${abs}`);
  }
  if (rel === '.claude' || rel.startsWith('.claude/') || rel === 'CLAUDE.md') {
    deny('代理不可修改 .claude/ 設定或 CLAUDE.md。這些由使用者管理。');
  }

  const ok = allowed.some((dir) => {
    const d = dir.replace(/\/+$/, '');
    return rel === d || rel.startsWith(`${d}/`);
  });
  if (!ok) {
    deny(`這個代理只能寫入：${allowed.join('、')}。目標「${rel}」不在允許範圍內。`);
  }

  if (askList.some((p) => rel === p || rel.startsWith(p))) {
    ask(`「${rel}」屬於受保護的既有功能（即時庫存確認／購物車／商品表單／SEO）。修改前請使用者確認，並說明已讀過相關程式碼。`);
  }
}
