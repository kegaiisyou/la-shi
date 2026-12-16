#!/usr/bin/env bash
# 试玩通道部署：把当前工作区代码放到固定试玩入口，不正式发版。
#   ./scripts/deploy-preview.sh
# 与 release.sh 的区别（刻意保持）：
#   - 不改 version.json / version.js，正式短地址仍指向已发版本
#   - 不改 game.js 里的 LS_VER，不动数据库 ls_meta.version，不出 TapTap 包
#   - 不生成新版本号、不提交 release commit
# 以后改完代码跑一次本脚本，玩家打开 https://kegaiisyou.github.io/la-shi/preview.html 即可试；
# 攒够一批改动再执行 release.sh 发一版。
set -euo pipefail
cd "$(dirname "$0")/.."
export MSYS_NO_PATHCONV=1

CLOUD="https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com"
ENV_ID="la-shi-d9g35yrnaef3ef5b9"
TCB="npm exec --yes --package=@cloudbase/cli@3.9.5 -- tcb"
OUT="preview-build"
TS=$(date +%s)
VER=$(node -e "console.log(JSON.parse(require('fs').readFileSync('version.json','utf8')).v)")

echo "[0/4] 检查"
node -e "new Function(require('fs').readFileSync('game.js','utf8'))"
node -e "new Function(require('fs').readFileSync('cloud.v5.js','utf8'))"
mkdir -p "$OUT"
echo "  ok 当前正式版 $VER（不会改动）"

echo "[1/4] 生成试玩文件"
cp game.js "$OUT/game.preview.js"
cp cloud.v5.js "$OUT/cloud.preview.js"
cp config.v3.js "$OUT/config.preview.js"
python3 - "$TS" "$VER" <<'PY'
import io, re, sys
ts, ver = sys.argv[1], sys.argv[2]
h = io.open('game.html', encoding='utf-8-sig', newline='').read()
h = re.sub(r'game\.(?:v)?(?:[0-9][0-9.]*)?\.js', 'game.preview.js?t=' + ts, h)
h = re.sub(r'cloud\.[0-9A-Za-z.]*?\.js', 'cloud.preview.js?t=' + ts, h)
h = re.sub(r'config\.[0-9A-Za-z.]*?\.js', 'config.preview.js?t=' + ts, h)
h = re.sub(r'当前版本 [0-9.]+', '试玩版 · 基于 ' + ver, h)
# 版本号由 game.js 运行时重写 #verNote，静态文案会被覆盖；用 CSS 给试玩页加固定醒目标识
badge = '<style id="preview-badge">#verNote::before{content:"试玩版 · ";color:#A3341C;font-weight:700}</style>\n</head>'
assert '</head>' in h, 'game.html 缺 </head>，无法注入试玩标识'
h = h.replace('</head>', badge, 1)
assert 'src="game.js"' not in h, 'main.preview.html 仍引用裸 game.js'
io.open('preview-build/main.preview.html', 'w', encoding='utf-8', newline='').write(h)
print('  -> main.preview.html + 3 个 preview.js（批次 ' + ts + '）')
PY

echo "[2/4] 部署到固定试玩路径"
for f in main.preview.html game.preview.js cloud.preview.js config.preview.js; do
  $TCB hosting deploy "$OUT/$f" "/$f" -e "$ENV_ID" >/dev/null 2>&1 && echo "  ok /$f" || { echo "  FAIL /$f"; exit 1; }
done
$TCB hosting deploy assets /assets -e "$ENV_ID" >/dev/null 2>&1 && echo "  ok assets" || echo "  WARN 美术资源未同步（沿用线上已有资源）"

echo "[3/4] 线上校验"
TMP_CHECK=".release_check.tmp"
code=$(curl -sS --retry 2 -o "$TMP_CHECK" -w '%{http_code}' "$CLOUD/main.preview.html?t=$TS" || echo 000)
[ "$code" = "200" ] || { echo "  FAIL main.preview.html HTTP $code"; exit 1; }
grep -q "game.preview.js?t=$TS" "$TMP_CHECK" || { echo "  FAIL 入口未指向本批次脚本（疑似 CDN 缓存）"; exit 1; }
size=$(curl -sS --retry 2 -o "$TMP_CHECK" -w '%{size_download}' "$CLOUD/game.preview.js?t=$TS" || echo 0)
local_size=$(wc -c < "$OUT/game.preview.js")
[ "$size" -eq "$local_size" ] || { echo "  FAIL 脚本大小不一致: 线上 $size / 本地 $local_size"; exit 1; }
echo "  ok 入口指向本批次，main.preview.html HTTP 200，脚本 $size 字节（批次 $TS）"

echo "[4/4] 完成"
echo "  试玩地址：https://kegaiisyou.github.io/la-shi/preview.html"
echo "  正式地址：https://kegaiisyou.github.io/la-shi/  （仍是 $VER，未改动）"
echo "  提示：preview.html 首次上线需 git push；之后只跑本脚本即可更新试玩内容。"
