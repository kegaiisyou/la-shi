#!/usr/bin/env bash
# 一键发版：改完 game.js / game.html 后执行  ./release.sh 2026.12.03.1
# 生成版本化文件 → 同步数据库版本 → git push（GitHub Pages 自动发布）→ 线上校验
# 托管已迁到 GitHub Pages（同源），不再使用 CloudBase / tcb CLI。
set -euo pipefail
cd "$(dirname "$0")"
export MSYS_NO_PATHCONV=1

VER="${1:?用法: ./release.sh 2026.12.03.1}"
SITE="https://kegaiisyou.github.io/la-shi"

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

echo "[2/6] 生成新文件（仓库根，Pages 直接发布）"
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

echo "[3/6] 静态托管：无需 tcb 部署（GitHub Pages 从 main 分支自动发布）"
echo "  ok 版本化文件、assets、vendor 均已在仓库内，push 后 1-2 分钟生效"

echo "[4/6] 同步数据库版本（Supabase ls_meta.version）"
set +e
./scripts/sync-version-meta.sh
META_RC=$?
set -e
if [ "$META_RC" -eq 2 ]; then
  echo "  WARN 数据库版本未同步：客户端可能仍提示旧版，按上方 SQL 手工执行后重跑本脚本"
  if [ "${META_STRICT:-0}" = "1" ]; then
    echo "  META_STRICT=1，发版中止（数据库未同步）"
    exit 1
  fi
elif [ "$META_RC" -ne 0 ]; then
  echo "  FAIL 数据库版本同步失败，检查密钥/网络/RLS"
  exit 1
fi

echo "[5/6] 提交推送"
git add -A && git -c user.email=dev@local -c user.name=dev commit -q -m "release: $VER"
# gh-proxy 偶发 HTTP 408/520 回传断连（提交常常已上去，重试会显示 up-to-date）
PUSHED=0
for i in 1 2 3; do
  if git push -q origin main; then PUSHED=1; break; fi
  echo "  WARN push 断连，重试 $i/3"; sleep 3
done
[ "$PUSHED" = "1" ] || { echo "  FAIL push 失败，先用 git ls-remote origin main 核对远端"; exit 1; }
echo "  pushed"

echo "[6/6] 线上校验（等待 Pages 构建）"
# Git Bash 下 curl -o /dev/null 会返回 exit 23，统一用项目内固定临时文件接收
TMP_CHECK=".release_check.tmp"
ok=0
for i in $(seq 1 24); do
  code=$(curl -sS --retry 2 -o "$TMP_CHECK" -w '%{http_code}' "$SITE/main.${VER}.html?t=$(date +%s)" || echo 000)
  if [ "$code" = "200" ] && grep -q "game.${VER}.js" "$TMP_CHECK"; then ok=1; break; fi
  sleep 5
done
[ "$ok" = "1" ] || { echo "  FAIL main.${VER}.html 未发布（等待 120s 后仍不就绪）"; exit 1; }
size=$(curl -sS --retry 2 -o "$TMP_CHECK" -w '%{size_download}' "$SITE/game.${VER}.js?t=$(date +%s)" || echo 0)
local_size=$(wc -c < "game.${VER}.js")
[ "$size" -eq "$local_size" ] || { echo "  FAIL 脚本大小不一致: 线上 $size / 本地 $local_size"; exit 1; }
vjs=$(curl -fsS --retry 2 "$SITE/version.js?t=$(date +%s)" || echo "")
echo "$vjs" | grep -q "$VER" || echo "  WARN version.js 尚未返回目标版本，短地址可能滞后几分钟"
echo "  ok main.${VER}.html HTTP 200，脚本 $size 字节"
echo "发版完成 -> $SITE/main.${VER}.html"
