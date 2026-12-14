import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync, existsSync } from 'node:fs';

const root = process.cwd();
const sh = readFileSync(path.join(root, 'scripts/build-taptap-h5.sh'), 'utf8');
const ignore = readFileSync(path.join(root, '.gitignore'), 'utf8');
const ver = JSON.parse(readFileSync(path.join(root, 'version.json'), 'utf8')).v;

test('包体脚本按 version.json 取版本，缺版本化主页面时明确报错', () => {
  assert.ok(sh.includes("require('./version.json').v"), '版本未取自 version.json');
  assert.ok(sh.includes("'main.%s.html' % ver"), '未定位版本化主页面');
  assert.ok(sh.includes('请先 ./release.sh'), '缺发版前置提示');
});

test('入口采用单页直出 main 页面，不套 iframe 凭据桥页', () => {
  assert.ok(sh.includes("io.open(os.path.join(root, 'index.html')"), '未生成入口 index.html');
  assert.ok(sh.includes("encoding='utf-8-sig'"), '未处理 BOM');
  assert.ok(!sh.includes("shutil.copyfile('index.html'"), '误把桥页 index.html 复制进包体');
  assert.ok(sh.includes('iframe'), '注释未说明 iframe 风险，后续易被改回');
});

test('只收集相对路径资源，排除绝对/远程/内联引用', () => {
  assert.ok(sh.includes("re.findall(r'(?:src|href)=\"([^\"]+)\"'"), '未解析资源引用');
  assert.ok(sh.includes("('http://', 'https://', 'javascript:', 'data:', '#', '/')"), '未排除非本地引用');
  assert.ok(sh.includes("'入口引用资源缺失: ' + p"), '引用资源未做存在性校验');
});

test('美术整目录带入、版本指针一并带上（JS 动态拼路径）', () => {
  assert.ok(sh.includes("os.walk('assets/art')"), '未整目录收集美术');
  assert.ok(sh.includes("('version.js', 'version.json')"), '未带版本指针');
});

test('zip 结构自校验：顶层仅 game/、入口存在、无非法路径、<=300MB', () => {
  assert.ok(sh.includes("'game/' + p"), '未用单一顶层目录打包');
  assert.ok(sh.includes("tops == {'game'}"), '未校验顶层仅一个文件夹');
  assert.ok(sh.includes("'game/index.html' in names"), '未校验入口');
  assert.ok(sh.includes("'..' not in n"), '未防路径穿越');
  assert.ok(sh.includes('300 * 1024 * 1024'), '未校验 300MB 上限');
});

test('构建产物被 gitignore 忽略，不会污染发版提交', () => {
  assert.ok(ignore.includes('taptap-build/'), '临时目录未忽略');
  assert.ok(ignore.includes('taptap-h5-*.zip'), 'zip 产物未忽略');
});

test('上传提示含竖屏选择（TapTap 包体硬要求）', () => {
  assert.ok(sh.includes('竖屏'), '缺竖屏提示');
});

test('包体内禁用凭据桥接 iframe，避免容器内跨域取外部站点/凭据出域', () => {
  assert.ok(sh.includes("re.match(r'^cloud\\..*\\.js$'"), '未定位到包体内的 cloud js');
  assert.ok(sh.includes("marker = 'installBridge();'"), '未定位 installBridge 调用点');
  assert.ok(sh.includes('tapbuild: credential bridge disabled'), '未把桥接调用替换为注释');
  assert.ok(sh.includes('assert marker in src'), '调用点变化时应构建失败，而不是静默跳过');
});

test('构建脚本可执行且当前版本产物已生成', () => {
  assert.ok(existsSync(path.join(root, 'scripts/build-taptap-h5.sh')), '脚本缺失');
  assert.ok(existsSync(path.join(root, 'main.' + ver + '.html')), '当前版本主页面缺失');
});
