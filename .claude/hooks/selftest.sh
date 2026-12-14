#!/usr/bin/env bash
# Dalin 安全 hook 自我測試。用法（在專案根目錄）：bash .claude/hooks/selftest.sh .
# 會暫時把 devThemeId 改成 555 測試推送規則，結束後還原。全部通過時最後一行是 fail=0。
cd "$1" || exit 1
export CLAUDE_PROJECT_DIR=$PWD
fail=0
t(){ # hook expected command [extra args]
  local hook=$1 exp=$2 cmd=$3; shift 3
  local got
  local agent=""; case $hook in orchestrator-bash.mjs) agent=dalin-orchestrator;; tester-bash.mjs) agent=dalin-tester;; esac
  local script=$hook; [ -n "$agent" ] && script=agent-policy.mjs
  got=$(jq -nc --arg c "$cmd" --arg a "$agent" '{tool_name:"Bash",agent_type:$a,tool_input:{command:$c}}' | node .claude/hooks/$script | jq -r '.hookSpecificOutput.permissionDecision // empty' 2>/dev/null)
  got=${got:-pass}
  local mark=OK; [ "$got" != "$exp" ] && { mark=FAIL; fail=1; }
  printf '%-4s %-20s %-5s %s\n' "$mark" "${hook%.mjs}" "$got" "$cmd"
}
w(){ # hook-args expected path
  local exp=$1 p=$2; shift 2
  local got
  got=$(jq -nc --arg p "$p" --arg a "$1" '{tool_name:"Write",agent_type:$a,tool_input:{file_path:$p}}' | node .claude/hooks/agent-policy.mjs | jq -r '.hookSpecificOutput.permissionDecision // empty' 2>/dev/null)
  got=${got:-pass}
  local mark=OK; [ "$got" != "$exp" ] && { mark=FAIL; fail=1; }
  printf '%-4s %-20s %-5s %s  [%s]\n' "$mark" restrict-write "$got" "$p" "$*"
}
G=shopify-guard.mjs
t $G deny "shopify theme publish --theme 123"
t $G deny "npx @shopify/cli theme publish"
t $G deny "shopify theme push --theme 186219921623"
t $G deny "shopify theme push"
t $G deny "shopify theme push --theme 999"
t $G deny "shopify theme push --live"
t $G deny "shopify theme push --allow-live --theme 1"
t $G pass "shopify theme dev --store dalinselect.myshopify.com"
t $G deny "shopify theme dev --store-pass""word abc"
t $G deny "shopify theme dev --theme 186219921623"
t $G pass "shopify theme dev --live-reload full-page"
t $G pass "shopify theme check"
t $G ask  "shopify theme pull --theme 123"
t $G deny "shopify theme delete -t 1"
t $G deny "cat .env"
t $G deny "cat ~/.config/shopify/cli.json"
t $G ask  "git push -u origin claude/x"
t $G deny "git push --force origin x"
t $G deny "curl -X POST https://dalinselect.myshopify.com/admin/api/2025-01/graphql.json"
t $G deny "curl -s http://127.0.0.1:9292/checkouts/abc"
t $G pass "ls -la && git status"
t $G pass "echo process.env.HOME"
BAK=$(mktemp); cp .claude/shopify-guard.json "$BAK"
jq '.devThemeId="555"' "$BAK" > .claude/shopify-guard.json
t $G ask  "shopify theme push --theme 555"
t $G ask  "shopify theme push --theme=555 --only sections/hero.liquid"
t $G deny "shopify theme push -t 555 --publish"
t $G deny "shopify theme push --theme 556"
t $G pass "shopify theme dev --theme 555"
t $G deny "shopify theme dev --theme 556"
cp "$BAK" .claude/shopify-guard.json; rm -f "$BAK"
O=orchestrator-bash.mjs
t $O pass "git status && git log --oneline -5"
t $O deny "git commit -m x"
t $O deny "git branch newbranch"
t $O pass "git branch --show-current"
t $O pass "shopify theme list --store dalinselect.myshopify.com"
t $O pass "shopify version"
t $O deny "shopify theme check --auto-correct"
t $O pass "curl -sI http://127.0.0.1:9292"
t $O deny "curl -sI https://example.com"
t $O deny "echo hi > sections/x.liquid"
t $O deny "npm install"
t $O pass "git diff 2>&1 | head -50"
t $O deny "rm -rf docs"
T=tester-bash.mjs
t $T pass "node docs/qa/runner/shoot.mjs --base http://127.0.0.1:9292 > docs/qa/r1/log.txt 2>&1"
t $T deny "echo x > sections/hero.liquid"
t $T pass "cp /tmp/a.png docs/qa/r1/"
t $T deny "rm -rf sections"
t $T pass "mkdir -p docs/qa/2026-12-14-r1"
t $T deny "git commit -am x"
t $T ask  "npm --prefix docs/qa/runner install"
t $T deny "shopify theme dev"
t $T pass "curl -s http://127.0.0.1:9292/cart.js"
t $T deny "curl -X POST http://127.0.0.1:9292/cart/add.js -d id=1"
t $T deny "sed -i s/a/b/ sections/hero.liquid"
w pass docs/design/visual-direction.md dalin-art-director
w deny sections/hero.liquid dalin-ui-designer
w deny ../outside.md dalin-art-director
w deny .claude/agents/x.md dalin-orchestrator
w deny docs/design/../../sections/a.liquid dalin-art-director
w pass docs/qa/r1/report.md dalin-tester
w pass sections/hero.liquid dalin-frontend-dev
w ask  assets/dalin-source-stock.js dalin-frontend-dev
w deny README.md dalin-frontend-dev
w deny sections/hero.liquid dalin-tester
w pass docs/design/decisions.md dalin-orchestrator
w deny sections/hero.liquid dalin-orchestrator
w deny docs/review/x.md dalin-reviewer
w pass sections/hero.liquid ""
echo "fail=$fail"
