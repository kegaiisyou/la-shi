#!/usr/bin/env bash
# 生成 TapTap H5 小游戏包体 zip
# 平台规则：zip 解压后仅一个文件夹且含入口 index.html；包体 <=300MB；上传时选竖屏
# 用法：./scripts/build-taptap-h5.sh   （版本取自 version.json，需先 ./release.sh 发版）
set -e
cd "$(dirname "$0")/.."

VER=$(node -e "console.log(require('./version.json').v)")
ZIP="taptap-h5-${VER}.zip"

python3 - "$VER" "$ZIP" <<'PY'
import io, os, re, shutil, sys, zipfile
ver, zipname = sys.argv[1], sys.argv[2]
out = 'taptap-build'
main = 'main.%s.html' % ver
assert os.path.isfile(main), '缺 %s，请先 ./release.sh %s 发版' % (main, ver)

root = os.path.join(out, 'game')
if os.path.isdir(out): shutil.rmtree(out)
os.makedirs(root)

# main.<VER>.html 本身就是完整游戏页且全用相对路径引用，直接作为入口；
# 不走 index.html 凭据桥接 iframe（iframe 是独立 window，拿不到容器注入的 tap）
h = io.open(main, encoding='utf-8-sig', newline='').read()
io.open(os.path.join(root, 'index.html'), 'w', encoding='utf-8', newline='').write(h)

static = []
for r in set(re.findall(r'(?:src|href)="([^"]+)"', h)):
    if r.startswith(('http://', 'https://', 'javascript:', 'data:', '#', '/')): continue
    p = r.split('?')[0].split('#')[0]
    if not p: continue
    assert os.path.isfile(p), '入口引用资源缺失: ' + p
    static.append(p)
for p in ('version.js', 'version.json'):
    if os.path.isfile(p) and p not in static: static.append(p)

# 美术由 game.js 动态拼路径引用，整目录带入
art = []
for d, _, ns in os.walk('assets/art'):
    art += [os.path.join(d, n).replace('\\', '/') for n in ns]
assert art, 'assets/art 为空'

allrel = ['index.html'] + sorted(set(static + art))
for p in allrel:
    dst = os.path.join(root, p.replace('/', os.sep))
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if p == 'index.html': continue
    # TapTap 包是单页直出、游戏即顶层，不需要短地址/CloudBase 的凭据桥接 iframe。
    # 保留它会在 TapTap 容器内跨域加载 kegaiisyou.github.io 并把凭据 postMessage 出去，
    # 既有隐私合规风险，也可能被审核判为"偷偷访问外部站点"。只改包体副本，线上源码不动。
    if re.match(r'^cloud\..*\.js$', os.path.basename(p)):
        src = io.open(p, encoding='utf-8', newline='').read()
        marker = 'installBridge();'
        assert marker in src, 'cloud js 未找到 installBridge(); 调用，构建中止（检查源码是否改版）'
        src = src.replace(marker, '/* tapbuild: credential bridge disabled */', 1)
        io.open(dst, 'w', encoding='utf-8', newline='').write(src)
    else:
        shutil.copyfile(p, dst)

with zipfile.ZipFile(zipname, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for p in allrel:
        z.write(os.path.join(root, p.replace('/', os.sep)), 'game/' + p)

with zipfile.ZipFile(zipname) as z:
    names = z.namelist()
    tops = set(n.split('/')[0] for n in names)
    assert tops == {'game'}, 'zip 顶层应仅一个文件夹，实际: %s' % tops
    assert 'game/index.html' in names, '缺入口 game/index.html'
    assert all(not n.startswith('/') and '..' not in n for n in names), '含非法路径'
size = os.path.getsize(zipname)
assert size <= 300 * 1024 * 1024, '超过 300MB 上限'
print('  -> %s | %d 个文件 | %.1f MB | 顶层仅 game/ | 入口 game/index.html' % (zipname, len(allrel), size / 1048576.0))
PY

echo "完成 -> $ZIP"
echo "上传：开发者中心 → 游戏包管理 → H5包体管理 → 上传包体（屏幕适配方式选竖屏）→ 自测"
