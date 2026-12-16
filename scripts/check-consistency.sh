#!/usr/bin/env bash
# 一致性自检：本地发版文件 vs GitHub Pages 线上 vs Supabase ls_meta.version。
#
# 用法：
#   ./scripts/check-consistency.sh            # 核心文件 + 数据库版本
#   ./scripts/check-consistency.sh --assets   # 额外逐张校验 assets/art（约 340 个请求，慢）
set -euo pipefail
cd "$(dirname "$0")/.."

BASE="https://kegaiisyou.github.io/la-shi"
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
  # 本地文件可能是 CRLF、GitHub Pages 发布的是 LF，统一去掉 CR 再比哈希（换行符差异不影响功能）
  l="$(tr -d '\r' < "$f" | sha256sum | cut -d' ' -f1)"
  r="$(curl -fsSL "$BASE/$f" 2>/dev/null | tr -d '\r' | sha256sum | cut -d' ' -f1 || true)"
  # 试玩通道会临时把云端 version.js 指向 /main.preview.html，与本地正式版不同属预期差异
  if [ "$f" = "version.js" ] && [ "$l" != "$r" ]; then
    live="$(curl -fsS "$BASE/version.js?t=$(date +%s)" 2>/dev/null || true)"
    if echo "$live" | grep -q '/main.preview.html'; then
      echo "INFO 云端 version.js 指向试玩通道，release.sh 发版后自动回切"
      continue
    fi
  fi
  if [ "$l" = "$r" ]; then
    echo "OK"
  else
    echo "DIFF local=${l:0:12} remote=${r:0:12}"
    FAIL=1
  fi
done

echo "== 工作区源码 vs 版本化文件 =="
# 只比「本地 / 线上 / 数据库」会漏掉「源码已改但没发版」：版本化文件与线上一致时
# 仍会报 PASS，接手者容易误以为线上已是最新代码。这里单独提示，不算失败。
PENDING=0
for pair in "game.js:game.$VER.js" "cloud.v5.js:cloud.$VER.js" "config.v3.js:config.$VER.js" "game.html:main.$VER.html"; do
  src="${pair%%:*}"; ver_file="${pair##*:}"
  printf "%-28s " "$src"
  if [ ! -f "$ver_file" ]; then
    echo "未生成 $ver_file"
    PENDING=$((PENDING+1))
    continue
  fi
  s="$(sha256sum "$src" | cut -d' ' -f1)"
  v="$(sha256sum "$ver_file" | cut -d' ' -f1)"
  if [ "$s" = "$v" ]; then
    echo "OK 已发版"
  else
    echo "有未发版改动（线上仍是 $VER 旧内容）"
    PENDING=$((PENDING+1))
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
  if [ "$PENDING" -gt 0 ]; then
    echo "INFO 工作区有 $PENDING 个源码文件尚未发版；发版后线上才会更新"
  fi
else
  echo "FAIL 存在不一致，见上方标记"
  exit 1
fi
