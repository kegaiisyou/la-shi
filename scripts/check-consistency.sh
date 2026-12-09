#!/usr/bin/env bash
# 一致性自检：本地发版文件 vs CloudBase 线上 vs Supabase ls_meta.version。
#
# 用法：
#   ./scripts/check-consistency.sh            # 核心文件 + 数据库版本
#   ./scripts/check-consistency.sh --assets   # 额外逐张校验 assets/art（约 340 个请求，慢）
set -euo pipefail
cd "$(dirname "$0")/.."

BASE="https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com"
VER="$(python3 -c "import json;print(json.load(open('version.json'))['v'])")"
FAIL=0

echo "== 版本 =="
echo "version.json = $VER"

echo "== 核心文件 =="
for f in "game.$VER.js" "main.$VER.html" "cloud.$VER.js" "config.$VER.js" version.json version.js index.html vendor/supabase.min.js; do
  printf "%-28s " "$f"
  if [ ! -f "$f" ]; then
    echo "MISSING LOCAL"
    FAIL=1
    continue
  fi
  l="$(sha256sum "$f" | cut -d' ' -f1)"
  r="$(curl -fsSL "$BASE/$f" 2>/dev/null | sha256sum | cut -d' ' -f1 || true)"
  if [ "$l" = "$r" ]; then
    echo "OK"
  else
    echo "DIFF local=${l:0:12} remote=${r:0:12}"
    FAIL=1
  fi
done

echo "== 数据库版本 =="
python3 - "$VER" <<'PY' || FAIL=1
import json,re,sys,urllib.request
ver=sys.argv[1]
c=open('config.v3.js').read()
u=re.search(r"URL:\s*'([^']+)'",c).group(1)
k=re.search(r"ANON_KEY:\s*'([^']+)'",c).group(1)
req=urllib.request.Request(u+'/rest/v1/ls_meta?select=key,value,updated_at&key=eq.version',
  headers={'apikey':k,'Authorization':'Bearer '+k})
rows=json.loads(urllib.request.urlopen(req,timeout=20).read().decode())
if not rows:
    print('FAIL ls_meta.version 不存在'); sys.exit(1)
row=rows[0]
try:
    meta=json.loads(row['value'])
except Exception:
    print('FAIL ls_meta.value 不是合法 JSON:',row['value']); sys.exit(1)
print('ls_meta:',json.dumps(meta,ensure_ascii=False), 'updated_at=',row.get('updated_at'))
if meta.get('v')!=ver:
    print('FAIL 数据库版本 %s != version.json %s'%(meta.get('v'),ver)); sys.exit(1)
if meta.get('main')!='/main.%s.html'%ver:
    print('FAIL main 指向 %s，应为 /main.%s.html'%(meta.get('main'),ver)); sys.exit(1)
print('OK 数据库版本一致')
PY

if [ "${1:-}" = "--assets" ]; then
  echo "== 美术资源（assets/art）=="
  MISS=0
  DIFF=0
  N=0
  while IFS= read -r f; do
    N=$((N+1))
    rel="${f#assets/art/}"
    printf "%-34s " "$rel"
    l="$(sha256sum "$f" | cut -d' ' -f1)"
    r="$(curl -fsSL "$BASE/assets/art/$rel" 2>/dev/null | sha256sum | cut -d' ' -f1 || true)"
    if [ "$l" = "$r" ]; then
      echo "OK"
    else
      echo "DIFF/MISSING"
      DIFF=$((DIFF+1))
      FAIL=1
    fi
  done < <(find assets/art -type f | sort)
  echo "合计 $N 个，异常 $DIFF 个"
fi

echo
if [ "$FAIL" -eq 0 ]; then
  echo "PASS 本地 / 线上 / 数据库三方一致"
else
  echo "FAIL 存在不一致，见上方标记"
  exit 1
fi
