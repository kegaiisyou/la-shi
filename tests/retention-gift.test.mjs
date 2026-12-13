import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

function sliceFn(src, name, next) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, '缺函数 ' + name);
  const j = next ? src.indexOf(next, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 9000);
}
function sliceBlock(src, startText, endText) {
  const i = src.indexOf(startText);
  assert.ok(i >= 0, '缺代码块 ' + startText);
  const j = src.indexOf(endText, i);
  assert.ok(j > i, '缺结束标记 ' + endText);
  return src.slice(i, j);
}

/* 回归礼包：档位 + 资格（vm 真跑） */
function loadReturn() {
  const src = [
    sliceBlock(code, 'var RETURN_TIERS = [', '/* 每日限时补给'),
    'globalThis.__rt = { RETURN_TIERS, returnGift, returnTierFor, returnTierById, returnGiftOnBoot, returnReady };'
  ].join('\n');
  const ctx = {
    RES_MAX: 1e15,
    clampInt: (v, lo, hi) => Math.min(hi, Math.max(lo, Math.floor(Number(v) || 0))),
    numOf: v => (typeof v === 'number' && isFinite(v)) ? v : 0,
    todayKey: () => ctx.__today,
    __today: '2026-12-13'
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx;
}

test('回归礼包按真实离开天数分档，只取最高一档', () => {
  const c = loadReturn();
  assert.equal(c.__rt.returnTierFor(0), null);
  assert.equal(c.__rt.returnTierFor(86400000), null, '离开 1 天不触发');
  assert.equal(c.__rt.returnTierFor(2 * 86400000).id, 'r2');
  assert.equal(c.__rt.returnTierFor(7 * 86400000).id, 'r7');
  assert.equal(c.__rt.returnTierFor(30 * 86400000).id, 'r14');
});

test('回归资格只升不降，领取当天不重复、隔天可再攒', () => {
  const c = loadReturn();
  c.__rt.returnGiftOnBoot(3 * 86400000);
  assert.equal(c.__rt.returnGift.pending, 'r2');
  c.__rt.returnGiftOnBoot(86400000);            /* 短暂离线不得把资格冲掉 */
  assert.equal(c.__rt.returnGift.pending, 'r2');
  c.__rt.returnGiftOnBoot(9 * 86400000);
  assert.equal(c.__rt.returnGift.pending, 'r7', '更高档覆盖低档');
  assert.equal(c.__rt.returnReady(), true);
  c.__rt.returnGift.last = c.__today;
  c.__rt.returnGift.pending = '';
  assert.equal(c.__rt.returnReady(), false, '当天领过后不再显示');
  c.__today = '2026-12-14';
  c.__rt.returnGiftOnBoot(86400000);
  assert.equal(c.__rt.returnReady(), false, '隔天短暂离线不产生新资格');
});

test('回归礼包奖励进云存档合并：领取日取更晚、资格档位取更高', () => {
  assert.ok(code.includes('rg: { last: returnGift.last, tier: returnGift.tier, pending: returnGift.pending }'), '回归记录未写进云存档');
  const mg = sliceFn(code, 'mergeSave', 'function applySaveToMemory');
  assert.ok(mg.includes('out.rg = {'), 'mergeSave 未合并回归记录');
  assert.ok(mg.includes('tierMin(pendA) >= tierMin(pendB)'), '资格档位未取更高');
});

/* 限时补给：时间窗 + 防重复（vm 真跑） */
function loadTimeGift(hour) {
  const src = [
    'var TIME_GIFT_KEY = "ls_time_gift_v1";',
    sliceBlock(code, 'var TIME_WINDOWS = [', '/* .110 激励视频变现'),
    'globalThis.__tg = { TIME_WINDOWS, timeGift, timeGiftEnsureDay, timeWindowState };'
  ].join('\n');
  const ctx = {
    RES_MAX: 1e15,
    clampInt: (v, lo, hi) => Math.min(hi, Math.max(lo, Math.floor(Number(v) || 0))),
    numOf: v => (typeof v === 'number' && isFinite(v)) ? v : 0,
    todayKey: () => '2026-12-13',
    Date: class { getHours() { return hour; } },
    localStorage: { getItem: () => null, setItem: () => {} }
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx.__tg;
}

test('限时补给只在两个时间窗内开放，领过后当天不再开放', () => {
  const early = loadTimeGift(9), noon = loadTimeGift(12), eve = loadTimeGift(19), late = loadTimeGift(22);
  assert.equal(early.timeWindowState(early.TIME_WINDOWS[0]), 'wait');
  assert.equal(noon.timeWindowState(noon.TIME_WINDOWS[0]), 'open');
  assert.equal(noon.timeWindowState(noon.TIME_WINDOWS[1]), 'wait');
  assert.equal(eve.timeWindowState(eve.TIME_WINDOWS[1]), 'open');
  assert.equal(late.timeWindowState(late.TIME_WINDOWS[1]), 'wait');
  noon.timeGift.got.noon = 1;
  assert.equal(noon.timeWindowState(noon.TIME_WINDOWS[0]), 'got', '领过后不能重复领');
});

test('限时补给两档奖励都是整数、无误伤存档结构', () => {
  assert.ok(code.includes('{ id:\'noon\', name:\'午间补给\', from:11, to:14'), '缺午间窗');
  assert.ok(code.includes('{ id:\'eve\',  name:\'晚间补给\', from:18, to:21'), '缺晚间窗');
  assert.ok(code.includes('var TIME_GIFT_KEY = \'ls_time_gift_v1\''), '限时记录未本地化');
  assert.ok(!code.includes('tg: timeGift'), '限时补给不应进云存档（避免跨设备各刷一份）');
});

/* 面板与入口 */
test('每日页签渲染两张卡并挂上领取按钮', () => {
  const src = sliceFn(code, 'renderTaskPanel', "$('taskBody').addEventListener");
  assert.ok(src.includes("data-return-gift=\"1\""), '回归礼包缺领取按钮');
  assert.ok(src.includes("data-time-gift=\"' + w.id + '\""), '限时补给缺领取按钮');
  assert.ok(src.includes('returnReady()'), '回归卡未按资格显示');
  assert.ok(src.includes('timeWindowState(w)'), '限时卡未按时间窗显示');
  const click = sliceBlock(code, "$('taskBody').addEventListener", "var btn = e.target.closest ? e.target.closest('[data-task]')");
  assert.ok(click.includes('[data-return-gift]') && click.includes('[data-time-gift]'), '点击委托未接上');
});

test('每日可领数把回归礼包与开放中的限时补给算进侧栏角标', () => {
  const src = sliceFn(code, 'taskReadyCountForCat', 'function claimAllTasks');
  const ctx = {
    signinReady: () => false, achReadyCount: () => 0, weeklyReadyCount: () => 0, rewardReadyCount: () => 0,
    ensureDaily: () => {}, dailyPlan: () => [{ id: 'a' }, { id: 'b' }],
    daily: { claimed: {} }, dailyProgress: () => 0,
    returnReady: () => true,
    TIME_WINDOWS: [{ id: 'noon' }, { id: 'eve' }],
    timeWindowState: w => w.id === 'noon' ? 'open' : 'wait',
    QUEST_DEFS: []
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  assert.equal(ctx.taskReadyCountForCat('daily'), 2, '0 个日常 + 回归 1 + 限时 1 = 2');
  ctx.returnReady = () => false;
  assert.equal(ctx.taskReadyCountForCat('daily'), 1);
});

test('启动结算用 settleAuto 的 awayMs 判回归，不另算墙钟', () => {
  const src = sliceFn(code, 'settleOfflineAfterBoot', "$('autoToggle')");
  assert.ok(src.includes('returnGiftOnBoot(res.awayMs)'), '未用真实离线时长判回归');
  assert.ok(src.indexOf('returnGiftOnBoot') < src.indexOf('applyAuto'), '回归判定必须早于 applyAuto 改写时间');
});

test('「领取全部」把回归与限时补给一起领，和角标数量一致', () => {
  const src = sliceFn(code, 'claimAllTasks', 'function claimSpecialAll');
  assert.ok(src.includes('if (returnReady()) {'), '一键领取漏掉回归礼包');
  assert.ok(src.includes('TIME_WINDOWS.forEach'), '一键领取漏掉限时补给');
  assert.ok(src.includes('项每日奖励'), '文案仍写死「每日任务奖励」，与新计数不符');
});

test('样式区分回归卡与限时卡', () => {
  assert.ok(html.includes('.task-card.return-ready'), '缺回归卡样式');
  assert.ok(html.includes('.task-card.time-gift.open'), '缺限时开放态样式');
  assert.ok(html.includes('.task-card.time-gift.wait, .task-card.time-gift.got'), '缺限时未开放态样式');
});

test('版本号不低于 .119 基线', () => {
  const m = code.match(/var LS_VER = '2026\.12\.9\.(\d+)'/);
  assert.ok(m, 'game.js 缺版本号定义');
  assert.ok(Number(m[1]) >= 119, '版本号不得回退到 .119 之前');
});
