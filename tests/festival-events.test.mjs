import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../game.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../game.html', import.meta.url), 'utf8');

function sliceFn(src, startMark, endMark) {
  const a = src.indexOf(startMark);
  assert.ok(a >= 0, `找不到起点 ${startMark}`);
  const b = src.indexOf(endMark, a);
  assert.ok(b > a, `找不到终点 ${endMark}`);
  return src.slice(a, b);
}

/* 用真实定义截取 FEST_POOL + 核心判定函数，在 vm 里真跑 */
function festivalCtx(overrides = {}) {
  const dataSrc = code.slice(code.indexOf('var FEST_THEMES = ['), code.indexOf('\n  /* 科技树：只花可用便便解锁'));
  const ctx = {
    Math, Date, console,
    ICONS: new Proxy({}, { get: () => '<svg/>' }),
    WEEK_BASE_KEYS: ['craft', 'battle', 'exploreKills', 'bossRepeat', 'towerBest', 'wish'],
    RES_MAX: 1e12,
    clampInt: (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v) || 0))),
    weekNow: k => (overrides.now && overrides.now[k]) || 0,
    applyReward: () => {}, persist: () => {}, renderTaskPanel: () => {},
    renderBagPanel: () => {}, updateRailTaskCount: () => {}, sfxUnlock: () => {},
    fest: undefined,
    ...overrides.globals
  };
  vm.createContext(ctx);
  vm.runInContext(dataSrc + '\nthis.__api = { festKey, festThemeName, freshFestBase, festPlan, festGoalProgress, festReady, claimFestival, claimFestBonus, ensureFest, get fest() { return fest; }, set fest(v) { fest = v; }, FEST_POOL, FEST_BASE_KEYS };', ctx);
  return { ctx, api: ctx.__api };
}

test('节庆池 6 目标、每月轮换 4 个，档期 key 为 YYYY-MM', () => {
  const { api } = festivalCtx();
  assert.equal(api.FEST_POOL.length, 6);
  assert.ok(/^\d{4}-(0[1-9]|1[0-2])$/.test(api.festKey()), '档期 key 格式不对');
  assert.equal(api.festPlan().length, 4, '每月应轮换 4 个目标');
  const ids = api.festPlan().map(t => t.id);
  assert.equal(new Set(ids).size, 4, '轮换目标不应重复');
  assert.ok(api.FEST_POOL.every(t => t.goal > 0 && t.metric && t.reward), '目标定义不完整');
});

test('进度用本月新增差值：基线锁定后只算增量，且不超过 goal', () => {
  const now = { craft: 100 };
  const { api } = festivalCtx({ now });
  /* freshFestBase 用 weekNow 做基线 → 100；此后 now 涨到 108，进度应为 8 */
  api.fest = { key: api.festKey(), base: api.freshFestBase(), claimed: {} };
  assert.equal(api.fest.base.craft, 100, '基线应锁定当时的 lifetime 值');
  now.craft = 108;
  const t = { goal: 12, metric: 'craft' };
  assert.equal(api.festGoalProgress(t), 8);
  now.craft = 999;
  assert.equal(api.festGoalProgress(t), 12, '进度应封顶到 goal');
  now.craft = 100;
  assert.equal(api.festGoalProgress(t), 0, '倒退不应产生负进度');
});

test('跨月旧档不继承：key 不匹配时重开基线并清空领取', () => {
  const loadSrc = sliceFn(code, 'fest = { key: festKey(), base: freshFestBase(), claimed: {} };', 'questClaimed = {};');
  assert.ok(loadSrc.includes('o.fst.key === festKey()'), '加载时未校验档期 key');
  assert.ok(loadSrc.indexOf('fest = { key: festKey()') < loadSrc.indexOf('if (o.fst'), '必须先用本月档期重置，再按 key 匹配读取');
  assert.ok(loadSrc.includes('fest.claimed[k] = true'), '未恢复领取记录');
});

test('节庆与周常共用指标但基线独立，互不污染', () => {
  const dataSrc = code.slice(code.indexOf('var FEST_THEMES = ['), code.indexOf('\n  /* 科技树：只花可用便便解锁'));
  const ctx = {
    Math, Date, ICONS: new Proxy({}, { get: () => '<svg/>' }),
    WEEK_BASE_KEYS: ['craft', 'battle', 'exploreKills', 'bossRepeat', 'towerBest', 'wish'],
    weekNow: () => 50,
    applyReward: () => {}, persist: () => {}, renderTaskPanel: () => {},
    renderBagPanel: () => {}, updateRailTaskCount: () => {}, sfxUnlock: () => {}
  };
  vm.createContext(ctx);
  vm.runInContext(dataSrc + '\nthis.__api = { FEST_BASE_KEYS, WEEK_BASE_KEYS, freshFestBase };', ctx);
  assert.deepEqual(ctx.__api.FEST_BASE_KEYS, ctx.__api.WEEK_BASE_KEYS, '指标集合应复用周常');
  assert.ok(!dataSrc.includes('weekly.claimed'), '节庆逻辑不得写入周常领取记录');
  assert.ok(!dataSrc.includes('weekly.base'), '节庆逻辑不得写入周常基线');
  assert.equal(ctx.__api.freshFestBase().craft, 50, '节庆基线独立取自 weekNow');
});

