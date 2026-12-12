import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');
const cfg = readFileSync(path.join(root, 'config.v3.js'), 'utf8');
function sliceFn(src, name, next) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, '缺函数 ' + name);
  const j = next ? src.indexOf(next, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 5000);
}

/* ---------- 激励位定义 ---------- */

test('四个激励位齐全：结伴/挂机/复活/签到翻倍，各有每日上限', () => {
  const i = code.indexOf('var REWARD_SLOTS = [');
  const j = code.indexOf('var rewardDaily', i);
  const defs = code.slice(i, j);
  ['wish', 'idle', 'revive', 'signin'].forEach(id =>
    assert.ok(defs.includes("id:'" + id + "'"), '缺激励位 ' + id));
  assert.ok(/limit:3/.test(defs) && /limit:2/.test(defs) && /limit:1/.test(defs), '每日上限梯度缺失');
  const count = (defs.match(/\{ id:'/g) || []).length;
  assert.equal(count, 4, '激励位数量应为 4');
});

test('每日防刷：跨天自动清零，剩余次数按上限夹取', () => {
  const f1 = sliceFn(code, 'rewardAdEnsureDay', 'function rewardAdLeft');
  assert.ok(f1.includes('rewardDaily.day !== k'), '未做跨天判断');
  assert.ok(f1.includes('rewardDaily.used = {}'), '跨天未清空用量');
  const f2 = sliceFn(code, 'rewardAdLeft', 'function rewardReadyCount');
  assert.ok(f2.includes('clampInt(rewardDaily.used[id] || 0, 0, lim)'), '用量未夹取');
  assert.ok(f2.includes('Math.max(0, lim -'), '剩余次数未做下限保护');
});

/* ---------- 发奖 ---------- */

test('rewardGrant 覆盖四分支且先校验剩余次数防刷', () => {
  const f = sliceFn(code, 'rewardGrant', 'function rewardAdConsume');
  assert.ok(f.includes("if (rewardAdLeft(slotId) <= 0) return null;"), '发奖前未校验次数，可被刷');
  assert.ok(f.includes('wishRollOne(false)'), '结伴未复用抽卡逻辑');
  assert.ok(f.includes('addToilet(made, curSkin)'), '挂机加成未加坨');
  assert.ok(f.includes("addItem('potion_revive', 1)"), '复活奖励未发药水');
  assert.ok(f.includes('applyReward({ brilliant:'), '签到翻倍未发资源');
  assert.ok(f.includes("signin.last !== todayKey()"), '签到翻倍未校验今日已签到');
  assert.ok(f.includes("'__NEED_SIGNIN__'"), '缺「需先签到」返回态');
});

test('签到翻倍只发资源类奖励，不重复发皮肤/新手套', () => {
  const f = sliceFn(code, 'rewardGrant', 'function rewardAdConsume');
  const seg = f.slice(f.indexOf("if (slotId === 'signin')"));
  assert.ok(!seg.includes('r.skin') && !seg.includes('starter'), '翻倍不应重复发皮肤/新手套');
  assert.ok(seg.includes('rw.brilliant') && seg.includes('rw.raw') && seg.includes('rw.items'), '翻倍应只发资源字段');
});

test('rewardAdConsume 计数与发奖分离，夹取上限并落盘', () => {
  const f = sliceFn(code, 'rewardAdConsume', 'function grantQuest');
  assert.ok(f.includes('rewardDaily.used[slotId] = clampInt('), '未记录用量');
  assert.ok(f.includes('persist();'), '未落盘');
  assert.ok(f.includes('rewardAdLeft(slotId) <= 0'), '计数前未校验剩余');
});

/* ---------- 平台适配层 ---------- */

test('平台适配：微信小游戏用 createRewardedVideoAd，H5 走演示模式', () => {
  const hasWx = sliceFn(code, 'hasWxRewardAd', 'function wxRewardAdFor');
  assert.ok(hasWx.includes('wx.createRewardedVideoAd'), '未检测微信激励视频');
  const play = sliceFn(code, 'rewardAdPlay', "$('rewardDemoCancel')");
  assert.ok(play.includes('rewardAdFor(slotId)'), '未走统一平台广告工厂');
  assert.ok(play.includes('res.isEnded'), '未校验看完才发奖');
  assert.ok(play.includes('rewardDemoPlay(slot, finish)'), 'H5 未降级到演示模式');
  assert.ok(play.includes("rewardAdLeft(slotId) <= 0"), '播放前未校验次数');
});

test('演示模式倒计时完成后才能领取，防秒点', () => {
  const f = sliceFn(code, 'rewardDemoPlay', 'function rewardAdPlay');
  assert.ok(f.includes('btn.disabled = true'), '初始未禁用领取按钮');
  assert.ok(f.includes('setInterval'), '无倒计时');
  assert.ok(f.includes('btn.disabled = false'), '倒计时结束未启用按钮');
  assert.ok(f.includes('if (btn.disabled) return;'), '点击未校验禁用态，可秒点');
});

test('wx 广告位未配时不走真实广告，避免报错', () => {
  const f = sliceFn(code, 'wxRewardAdFor', 'var rewardDemoTimer');
  assert.ok(f.includes('if (!unitId) return null;'), '广告位为空时未降级');
  assert.ok(f.includes('REWARD_UNITS[slotId]'), '未按激励位取广告位ID');
});

/* ---------- 存档 ---------- */

test('存档序列化含 rad，两处恢复仅认当天用量', () => {
  assert.ok(code.includes('rad: { day: rewardDaily.day, used: rewardDaily.used }'), 'buildSaveObj 未序列化 rad');
  const hits = (code.match(/\.rad\.day === todayKey\(\)/g) || []).length;
  assert.ok(hits >= 2, '两处存档恢复未校验当天，实际 ' + hits);
});

test('reset 会清空激励视频每日用量', () => {
  const f = sliceFn(code, 'doReset', 'function clearTutDone');
  assert.ok(f.includes('rewardDaily = { day: \'\', used: {} };'), '重置未清激励用量');
});

/* ---------- UI / 配置 / 文案 ---------- */

test('任务中心接入看视频页签：TASK_CATS + 红点 + 渲染 + 点击委托', () => {
  assert.ok(code.includes("{ id:'reward', name:'看视频领奖' }"), '未加页签');
  assert.ok(code.includes("if (cat === 'reward') return rewardReadyCount();"), '页签红点未接');
  assert.ok(code.includes("data-reward=\"' + s.id + '\""), '卡片未渲染领取按钮');
  assert.ok(code.includes("closest('[data-reward]')"), '点击委托未接');
  assert.ok(code.includes('rewardAdPlay(rid, function (ok, msg)'), '点击未调播放入口');
});

test('演示播放层 HTML 与配置开关齐全', () => {
  ['rewardOverlay', 'rewardDemoName', 'rewardDemoTip', 'rewardDemoClaim', 'rewardDemoCancel'].forEach(id =>
    assert.ok(html.includes('id="' + id + '"'), '缺 DOM ' + id));
  assert.ok(html.includes('.reward-card') && html.includes('.reward-demo-stage'), '缺样式');
  assert.ok(/#rewardOverlay \{ z-index: 260; \}/.test(html), '演示层未盖过任务面板，领取按钮会被挡住');
  assert.ok(cfg.includes('REWARD_ENABLED: true'), '配置缺总开关');
  assert.ok(cfg.includes('REWARD_UNITS:'), '配置缺广告位映射');
  assert.ok(html.includes('无强制广告'), '旧的「无广告」文案未更新');
});
