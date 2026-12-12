import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const cfg = readFileSync(path.join(root, 'config.v3.js'), 'utf8');

function sliceFn(src, name, next) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, '缺函数 ' + name);
  const j = next ? src.indexOf(next, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 5000);
}

/* ---------- TapTap 平台探测 ---------- */

test('探测 TapTap H5 容器的 tap.createRewardedVideoAd', () => {
  const f = sliceFn(code, 'hasTapRewardAd', 'function hasRealRewardAd');
  assert.ok(f.includes("typeof tap !== 'undefined'"), '未做 tap 存在性保护');
  assert.ok(f.includes('tap.createRewardedVideoAd'), '未检测 TapTap 激励视频能力');
});

test('hasRealRewardAd：TapTap 免广告位 ID、微信需配置 ID、都没有则演示', () => {
  const f = sliceFn(code, 'hasRealRewardAd', 'function wxRewardAdFor');
  assert.ok(f.includes('if (hasTapRewardAd()) return true;'), 'TapTap 未免 ID 判定');
  assert.ok(f.includes('if (!hasWxRewardAd()) return false;'), '未排除普通 H5');
  assert.ok(f.includes('REWARD_UNITS.wish || REWARD_UNITS.idle'), '微信未校验广告位配置');
});

test('TapTap 广告位仍保留在配置中，但 B 路径无需填写', () => {
  assert.ok(cfg.includes("REWARD_UNITS: { wish: '', idle: '', revive: '', signin: '' }"),
    '配置结构被改动，A 路径验收清单会失效');
});

/* ---------- 单例与统一工厂 ---------- */

test('tapRewardAdFor 全局单例、无需 adUnitId、竖屏、异常兜底', () => {
  const f = sliceFn(code, 'tapRewardAdFor', 'function rewardAdFor');
  assert.ok(f.includes('if (!hasTapRewardAd()) return null;'), '未做能力探测');
  assert.ok(f.includes('if (tapRewardAd) return tapRewardAd;'), '不是单例缓存');
  assert.ok(f.includes("tap.createRewardedVideoAd({ orientation: 'portrait' })"), '创建参数不符（竖屏/无 adUnitId）');
  assert.ok(f.includes('catch (e) { return null; }'), '创建异常未兜底');
  assert.ok(!f.includes('adUnitId'), 'H5 不应传 adUnitId');
});

test('rewardAdFor 平台优先级：TapTap 容器优先于微信，否则按广告位走微信', () => {
  const f = sliceFn(code, 'rewardAdFor', 'var rewardDemoTimer');
  assert.ok(f.includes('return tapRewardAdFor() || wxRewardAdFor(slotId);'), 'TapTap 未优先或未回退微信');
});

test('wxRewardAdFor 保持按激励位取广告位且空值降级', () => {
  const f = sliceFn(code, 'wxRewardAdFor', 'function tapRewardAdFor');
  assert.ok(f.includes('REWARD_UNITS[slotId]'), '未按激励位取广告位 ID');
  assert.ok(f.includes('if (!unitId) return null;'), '广告位为空时未降级');
});

/* ---------- 播放：发奖判据 / 防重复 / 错误码 / 失败兜底 ---------- */

test('rewardAdPlay 走统一工厂，只有 isEnded 才发奖，无平台时降级演示', () => {
  const f = sliceFn(code, 'rewardAdPlay', "$('rewardDemoCancel')");
  assert.ok(f.includes('var ad = rewardAdFor(slotId);'), '未接统一工厂');
  assert.ok(f.includes('finish(!!(res && res.isEnded))'), '未校验完整观看');
  assert.ok(f.includes('rewardDemoPlay(slot, finish)'), '无平台时未降级演示');
  assert.ok(f.includes("rewardAdLeft(slotId) <= 0"), '播放前未校验次数');
});

test('close/fail 用 settled 防重复结算，并注销 onClose 避免跨次累积', () => {
  const f = sliceFn(code, 'rewardAdPlay', "$('rewardDemoCancel')");
  assert.ok(f.includes('var closeHandler = null, settled = false;'), '缺结算状态位');
  assert.ok((f.match(/if \(settled\) return;/g) || []).length >= 2, 'close 与 fail 未都防重复');
  assert.ok(f.includes('ad.offClose(closeHandler)'), '未注销 onClose');
});

test('onError 归一化端侧错误码（iOS 字符串 / Android·PC 数字 + errno=-1）', () => {
  const f = sliceFn(code, 'rewardAdPlay', "$('rewardDemoCancel')");
  assert.ok(f.includes('ad.onError'), '未监听广告错误');
  assert.ok(f.includes("err.errCode != null ? err.errCode : err.errno"), '未兼容 errno 回退');
  assert.ok(f.includes('Number('), '未做字符串/数字归一');
  assert.ok(f.includes('rewardAdLastErr = n'), '未记录错误码，真机无法排查');
});

test('show/load 链最终失败给明确提示，不静默吞掉、不误发奖', () => {
  const f = sliceFn(code, 'rewardAdPlay', "$('rewardDemoCancel')");
  assert.ok(f.includes("onDone(false, '广告暂时不可用，请稍后再试')"), '失败文案缺失或不明确');
  assert.ok(f.includes("lp.then(function () { return ad.show(); })['catch'](fail)"), 'load 重试后失败未收敛');
  assert.ok(!/load\(\)[\s\S]{0,200}finish\(false\)/.test(f), '失败路径不应再走 finish(false) 的「未看完」文案');
});

/* ---------- UI 文案 ---------- */

test('任务中心按真实广告能力切换文案，TapTap 环境不再误显示「演示模式」', () => {
  const i = code.indexOf("if (taskCat === 'reward')");
  const j = code.indexOf("} else if (taskCat === 'ach')", i);
  const seg = code.slice(i, j);
  assert.ok(seg.includes('var isReal = hasRealRewardAd();'), '未用统一能力探测');
  assert.ok(seg.includes("isReal ? '完整观看视频后发放奖励'"), '真实广告文案缺失');
  assert.ok(seg.includes("isReal ? '当前将播放真实激励视频。'"), '面板说明未平台无关化');
  assert.ok(!seg.includes('当前为微信小游戏'), '仍残留微信专属文案');
});
