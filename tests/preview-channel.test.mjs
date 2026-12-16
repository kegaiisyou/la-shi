/* 试玩通道契约：改动先上 preview，不触碰正式发版链路 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const page = read('preview.html');
const sh = read('scripts/deploy-preview.sh');
const ignore = read('.gitignore');

test('preview.html 固定指向 /main.preview.html，且不读 version.js', () => {
  assert.ok(page.includes("'/main.preview.html?t='"), '缺固定试玩入口');
  assert.ok(!/vs\.src.*version\.js/.test(page), '不应加载正式版本清单');
  assert.ok(!/window\.__LS_VER/.test(page), '不应依赖 __LS_VER');
  assert.ok(page.includes('Date.now()'), '入口需带时间戳绕开缓存');
});

test('preview.html 沿用同源凭据桥接（与正式版存档互通）', () => {
  assert.ok(page.includes('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com'), '缺 CLOUD 常量');
  assert.ok(page.includes('bridge=1') && page.includes('__lsBridge'), '缺隐藏桥页模式');
  assert.ok(page.includes('ls_cred') && page.includes('ls_cred_cleared'), '缺凭据键');
  assert.ok(page.includes('postMessage'), '缺 postMessage 同步');
});

test('deploy-preview.sh 不正式发版：不改版本清单 / LS_VER / 数据库 / 包体', () => {
  assert.ok(!/io\.open\('version\.json'/.test(sh), '不应写 version.json');
  assert.ok(!/version\.js',\s*'w'/.test(sh), '不应写 version.js');
  assert.ok(!/sed -i.*LS_VER/.test(sh), '不应改 LS_VER');
  assert.ok(!/sync-version-meta/.test(sh), '不应同步数据库版本');
  assert.ok(!/build-taptap-h5/.test(sh), '不应构建 TapTap 包');
  assert.ok(!/git commit/.test(sh), '不应写 release commit');
  assert.ok(sh.includes('readFileSync(\'version.json\''), '只读当前正式版号用于文案');
});

test('deploy-preview.sh 部署 4 个固定试玩文件并做线上校验', () => {
  ['main.preview.html', 'game.preview.js', 'cloud.preview.js', 'config.preview.js'].forEach(f =>
    assert.ok(sh.includes(f), '缺 ' + f));
  assert.ok(sh.includes('game.preview.js?t='), '脚本引用需带批次时间戳');
  assert.ok(sh.includes('HTTP 200') || sh.includes('%{http_code}'), '缺线上校验');
  assert.ok(sh.includes('preview.html'), '缺试玩地址提示');
});

test('试玩构建产物不入库，README 有入口说明', () => {
  assert.ok(ignore.includes('preview-build/'), '.gitignore 未忽略试玩构建产物');
  const readme = read('README.md');
  assert.ok(readme.includes('https://kegaiisyou.github.io/la-shi/preview.html'), 'README 缺试玩地址');
  assert.ok(readme.includes('deploy-preview.sh'), 'README 缺部署方式');
});
