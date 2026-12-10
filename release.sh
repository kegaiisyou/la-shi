#!/usr/bin/env bash
# 一键发版：改完 game.js / game.html 后执行  ./release.sh 2026.12.03.1
# 做四件事：生成新文件名（绕开 CDN 路径缓存）→ 同步版本描述文件 → 部署 → 线上校验
set -euo pipefail
cd "$(dirname "$0")"
export MSYS_NO_PATHCONV=1

VER="${1:?用法: ./release.sh 2026.12.03.1}"
CLOUD="https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com"
ENV_ID="la-shi-d9g35yrnaef3ef5b9"
TCB="npm exec --yes --package=@cloudbase/cli@3.9.5 -- tcb"

echo "[0/6] 发版前检查"
[[ "$VER" =~ ^[0-9]{4}\.[0-9]{1,2}\.[0-9]{1,2}\.[0-9]+$ ]] || { echo "  FAIL 版本号格式应为 YYYY.M.D.N"; exit 1; }
if ! git fetch origin main --quiet; then
  echo "  FAIL 无法获取远端 main，请检查网络后重试"; exit 1
fi
LOCAL_HEAD=$(git rev-parse HEAD)
REMOTE_HEAD=$(git rev-parse origin/main)
if [ "$LOCAL_HEAD" != "$REMOTE_HEAD" ]; then
  echo "  FAIL 本地不是远端最新（local=$LOCAL_HEAD remote=$REMOTE_HEAD）"
  echo "  先执行 git pull --ff-only origin main，或处理分叉后再发版"; exit 1
fi
CUR_VER=$(git show HEAD:version.json | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).v))")
if [ "$CUR_VER" = "$VER" ] || [ "$(printf '%s\n%s\n' "$CUR_VER" "$VER" | sort -V | tail -n1)" != "$VER" ]; then
  echo "  FAIL 新版本必须大于当前版本 $CUR_VER"; exit 1
fi
echo "  ok 本地与远端一致，$CUR_VER -> $VER"

echo "[1/6] 语法检查"
node -e "new Function(require('fs').readFileSync('game.js','utf8'))"
node -e "new Function(require('fs').readFileSync('cloud.v5.js','utf8'))"

echo "[2/6] 版本号写入脚本"
sed -i "s/var LS_VER = '[0-9.]*'/var LS_VER = '$VER'/" game.js

echo "[2/6] 生成新文件"
cp game.js "game.${VER}.js"
cp cloud.v5.js "cloud.${VER}.js"
cp config.v3.js "config.${VER}.js"
python3 - "$VER" <<'PY'
import io, re, sys
ver = sys.argv[1]
h = io.open('game.html', encoding='utf-8-sig', newline='').read()
h = re.sub(r'game\.(?:v)?(?:[0-9][0-9.]*)?\.js', 'game.%s.js' % ver, h)
h = re.sub(r'当前版本 [0-9.]+', '当前版本 %s' % ver, h)
h = re.sub(r'cloud\.[0-9A-Za-z.]*?\.js', 'cloud.%s.js' % ver, h)
h = re.sub(r'config\.[0-9A-Za-z.]*?\.js', 'config.%s.js' % ver, h)
io.open('game.html', 'w', encoding='utf-8', newline='').write(h)
assert 'src="game.js"' not in h, 'game.html 仍引用裸 game.js，会加载到旧脚本'
io.open('main.%s.html' % ver, 'w', encoding='utf-8', newline='').write(h)
io.open('version.json', 'w', encoding='utf-8').write('{"v":"%s","main":"/main.%s.html"}' % (ver, ver))
io.open('version.js', 'w', encoding='utf-8').write('window.__LS_VER={"v":"%s","main":"/main.%s.html"};\n' % (ver, ver))
print('  -> game.%s.js / cloud.%s.js / main.%s.html / version.json / version.js' % (ver, ver, ver))
PY

echo "[3/6] 部署"
for f in "game.${VER}.js" "cloud.${VER}.js" "config.${VER}.js" "main.${VER}.html" version.json version.js index.html; do
  $TCB hosting deploy "$f" "/$f" -e "$ENV_ID" >/dev/null 2>&1 && echo "  ok $f" || { echo "  FAIL $f"; exit 1; }
done
$TCB hosting deploy vendor/supabase.min.js "/vendor/supabase.min.js" -e "$ENV_ID" >/dev/null 2>&1 && echo "  ok vendor/supabase.min.js" || { echo "  FAIL vendor/supabase.min.js"; exit 1; }

echo "[3/6] 同步美术资源"
if [ -d assets ]; then
  $TCB hosting deploy assets /assets -e "$ENV_ID" >/dev/null 2>&1 && echo "  ok assets" || echo "  WARN 美术资源未同步"
fi

echo "[4/6] 同步数据库版本（Supabase ls_meta.version）"
set +e
./scripts/sync-version-meta.sh
META_RC=$?
set -e
if [ "$META_RC" -eq 2 ]; then
  echo "  WARN 数据库版本未同步：客户端可能仍提示旧版，按上方 SQL 手工执行后重跑本脚本"
  if [ "${META_STRICT:-0}" = "1" ]; then
    echo "  META_STRICT=1，发版中止（静态文件已部署，数据库未同步）"
    exit 1
  fi
elif [ "$META_RC" -ne 0 ]; then
  echo "  FAIL 数据库版本同步失败，检查密钥/网络/RLS"
  exit 1
fi

echo "[5/6] 线上校验"
if ! got=$(curl -fsS --retry 2 "$CLOUD/version.js?t=$(date +%s)"); then
  echo "  WARN version.js 读取失败，继续校验版本化文件"
  got=""
fi
echo "  $got"
if ! echo "$got" | grep -q "$VER"; then
  echo "  WARN version.js 尚未返回目标版本（CDN 缓存或网络）；短地址可能滞后 5–10 分钟"
fi
# 注意：Git Bash 下 curl -o /dev/null 写入会返回 exit 23，导致 set -e 误判失败。
# 统一用真实临时文件接收，再读 http_code / 字节数，避免成功部署却卡在校验。
TMP_CHECK="$(mktemp 2>/dev/null || echo /tmp/ls_release_check.tmp)"
main_code=$(curl -sS --retry 2 -o "$TMP_CHECK" -w '%{http_code}' "$CLOUD/main.${VER}.html" || echo 000)
[ "$main_code" = "200" ] || { rm -f "$TMP_CHECK"; echo "  FAIL main.${VER}.html 不存在或未部署（HTTP $main_code）"; exit 1; }
size=$(curl -sS --retry 2 -o "$TMP_CHECK" -w '%{size_download}' "$CLOUD/game.${VER}.js" || echo 0)
rm -f "$TMP_CHECK"
local_size=$(wc -c < "game.${VER}.js")
[ "$size" -eq "$local_size" ] || { echo "  脚本大小不一致: 线上 $size / 本地 $local_size"; exit 1; }
echo "  ok main.${VER}.html HTTP 200，脚本 $size 字节"

echo "[6/6] 提交"
git add -A && git -c user.email=dev@local -c user.name=dev commit -q -m "release: $VER" && git push -q origin main && echo "  pushed"
echo "发版完成 -> $CLOUD/main.${VER}.html"