test('领取真跑：达标才能领、只能领一次、全勤需全部完成', () => {
  let granted = 0;
  const now = {};
  const { api } = festivalCtx({ now, globals: { applyReward: () => { granted++; } } });
  const plan = api.festPlan();
  /* 让本月全部目标都达标：把每个目标用到的 metric 都抬到 goal */
  plan.forEach(t => { now[t.metric] = Math.max(now[t.metric] || 0, t.goal + 5); });
  api.fest = { key: api.festKey(), base: {}, claimed: {} };

  /* 未达标的目标不能领 */
  const before = api.festPlan()[0].id;
  now[api.festPlan()[0].metric] = 0;
  assert.equal(api.claimFestival(before), false, '未达标不应发奖');
  assert.equal(granted, 0);

  /* 达标后第一次成功、第二次拒绝（幂等） */
  now[api.festPlan()[0].metric] = 999;
  assert.equal(api.claimFestival(before), true, '达标后应可领');
  assert.equal(granted, 1);
  assert.equal(api.claimFestival(before), false, '同一目标不能重复领');
  assert.equal(granted, 1);

  /* 全勤：还差 3 个时不能领，全部领完才能领，且只发一次 */
  assert.equal(api.claimFestBonus(), false, '未全勤不能领全勤奖');
  api.festPlan().slice(1).forEach(t => assert.equal(api.claimFestival(t.id), true));
  assert.equal(granted, 4, '4 个目标各发一次');
  assert.equal(api.claimFestBonus(), true, '全勤奖应可领');
  assert.equal(granted, 5);
  assert.equal(api.claimFestBonus(), false, '全勤奖不能重复领');
  assert.equal(granted, 5);
  assert.ok(api.FEST_POOL.every(t => t.id.startsWith('f_')), '节庆目标 id 应与周常 w_ 区分');
});

test('mergeSave：领取记录取并集，档期不同整份取新，base 取小防刷', () => {
  const mergeSrc = sliceFn(code, 'function mergeSave(local, remote) {', '\n  function applySaveToMemory');
  assert.ok(mergeSrc.includes('out.ach = mergeMap(local.ach, remote.ach);'), '成就领取记录未并入云档合并（既有缺陷）');
  assert.ok(mergeSrc.includes('out.fst = mergeSched('), '节庆档期未并入云档合并');
  assert.ok(mergeSrc.includes('claimed: (ka === kb) ? mergeMap(la.claimed, lb.claimed) : mergeMap(win.claimed, {})'),
    '同档期领取应取并集，跨档期只取新档期的记录');
  assert.ok(mergeSrc.includes('base[k] = (a && b) ? Math.min(a, b) : (a || b || 0);'),
    '同档期基线应取更小值（进度算多的那份）');
  assert.ok(mergeSrc.includes('out.wk = { wk: mergedWk.key'), '周常档期未并入云档合并（既有缺陷）');
});

test('存档四处接线：序列化 / 本地加载 / 云档落地 / 重置', () => {
  assert.ok(code.includes('ach: achClaimed, wk: weekly, fst: fest, rgmV: 1,'), 'buildSaveObj 未序列化 fst');
  const localLoad = sliceFn(code, 'fest = { key: festKey(), base: freshFestBase(), claimed: {} };', 'questClaimed = {};');
  assert.ok(localLoad.includes('o.fst'), '本地加载未读 fst');
  const cloudLoad = sliceFn(code, 'fest = { key: festKey(), base: freshFestBase(), claimed: {} };', 'questClaimed = {};', );
  assert.ok(cloudLoad.length > 0);
  assert.ok(code.includes('d.fst.key === festKey()'), '云档落地未校验档期 key');
  assert.ok(code.includes('fest = { key: festKey(), base: freshFestBase(), claimed: {} };'), '重置未清空节庆');
});

test('UI 接线：页签 / 渲染 / 两种领取按钮 / 角标 / 引导文案', () => {
  assert.ok(code.includes("{ id:'fest', name:'节庆活动' }"), '未加入任务页签');
  assert.ok(code.includes('data-festival='), '缺节庆目标领取按钮');
  assert.ok(code.includes('data-fest-bonus="1"'), '缺节庆全勤按钮');
  assert.ok(code.includes('festReadyCount()'), '缺节庆角标统计');
  assert.ok(code.includes("out.push({ id:'fest'"), '节庆未进细分角标来源');
  assert.ok(code.includes("festThemeName() + ' · ' + fest.key"), '缺节庆 hero 标题');
  assert.ok(html.includes('.daily-hero.fest-hero'), '缺节庆 hero 样式');
  assert.ok(html.includes('.rail-src.k-fest'), '缺节庆角标配色');
  assert.ok(code.includes('周常 / 节庆 / 看视频领奖'), '任务引导文案未提节庆');
});

test('版本号推进到 .121 基线', () => {
  const m = code.match(/var LS_VER = '2026\.12\.9\.(\d+)'/);
  assert.ok(m && Number(m[1]) >= 121, 'game.js 版本号未推进到 .121');
});
