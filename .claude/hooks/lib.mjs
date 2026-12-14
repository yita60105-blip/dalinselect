// Dalin Select hook 共用工具（無外部相依，Node 18+）。
import { readFileSync } from 'node:fs';
import path from 'node:path';

export function readInput() {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

export function projectDir(input) {
  return path.resolve(process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd());
}

export function loadGuardConfig(dir) {
  try {
    return JSON.parse(readFileSync(path.join(dir, '.claude', 'shopify-guard.json'), 'utf8'));
  } catch {
    return {};
  }
}

function decide(decision, reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: decision,
        permissionDecisionReason: `[Dalin 安全規則] ${reason}`,
      },
    }),
  );
  process.exit(0);
}

export const deny = (reason) => decide('deny', reason);
export const ask = (reason) => decide('ask', reason);
export const pass = () => process.exit(0);

/**
 * 把一行 shell 指令切成片段（&&、||、;、|、換行、$( 、反引號）。
 * 不處理引號內的分隔符號：寧可多切、偏保守。
 */
export function segments(command) {
  return String(command)
    .split(/&&|\|\||;|\||\n|\$\(|`/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** 取得 --theme / -t 參數值（支援 --theme=1、--theme 1、-t 1、-t=1）。 */
export function themeFlag(segment) {
  const m = segment.match(/(?:--theme|(?:^|\s)-t)(?:=|\s+)(["']?)([^\s"']+)\1/);
  return m ? m[2] : null;
}
