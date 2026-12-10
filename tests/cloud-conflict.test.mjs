import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

test('存档冲突与抢档确认不再使用原生 window.confirm', () => {
  /* 制作全部的二次确认是低频本地操作，保留原生即可；存档相关一律游戏内弹窗 */
  const nativeConfirms = code.match(/window\.confirm\(/g) || [];
  assert.equal(nativeConfirms.length, 1, '只允许制作确认这一处原生 confirm');
  const conflict = code.slice(code.indexOf('function onSaveConflict('), code.indexOf('function cloudSaveNow('));
  assert.match(conflict, /askConfirm\('存档冲突'/);
  const pull = code.slice(code.indexOf('function doCloudPull('), code.indexOf('function cloudSwitchTo('));
  assert.match(pull, /askConfirm\('账号在别处游玩'/);
});

test('通用确认框有完整DOM与Promise式关闭逻辑', () => {
  for (const id of ['confirmOverlay', 'confirmTitle', 'confirmMsg', 'confirmYes', 'confirmNo']) {
    assert.ok(html.includes(`id="${id}"`), `缺少确认框元素 ${id}`);
  }
  assert.match(html, /\.confirm-btns button \{[^}]*min-height: 44px/);
  assert.match(code, /function askConfirm\(title, msg, yesText, noText\)/);
  assert.match(code, /function closeConfirm\(answer\)/);
  assert.match(code, /\$\('confirmYes'\)\.onclick = function \(\) \{ closeConfirm\(true\); \}/);
  assert.match(code, /\$\('confirmNo'\)\.onclick = function \(\) \{ closeConfirm\(false\); \}/);
  assert.match(code, /confirmOverlay'\)\.addEventListener\('click', function \(e\) \{ if \(e\.target === this\) closeConfirm\(false\); \}\)/);
});

test('抢档弹窗前先开闸，避免加载页挡住确认按钮', () => {
  const pull = code.slice(code.indexOf('function doCloudPull('), code.indexOf('function cloudSwitchTo('));
  const seg = pull.slice(pull.indexOf('账号在别处游玩') - 200, pull.indexOf('账号在别处游玩') + 400);
  assert.match(seg, /bootGateResolve\(\);/);
  assert.match(seg, /return askConfirm\('账号在别处游玩'/);
});

test('退出待同步队列：失败暂存、成功清除、有账号归属才写', () => {
  assert.match(code, /var PENDING_PUSH_KEY = 'ls_pending_push';/);
  assert.match(code, /function pendingPushGet\(\)/);
  assert.match(code, /function pendingPushSet\(u, save\)/);
  assert.match(code, /function pendingPushClear\(\)/);
  assert.match(code, /if \(!pushed && raw && who\.user\) pendingPushSet\(who\.user, raw\);/);
  assert.match(code, /if \(ok\) pendingPushClear\(\);/);
});

test('登录拉档前先补推待同步进度，且重置守卫优先', () => {
  const pull = code.slice(code.indexOf('function doCloudPull('), code.indexOf('function cloudSwitchTo('));
  const guardIdx = pull.indexOf('RESET_CLOUD_GUARD_KEY');
  const flushIdx = pull.indexOf('flushPendingPush(u)');
  assert.ok(guardIdx >= 0 && flushIdx > guardIdx, '补推必须在重置守卫之后');
  assert.match(pull, /Promise\.resolve\(flushPendingPush\(u\)\)\.then\(function \(\) \{\s*return CloudAuth\.savePull\(\);/);
  const flush = code.slice(code.indexOf('function flushPendingPush('), code.indexOf('/* 版本迁移'));
  assert.match(flush, /p\.u !== u/);            /* 只补推给同一账号 */
  assert.match(flush, /force: true/);           /* force 覆盖，避免空档判冲突 */
  assert.match(flush, /if \(r && r\.ok\)[\s\S]*pendingPushClear\(\)/);
});
