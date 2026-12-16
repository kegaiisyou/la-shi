/* 试玩通道契约：短地址即试玩入口，不触碰正式发版链路 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const index = read('index.html');
const sh = read('scripts/deploy-preview.sh');
const rel = read('release.sh');
const ignore = read('.gitignore');
const SHORT = 'https://kegaiisyou.github.io/la-shi/';

test('不再配置新地址：preview.html 已移除，短地址外壳原样保留', () => {
  assert.ok(!fs.existsSync(path.join(ROOT, 'preview.html')), '不应再维护 preview.html 新地址');
  assert.ok(index.includes('/version.js?t='), '短地址外壳应继续读云端版本清单');
  assert.ok(index.includes('__LS_VER'), '短地址外壳应沿用 __LS_VER 入口路由');
  assert.ok(index.includes('bridge=1') && index.includes('__lsBridge'), '凭据桥接需保留');
  assert.ok(index.includes('ls_cred') && index.includes('postMessage'), '凭据同步需保留');
});

test('deploy-preview.sh 把云端 version.js 临时指向试玩入口', () => {
  assert.ok(sh.includes('preview-build/version.js'), '缺试玩版版本清单生成');
  assert.ok(sh.includes('"/main.preview.html?t='), '版本清单未指向试玩入口');
  assert.ok(sh.includes('for f in main.preview.html game.preview.js cloud.preview.js config.preview.js version.js'),
    '部署清单缺 version.js');
  assert.ok(sh.includes('/main.preview.html?t=$TS'), '缺线上入口批次校验');
});

test('正式发版会自动把 version.js 切回正式版（无需人工回切）', () => {
  assert.ok(rel.includes('version.js'), 'release.sh 未部署 version.js');
  assert.ok(/io\.open\('version\.js',\s*'w'/.test(rel), 'release.sh 未重新生成正式版 version.js');
  assert.ok(rel.includes('version.json') && rel.includes('main.%s.html'), '正式版入口应指向 main.<VER>.html');
});

test('deploy-preview.sh 不正式发版：不改本地版本清单 / LS_VER / 数据库 / 包体', () => {
  assert.ok(!/io\.open\('version\.json'/.test(sh), '不应写 version.json');
  assert.ok(!/sed -i.*LS_VER/.test(sh), '不应改 LS_VER');
  assert.ok(!/sync-version-meta/.test(sh), '不应同步数据库版本');
  assert.ok(!/build-taptap-h5/.test(sh), '不应构建 TapTap 包');
  assert.ok(!/git commit/.test(sh), '不应写 release commit');
  assert.ok(sh.includes("readFileSync('version.json'"), '只读当前正式版号用于文案');
});

test('deploy-preview.sh 部署固定试玩文件并做线上校验', () => {
  ['main.preview.html', 'game.preview.js', 'cloud.preview.js', 'config.preview.js'].forEach(f =>
    assert.ok(sh.includes(f), '缺 ' + f));
  assert.ok(sh.includes('game.preview.js?t='), '脚本引用需带批次时间戳');
  assert.ok(sh.includes('%{http_code}'), '缺线上校验');
  assert.ok(sh.includes(SHORT), '缺短地址提示');
});

test('试玩构建产物不入库，README 与交接文档指向短地址', () => {
  assert.ok(ignore.includes('preview-build/'), '.gitignore 未忽略试玩构建产物');
  const readme = read('README.md');
  assert.ok(readme.includes('deploy-preview.sh'), 'README 缺部署方式');
  assert.ok(!readme.includes(SHORT + 'preview.html'), 'README 不应再推荐新地址');
  const handoff = read('docs/AI-交接文档.md');
  assert.ok(handoff.includes('deploy-preview.sh') && handoff.includes(SHORT), '交接文档缺试玩约定');
  assert.ok(!handoff.includes(SHORT + 'preview.html'), '交接文档不应再推荐新地址');
});
