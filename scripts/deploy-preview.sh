#!/usr/bin/env bash
# 试玩通道部署：把当前工作区代码发布到【原来的短地址】，不正式发版。
#   ./scripts/deploy-preview.sh
# 托管已迁到 GitHub Pages（同源），不再使用 CloudBase / tcb CLI。
# 与 release.sh 的区别（刻意保持）：
#   - 不改 version.json、game.js 里的 LS_VER、数据库 ls_meta.version
#   - 不出 TapTap 包、不生成新版本号、不写 release commit
#   - 只把仓库根 version.js 临时指向 /main.preview.html，让短地址变成试玩版
# 入口自动回切：release.sh 会重新生成并 push 正式 version.js（指向 main.<VER>.html）。
set -euo pipefail
cd "$(dirname "$0")/.."
export MSYS_NO_PATHCONV=1

SITE="https://kegaiisyou.github.io/la-shi"
TS=$(date +%s)
VER=$(node -e "console.log(JSON.parse(require('fs').readFileSync('version.json','utf8')).v)")

echo "[0/4] 检查"
node -e "new Function(require('fs').readFileSync('game.js','utf8'))"
node -e "new Function(require('fs').readFileSync('cloud.v5.js','utf8'))"
echo "  ok 当前正式版 $VER（不会改动）"

echo "[1/4] 生成试玩文件（仓库根，Pages 直接发布）"
cp game.js game.preview.js
cp cloud.v5.js cloud.preview.js
cp config.v3.js config.preview.js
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
io.open('main.preview.html', 'w', encoding='utf-8', newline='').write(h)
# 同源外壳读 version.js 决定加载哪一版（index.html 用 SITE + v.main 拼接）
io.open('version.js', 'w', encoding='utf-8').write(
    'window.__LS_VER={"v":"' + ver + '","main":"/main.preview.html?t=' + ts + '"};\n')
print('  -> main.preview.html + 3 个 preview.js + version.js（批次 ' + ts + '）')
PY

echo "[2/4] 提交推送（GitHub Pages 自动发布）"
git add main.preview.html game.preview.js cloud.preview.js config.preview.js version.js
if git diff --cached --quiet; then echo "  ok 无变化，跳过提交"; else
  git -c user.email=dev@local -c user.name=dev commit -q -m "preview: 更新试玩通道 $TS"
fi
# gh-proxy 偶发 HTTP 520 回传断连（提交常常已上去，重试会显示 up-to-date）
PUSHED=0
for i in 1 2 3; do
  if git push -q origin main; then PUSHED=1; break; fi
  echo "  WARN push 断连，重试 $i/3"
  sleep 3
done
[ "$PUSHED" = "1" ] || { echo "  FAIL push 失败，先用 git ls-remote origin main 核对远端"; exit 1; }
echo "  ok pushed"

echo "[3/4] 线上校验（Pages 构建需 1-2 分钟）"
TMP_CHECK=".release_check.tmp"
ok=0
for i in $(seq 1 24); do
  code=$(curl -sS --retry 2 -o "$TMP_CHECK" -w '%{http_code}' "$SITE/main.preview.html?t=$(date +%s)" || echo 000)
  if [ "$code" = "200" ] && grep -q "game.preview.js?t=$TS" "$TMP_CHECK"; then ok=1; break; fi
  sleep 5
done
[ "$ok" = "1" ] || { echo "  FAIL 试玩入口未发布到本批次（等待 120s 后仍不匹配）"; exit 1; }
vjs=$(curl -fsS --retry 2 "$SITE/version.js?t=$(date +%s)" || echo "")
echo "$vjs" | grep -q "/main.preview.html?t=$TS" || { echo "  FAIL version.js 未指向本批次试玩入口"; exit 1; }
echo "$vjs" | grep -q "\"v\":\"$VER\"" || { echo "  FAIL version.js 版本号异常"; exit 1; }
size=$(curl -sS --retry 2 -o "$TMP_CHECK" -w '%{size_download}' "$SITE/game.preview.js?t=$TS" || echo 0)
[ "$size" -eq "$(wc -c < game.preview.js)" ] || { echo "  FAIL 脚本大小不一致"; exit 1; }
echo "  ok 短地址已切到试玩版，脚本 $size 字节（批次 $TS）"

echo "[4/4] 完成"
echo "  试玩地址：$SITE/  （原来的短地址，无需新地址）"
echo "  正式版号：$VER 未改动；发版执行 release.sh 会自动切回正式版"
