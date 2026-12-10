import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');

test('启动同步阶段禁止结算离线，避免 lastAutoAt 被刷成当前时间吃掉收益', () => {
  assert.match(code, /var bootSyncing = true;/);
  assert.match(code, /if \(bootSyncing\) return \{ made: 0,[^}]*deferred: true \};/);
  /* 老逻辑「没登录就 lastAutoAt = now」必须只出现在启动闸门之后 */
  const settle = code.slice(code.indexOf('function settleAuto()'), code.indexOf('function autoMsg('));
  assert.ok(settle.indexOf('var bootSyncing') === -1);
  assert.match(settle, /if \(bootSyncing\) return/);
});

test('离线结算延到云存档拉取完成后执行，且闸门只开一次', () => {
  assert.match(code, /function settleOfflineAfterBoot\(\)/);
  assert.match(code, /bootSyncing = false;\s*\/\* 云同步结束/);
  assert.match(code, /bootGateDone = true;\s*bootSyncing = false;/);
  assert.match(code, /try \{ settleOfflineAfterBoot\(\); \} catch \(e\) \{\}/);
});

test('启动闸门由云存档 doCloudPull 决定，排行榜 best 只是旁支', () => {
  const boot = code.slice(code.indexOf('function bootCloud()'), code.indexOf("window.addEventListener('ls-cred-changed'"));
  assert.match(boot, /var saveP = doCloudPull\(m\.user, false\);/);
  assert.match(boot, /Promise\.resolve\(saveP\)\.then\(bootGateResolve, bootGateResolve\)/);
  assert.match(boot, /pullCloudBest\(m\);[^\n]*旁支/);
  /* pullCloudBest 里不能再直接开闸 */
  const pullBest = code.slice(code.indexOf('function pullCloudBest('), code.indexOf('var bootGateDone'));
  assert.doesNotMatch(pullBest, /bootGateResolve\(\)/);
});

test('有记住凭据时仍由 tryAutoLogin 的新身份拉档开闸，不重复拉取', () => {
  const boot = code.slice(code.indexOf('function bootCloud()'), code.indexOf("window.addEventListener('ls-cred-changed'"));
  assert.match(boot, /if \(cred\) \{ tryAutoLogin\(cred\); return; \}/);
  assert.match(code, /var saveP = doCloudPull\(res\.me\.user, true\);/);
});

test('登录态未就绪时的占位离线结果不弹卡', () => {
  assert.match(code, /var offlineRes = \{ made: 0, deferred: true \};/);
  assert.match(code, /function maybeShowOfflineCard\(res\) \{\s*if \(!res \|\| !autoOn\) return;/);
});
