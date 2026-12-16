/* 试玩通道契约：短地址即试玩入口，托管在 GitHub Pages，不触碰正式发版链路 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const index = read('index.html');
const sh = read('scripts/deploy-preview.sh');
const rel = read('release.sh');
const SITE = 'https://kegaiisyou.github.io/la-shi';

test('短地址外壳同源直出，不再依赖 CloudBase', () => {
  assert.ok(!fs.existsSync(path.join(ROOT, 'preview.html')), '不应再维护 preview.html 新地址');
  assert.doesNotMatch(index, /tcloudbaseapp\.com/, '外壳不应再引用 CloudBase 域名');
  assert.match(index, /SITE = 'https:\/\/kegaiisyou\.github\.io\/la-shi'/);
  assert.match(index, /var ORIGIN = location\.origin/);
  assert.match(index, /vs\.src = SITE \+ '\/version\.js\?t=' \+ Date\.now\(\)/);
  assert.match(index, /boot\(SITE \+ v\.main\)/, '入口应由同源版本清单决定');
  assert.match(index, /postMessage\(outgoing\(s\.value, s\.cleared\), ORIGIN\)/, '凭据需同源同步');
  assert.match(index, /if \(e\.origin !== ORIGIN/, '消息来源需校验同源');
  assert.match(index, /bridge=1/, '隐藏桥页模式需保留');
});

test('游戏本体不再引用 CloudBase 域名做版本检查', () => {
  const game = read('game.js');
  assert.doesNotMatch(game, /tcloudbaseapp\.com/);
  assert.match(game, /var CLOUD_HOST = 'https:\/\/kegaiisyou\.github\.io\/la-shi'/);
});

test('deploy-preview.sh 把 version.js 临时指向试玩入口', () => {
  assert.match(sh, /io\.open\('version\.js', 'w'/);
  assert.match(sh, /"\/main\.preview\.html\?t=/);
  assert.match(sh, /git add main\.preview\.html game\.preview\.js cloud\.preview\.js config\.preview\.js version\.js/);
  assert.match(sh, /\/main\.preview\.html\?t=\$TS/, '缺线上入口批次校验');
  assert.doesNotMatch(sh, /tcb hosting deploy|@cloudbase\/cli|preview-build/, '不应再用 CloudBase/tcb/预览构建目录');
});

test('正式发版会自动把 version.js 切回正式版（无需人工回切）', () => {
  assert.match(rel, /io\.open\('version\.js', 'w'/);
  assert.match(rel, /main\.%s\.html/, '正式版入口应指向 main.<VER>.html');
  assert.match(rel, /git push -q origin main/, 'Pages 发布靠 push');
  assert.doesNotMatch(rel, /tcb hosting deploy|@cloudbase\/cli/, '发版不应再依赖 CloudBase');
});

test('deploy-preview.sh 不正式发版：不改版本号 / LS_VER / 数据库 / 包体', () => {
  assert.doesNotMatch(sh, /io\.open\('version\.json'/);
  assert.doesNotMatch(sh, /sed -i.*LS_VER/);
  assert.doesNotMatch(sh, /sync-version-meta/);
  assert.doesNotMatch(sh, /build-taptap-h5/);
  assert.match(sh, /readFileSync\('version\.json'/, '只读当前正式版号用于文案');
});

test('部署脚本做线上校验并等待 Pages 构建', () => {
  ['main.preview.html', 'game.preview.js', 'cloud.preview.js', 'config.preview.js'].forEach(f =>
    assert.ok(sh.includes(f), '缺 ' + f));
  assert.match(sh, /game\.preview\.js\?t=/, '脚本引用需带批次时间戳');
  assert.match(sh, /seq 1 24/, '缺 Pages 构建等待循环');
  assert.match(sh, /SITE="https:\/\/kegaiisyou\.github\.io\/la-shi"/);
});

test('README / 交接文档说明指向短地址与 Pages 托管', () => {
  const readme = read('README.md');
  assert.ok(readme.includes('deploy-preview.sh'), 'README 缺部署方式');
  assert.ok(!readme.includes(SITE + '/preview.html'), 'README 不应再推荐新地址');
  assert.ok(readme.includes('GitHub Pages'), 'README 应说明新托管');
  const handoff = read('docs/AI-交接文档.md');
  assert.ok(handoff.includes('deploy-preview.sh') && handoff.includes(SITE), '交接文档缺试玩约定');
});
