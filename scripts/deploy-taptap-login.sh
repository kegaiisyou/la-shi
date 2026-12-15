#!/usr/bin/env bash
# 一键部署 taptap-login 云函数到 Supabase（密钥全部从环境变量读，绝不写进仓库）
# ------------------------------------------------------------------
# 用法（在本机终端执行，先把下面变量设好）：
#   export SB_TOKEN='sbp_...'                       # 新的 Supabase Access Token
#   export TAPTAP_MINIAPP_ID='tapmc42vkwlk2wj7al'
#   export TAPTAP_MINIAPP_SECRET='J3x...'
#   export SB_URL='https://onzuouiehptrgpzsdsrt.supabase.co'
#   export SB_SERVICE_ROLE='sb_secret_...'
#   export SB_ANON='sb_publishable_...'
#   ./scripts/deploy-taptap-login.sh
#
# 依据 Supabase Management API 现行规范（api.supabase.com/api/v1）：
#   1) GET   /v1/projects/{ref}/functions                 校验 token
#   2) POST  /v1/projects/{ref}/database/query             修 service_role 表权限(字段=query)
#   3) POST  /v1/projects/{ref}/functions                  建函数(body 直接带源码)
#      PATCH /v1/projects/{ref}/functions/{slug}           已存在则更新 body
#   4) POST  /v1/projects/{ref}/functions/{slug}/secrets   写密钥(不可用则给 Dashboard 兜底)
set -euo pipefail

REF="onzuouiehptrgpzsdsrt"
FN="taptap-login"
SRC="$(cd "$(dirname "$0")/.." && pwd)/supabase/functions/$FN/index.ts"

: "${SB_TOKEN:?缺少 SB_TOKEN}"
: "${TAPTAP_MINIAPP_ID:?缺少 TAPTAP_MINIAPP_ID}"
: "${TAPTAP_MINIAPP_SECRET:?缺少 TAPTAP_MINIAPP_SECRET}"
: "${SB_URL:?缺少 SB_URL}"
: "${SB_SERVICE_ROLE:?缺少 SB_SERVICE_ROLE}"
: "${SB_ANON:?缺少 SB_ANON}"
[ -f "$SRC" ] || { echo "找不到云函数源码: $SRC"; exit 1; }

export REF FN SRC
python3 <<'PY'
import json, os, urllib.request, urllib.error

REF=os.environ['REF']; FN=os.environ['FN']; SRC=os.environ['SRC']
TOKEN=os.environ['SB_TOKEN']
API=f'https://api.supabase.com/v1/projects/{REF}'

def call(method,url,payload=None):
    body=json.dumps(payload).encode() if payload is not None else None
    headers={'Authorization':f'Bearer {TOKEN}'}
    if payload is not None: headers['Content-Type']='application/json'
    req=urllib.request.Request(url,data=body,headers=headers,method=method)
    try:
        with urllib.request.urlopen(req,timeout=60) as r:
            return r.status, r.read().decode(errors='replace')
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode(errors='replace')

def show(tag,code,text): print(f'{tag}: HTTP {code} {text[:400]}')

# 1/4 校验 token
code,text=call('GET',f'{API}/functions')
if code in (401,403):
    print(f'[停止] 令牌无效（HTTP {code}）：{text[:200]}'); raise SystemExit(1)
print(f'==> 1/4 令牌有效（HTTP {code}）')

# 2/4 修复权限（字段名为 query）
sql=('GRANT SELECT, INSERT, UPDATE, DELETE ON public.ls_users TO service_role;\n'
     'GRANT SELECT, INSERT, UPDATE, DELETE ON public.ls_save TO service_role;\n'
     'GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;')
code,text=call('POST',f'{API}/database/query',{'query':sql})
show('==> 2/4 修复表权限',code,text)

# 3/4 建函数（body 直接带源码）；若已存在(409)则 PATCH 更新
src=open(SRC,encoding='utf-8').read()
payload={'slug':FN,'name':'taptap-login','body':src,'verify_jwt':False}
code,text=call('POST',f'{API}/functions',payload)
if code==409 or 'already exists' in text.lower():
    show('==> 3/4 函数已存在，改为更新',code,text)
    code,text=call('PATCH',f'{API}/functions/{FN}',{'body':src,'verify_jwt':False})
show('==> 3/4 部署源码',code,text)

# 4/4 写 secrets（Management API 未必有该端点，失败给 Dashboard 兜底）
secrets=[
 {'name':'TAPTAP_MINIAPP_ID','value':os.environ['TAPTAP_MINIAPP_ID']},
 {'name':'TAPTAP_MINIAPP_SECRET','value':os.environ['TAPTAP_MINIAPP_SECRET']},
 {'name':'SUPABASE_URL','value':os.environ['SB_URL']},
 {'name':'SUPABASE_SERVICE_ROLE_KEY','value':os.environ['SB_SERVICE_ROLE']},
 {'name':'SUPABASE_ANON_KEY','value':os.environ['SB_ANON']},
]
code,text=call('POST',f'{API}/functions/{FN}/secrets',secrets)
show('==> 4/4 写入 secrets',code,text)
if code>=400:
    print('    [提示] 该端点不可用，secrets 需在 Dashboard 手动填：')
    print('    Edge Functions -> taptap-login -> Secrets -> Add secret，逐条加上上面 5 项')

print('\n==> Function URL：')
print(f'https://{REF}.supabase.co/functions/v1/{FN}')
PY
