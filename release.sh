#!/usr/bin/env bash
# 一键发版：改完 game.js / game.html 后执行  ./release.sh 2026.12.03.1
# 做四件事：生成新文件名（绕开 CDN 路径缓存）→ 同步版本描述文件 → 部署 → 线上校验
set -euo pipefail
cd "$(dirname "$0")"

VER="${1:?用法: ./release.sh 2026.12.03.1}"
CLOUD="https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com"
ENV_ID="la-shi-d9g35yrnaef3ef5b9"
TCB="npx --yes --package=@cloudbase/cli@3.9.5 tcb"

echo "[1/5] 语法检查"
node -e "new Function(require('fs').readFileSync('game.js','utf8'))"
node -e "new Function(require('fs').readFileSync('cloud.v5.js','utf8'))"

echo "[2/5] 版本号写入脚本"
sed -i "s/var LS_VER = '[0-9.]*'/var LS_VER = '$VER'/" game.js

echo "[2/5] 生成新文件"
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

echo "[3/5] 部署"
for f in "game.${VER}.js" "cloud.${VER}.js" "config.${VER}.js" "main.${VER}.html" version.json version.js index.html; do
  $TCB hosting deploy "$f" "/$f" -e "$ENV_ID" >/dev/null 2>&1 && echo "  ok $f" || { echo "  FAIL $f"; exit 1; }
done
$TCB hosting deploy vendor/supabase.min.js "/vendor/supabase.min.js" -e "$ENV_ID" >/dev/null 2>&1 && echo "  ok vendor/supabase.min.js" || { echo "  FAIL vendor/supabase.min.js"; exit 1; }

echo "[3.5/5] 同步美术资源"
if [ -d assets ]; then
  $TCB hosting deploy assets /assets -e "$ENV_ID" >/dev/null 2>&1 && echo "  ok assets" || echo "  WARN 美术资源未同步"
fi

echo "[4/5] 同步数据库版本（Supabase ls_meta 对客户端只读；CloudBase PG 已隔离，数据库版本改由 Supabase SQL 编辑器手工 UPSERT）"
# 数据库版本：手动在 Supabase SQL Editor 执行
#   insert into public.ls_meta (key, value) values ('version', '{"v":"'$VER'","main":"/main.$VER.html"}')
#   on conflict (key) do update set value = excluded.value, updated_at = now();
echo "  -> 请在 Supabase SQL Editor 手动更新 ls_meta.version（脚本不再自动写）"

echo "[4/5] 线上校验"
got=$(curl -s "$CLOUD/version.js?t=$(date +%s)")
echo "  $got"
echo "$got" | grep -q "$VER" || { echo "  版本文件没更新，检查部署"; exit 1; }
size=$(curl -s "$CLOUD/game.${VER}.js" | wc -c)
local_size=$(wc -c < "game.${VER}.js")
[ "$size" -eq "$local_size" ] || { echo "  脚本大小不一致: 线上 $size / 本地 $local_size"; exit 1; }
echo "  ok 脚本 $size 字节"

echo "[5/5] 提交"
git add -A && git -c user.email=dev@local -c user.name=dev commit -q -m "release: $VER" && git push -q origin main && echo "  pushed"
echo "发版完成 -> $CLOUD/main.${VER}.html"
