import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');

function sliceFn(src, name, next) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, '缺函数 ' + name);
  const j = next ? src.indexOf(next, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 5000);
}

const play = () => sliceFn(code, 'rewardAdPlay', "$('rewardDemoCancel')");

/* ---------- 预热：把「等素材」从点击后挪到进游戏后 ---------- */

test('启动区调用 rewardAdWarmup，进游戏即触发实例创建', () => {
  const tail = code.slice(code.indexOf('/* 激励视频预热'));
  assert.ok(tail.length > 0, '启动区缺预热注释');
  assert.ok(/rewardAdWarmup\(\);[\s\S]{0,80}hideBoot\(\);/.test(tail), '预热未在 hideBoot 前调用');
});

test('rewardAdWarmup 只在 TapTap 容器生效，且复用单例不重复 create', () => {
  const f = sliceFn(code, 'rewardAdWarmup', 'var rewardDemoTimer');
  assert.ok(f.includes('if (hasTapRewardAd()) tapRewardAdFor();'), '未按容器能力守卫');
  assert.ok(!f.includes('createRewardedVideoAd'), '预热不应绕过单例工厂重复创建');
  assert.ok(!f.includes('.load()'), '创建即自动拉取，不应主动 load 触发 2004/2005 频控');
});

test('tapRewardAdFor 绑 onLoad 常驻监听并置 tapAdReady', () => {
  const f = sliceFn(code, 'tapRewardAdFor', 'function rewardAdFor');
  assert.ok(f.includes('tapRewardAd.onLoad'), '未监听素材就绪事件');
  assert.ok(f.includes('tapAdReady = true'), 'onLoad 未标记就绪');
  assert.equal((f.match(/tapRewardAd\.onLoad\(/g) || []).length, 1, 'onLoad 应只在单例创建时绑一次');
});

/* ---------- 防连点 / 防重复注册 ---------- */

test('rewardAdBusy 锁阻止连点，避免触发平台频控 2004/2005', () => {
  const f = play();
  assert.ok(f.includes("if (rewardAdBusy) { onDone(false, '广告正在加载，稍等一下'); return; }"), '缺播放中锁');
  assert.ok(f.includes('rewardAdBusy = true;'), '进入播放未上锁');
  assert.ok(f.includes('var release = function () { rewardAdBusy = false; };'), '缺统一释放函数');
  assert.ok((f.match(/release\(\);/g) || []).length >= 2, 'close 与 fail 都要释放锁');
});

test('onError 用具名 handler 且 offError 解绑，单例不再累积监听', () => {
  const f = play();
  assert.ok(f.includes('var errorHandler = null;'), '缺具名错误 handler');
  assert.ok(f.includes('ad.onError(errorHandler)'), '未用具名注册');
  assert.ok((f.match(/ad\.offError && errorHandler/g) || []).length >= 2, 'close 与 fail 都要解绑');
  assert.ok(f.includes('tapAdReady = false'), '错误后未清除就绪态');
  assert.ok(f.includes('if (!settled) fail()'), '加载错误未收敛为明确提示');
});

/* ---------- 点击链路：就绪直播 / 未就绪给反馈 ---------- */

test('素材就绪直接 show；未就绪给「广告加载中」并 load 后再 show', () => {
  const f = play();
  assert.ok(f.includes('if (tapAdReady || !hasTapRewardAd())'), '未按就绪态分流');
  assert.ok(f.includes('showNow();                                  /* 预热已完成'), '就绪分支未直播');
  assert.ok(f.includes("toast('广告加载中，稍等一下…')"), '未就绪缺明确反馈');
  assert.ok(f.includes("lp.then(function () { return showNow(); })['catch'](fail)"), 'load 成功未接回放');
});

test('show 失败仍保留 load → show → fail 兜底，且不误发奖', () => {
  const f = play();
  assert.ok(f.includes("lp.then(function () { return ad.show(); })['catch'](fail)"), '重试链被改动');
  assert.ok(f.includes("onDone(false, '广告暂时不可用，请稍后再试')"), '失败文案缺失');
  assert.ok(f.includes('finish(!!(res && res.isEnded))'), '发奖判据被改动');
  assert.ok(f.includes('rewardDemoPlay(slot, finish)'), '演示降级被删');
});
