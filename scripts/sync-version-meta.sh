#!/usr/bin/env bash
# 同步 Supabase ls_meta.version 到当前 version.json。
#
# 写入优先级：
#   1. SUPABASE_SERVICE_ROLE_KEY  -> REST /rest/v1/ls_meta（推荐，只给本机 shell）
#   2. SUPABASE_ACCESS_TOKEN      -> Supabase Management API /database/query
#   3. 两者都没有                  -> 打印可直接粘贴的 SQL，退出码 2（未写入）
#
# 无论哪种方式，最后都会用匿名 key 读回校验，读到旧版本就退出码 1。
# 绝不要把 service_role / access token 写进仓库或前端。
set -euo pipefail
cd "$(dirname "$0")/.."
export MSYS_NO_PATHCONV=1

VER="$(python3 -c "import json;print(json.load(open('version.json'))['v'])")"
MAIN="$(python3 -c "import json;print(json.load(open('version.json'))['main'])")"
[[ "$MAIN" == /* ]] || { echo "[sync-meta] FAIL main 路径异常: $MAIN"; exit 1; }
VALUE="$(python3 - "$VER" "$MAIN" <<'PY'
import json,sys
print(json.dumps({"v":sys.argv[1],"main":sys.argv[2]},ensure_ascii=False,separators=(',',':')))
PY
)"

read -r SUPABASE_URL ANON_KEY PROJECT_REF <<EOF
$(python3 - <<'PY'
import re
c=open('config.v3.js').read()
u=re.search(r"URL:\s*'([^']+)'",c).group(1)
k=re.search(r"ANON_KEY:\s*'([^']+)'",c).group(1)
ref=re.search(r"https://([a-z0-9]+)\.supabase\.co",u).group(1)
print(u,k,ref)
PY
)
EOF

echo "[sync-meta] 目标版本 $VER ($MAIN)"

# 兜底：本机 Obsidian 凭证文件里存着 Access Token（只记录路径，绝不把密钥写进仓库）。
# 任何 AI / 脚本在本机运行时，只要没有显式 export 密钥，就自动从这里读取。
# 凭证文件：~/Documents/MyVault/拉屎大作战-Supabase凭证.md
if [ -z "${SUPABASE_SERVICE_ROLE_KEY:-}" ] && [ -z "${SUPABASE_ACCESS_TOKEN:-}" ]; then
  read -r SR_KEY_FROM_VAULT TOKEN_FROM_VAULT <<EOF
$(python3 - <<'PY'
import os, re
p = os.path.join(os.path.expanduser('~'), 'Documents', 'MyVault', '拉屎大作战-Supabase凭证.md')
try:
    t = open(p, encoding='utf-8', errors='replace').read()
except Exception:
    t = ''
# 新版项目用 sb_secret_...，旧版项目用 eyJ.../service_role 字样；两者都不会过期。
sr = re.search(r'sb_secret_[A-Za-z0-9_-]+', t)
if not sr:
    sr = re.search(r'service_role[^\n]*?\beyJ[A-Za-z0-9._-]+', t)
pat = re.search(r'sbp_[A-Za-z0-9]+', t)
print((sr.group(0) if sr else ''), (pat.group(0) if pat else ''))
PY
)
EOF
  if [ -n "$SR_KEY_FROM_VAULT" ]; then
    export SUPABASE_SERVICE_ROLE_KEY="$SR_KEY_FROM_VAULT"
    echo "[sync-meta] 已从本机凭证文件读取 service_role key（不打印，长期有效）"
  elif [ -n "$TOKEN_FROM_VAULT" ]; then
    export SUPABASE_ACCESS_TOKEN="$TOKEN_FROM_VAULT"
    echo "[sync-meta] 已从本机凭证文件读取 Access Token（不打印）"
  fi
fi

write_via_service_role() {
  local body
  body="$(python3 - "$VER" "$MAIN" <<'PY'
import json,sys
val=json.dumps({"v":sys.argv[1],"main":sys.argv[2]},ensure_ascii=False,separators=(',',':'))
print(json.dumps([{"key":"version","value":val}],ensure_ascii=False,separators=(',',':')))
PY
)"
  local code
  code="$(curl -sS -o /tmp/ls_meta_write.json -w '%{http_code}' \
    -X POST "$SUPABASE_URL/rest/v1/ls_meta?on_conflict=key" \
    -H "apikey: $SUPABASE_SERVICE_ROLE_KEY" \
    -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
    -H "Content-Type: application/json" \
    -H "Prefer: resolution=merge-duplicates" \
    --data "$body")"
  if [ "$code" != "200" ] && [ "$code" != "201" ] && [ "$code" != "204" ]; then
    echo "[sync-meta] service_role 写入失败 HTTP $code"
    head -c 400 /tmp/ls_meta_write.json 2>/dev/null || true
    echo
    return 1
  fi
  echo "[sync-meta] service_role 写入成功"
}

write_via_access_token() {
  local body code
  body="$(python3 - "$VALUE" <<'PY'
import json,sys
sql="insert into public.ls_meta (key, value, updated_at) values ('version', $q, now()) on conflict (key) do update set value = excluded.value, updated_at = now();"
# 用 dollar-quote，避免单引号转义
print(json.dumps({"query": "insert into public.ls_meta (key, value, updated_at) values ('version', $lsv$" + sys.argv[1] + "$lsv$, now()) on conflict (key) do update set value = excluded.value, updated_at = now();"},ensure_ascii=False))
PY
)"
  code="$(curl -sS -o /tmp/ls_meta_write.json -w '%{http_code}' \
    -X POST "https://api.supabase.com/v1/projects/$PROJECT_REF/database/query" \
    -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
    -H "Content-Type: application/json" \
    --data "$body")"
  if [ "$code" != "200" ] && [ "$code" != "201" ]; then
    echo "[sync-meta] Management API 写入失败 HTTP $code"
    head -c 400 /tmp/ls_meta_write.json 2>/dev/null || true
    echo
    return 1
  fi
  echo "[sync-meta] Management API 写入成功"
}

WRITTEN=0
if [ -n "${SUPABASE_SERVICE_ROLE_KEY:-}" ]; then
  if write_via_service_role; then WRITTEN=1; fi
elif [ -n "${SUPABASE_ACCESS_TOKEN:-}" ]; then
  if write_via_access_token; then WRITTEN=1; fi
else
  echo "[sync-meta] 没有找到写入密钥，先做读回校验。"
  echo "[sync-meta] 若确实需要写入，在 Supabase SQL Editor 执行："
  cat <<SQL
insert into public.ls_meta (key, value, updated_at)
values ('version', '$VALUE', now())
on conflict (key) do update
set value = excluded.value, updated_at = now();
SQL
  echo "[sync-meta] 想以后全自动：export SUPABASE_SERVICE_ROLE_KEY=... 后再发版（只放在本机 shell，不要提交）。"
fi

# 匿名 key 读回校验
GOT="$(python3 - "$SUPABASE_URL" "$ANON_KEY" <<'PY'
import json,sys,urllib.request
u,k=sys.argv[1],sys.argv[2]
req=urllib.request.Request(u+'/rest/v1/ls_meta?select=key,value,updated_at&key=eq.version',
  headers={'apikey':k,'Authorization':'Bearer '+k})
print(urllib.request.urlopen(req,timeout=20).read().decode())
PY
)"

echo "[sync-meta] 读回: $GOT"
if ! printf '%s' "$GOT" | python3 -c "
import json,sys
rows=json.load(sys.stdin)
meta=json.loads(rows[0]['value']) if rows else {}
sys.exit(0 if meta.get('v')==sys.argv[1] and meta.get('main')==sys.argv[2] else 1)
" "$VER" "$MAIN"; then
  echo "[sync-meta] 数据库不是目标版本，发版后客户端可能继续提示旧版。"
  if [ "$WRITTEN" -eq 1 ]; then
    echo "[sync-meta] 写入返回成功但读回不一致，检查 RLS / 是否连错项目。"
    exit 1
  fi
  exit 2
fi
if [ "$WRITTEN" -eq 1 ]; then
  echo "[sync-meta] OK 已写入并与 version.json 一致"
else
  echo "[sync-meta] OK 数据库本来就已经是目标版本，无需写入"
fi
