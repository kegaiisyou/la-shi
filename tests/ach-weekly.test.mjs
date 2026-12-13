import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');
function sliceFn(src, name, next) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, '缺函数 ' + name);
  const j = next ? src.indexOf(next, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 4000);
}

/* ---------- 成就墙 ---------- */

test('成就定义覆盖五大类且每个都有目标/度量/奖励', () => {
  const i = code.indexOf('var ACH_DEFS = [');
  const j = code.indexOf('var ACH_CATS', i);
  const defs = code.slice(i, j);
  ['grow', 'craft', 'battle', 'explore', 'collect'].forEach(c =>
    assert.ok(defs.includes("cat:'" + c + "'"), '缺分类 ' + c));
  assert.ok(/goal:/.test(defs) && /metric:/.test(defs) && /reward:/.test(defs), '成就缺目标/度量/奖励');
  const count = (defs.match(/\{ id:'a_/g) || []).length;
  assert.ok(count >= 15, '成就数量过少 ' + count);
});

test('achValue 用已有生涯计数映射，不新增埋点', () => {
  const f = sliceFn(code, 'achValue', 'function achProgress');
  assert.ok(f.includes('return lifeCraft;'), '制作成就未接 lifeCraft');
  assert.ok(f.includes('return lifeBattle;'), '战斗成就未接 lifeBattle');
  assert.ok(f.includes('return lifeExploreKills;'), '探索成就未接 lifeExploreKills');
  assert.ok(f.includes('return towerBest;'), '爬塔成就未接 towerBest');
  assert.ok(f.includes('return wishTotal;'), '结伴成就未接 wishTotal');
});

test('成就领取：一次性防重复、达成才发、发奖后刷新', () => {
  const f = sliceFn(code, 'claimAch', 'function achValue');
  assert.ok(f.includes("if (!a || achClaimed[id] || achProgress(a) < a.goal) return false;"), '未防重复/未校验达成');
  assert.ok(f.includes('achClaimed[id] = true;'), '未标记领取');
  assert.ok(f.includes('applyReward(a.reward);'), '未发奖');
  assert.ok(f.includes('persist(); renderTaskPanel();'), '未持久化与刷新');
});

test('成就墙接入任务中心：tab/红点/渲染/点击委托齐全', () => {
  assert.ok(code.includes("{ id:'ach', name:'成就墙' }"), '未加入 TASK_CATS');
  assert.ok(code.includes("caCat === 'ach' || caCat === 'weekly' || caCat === 'fest'"), '批量领取未接成就/周常/节庆');
  assert.ok(code.includes("data-ach-cat=\"'"), '缺成就分类切换按钮');
  assert.ok(code.includes("data-ach=\"' + a.id"), '缺成就领奖按钮');
  const render = sliceFn(code, 'renderTaskPanel', "$('taskBody').addEventListener");
  assert.ok(render.includes("if (taskCat === 'ach')"), '渲染未接成就页签');
  assert.ok(render.includes('ach-grid'), '缺成就网格');
});

/* ---------- 周常活动 ---------- */

test('weekKey 按 ISO 自然周（周中为界），返回 YYYY-Www', () => {
  const f = sliceFn(code, 'weekKey', 'function weekNow');
  assert.ok(f.includes('getUTCDay() || 7'), '未按周一为界');
  assert.ok(f.includes("setUTCDate(th.getUTCDate() + 4 - day)"), '未取周中锚点');
  assert.ok(f.includes("return y + '-W'"), '返回格式非 YYYY-Www');
});

test('周常用本周基线差值算进度，零埋点且不侵入动作代码', () => {
  const prog = sliceFn(code, 'weekProgress', 'var RANK_UNLOCK_LV');
  assert.ok(prog.includes('weekNow(k) - (weekly.base[k] || 0)'), '进度未按基线差值');
  const now = sliceFn(code, 'weekNow', 'function ensureWeek');
  ['lifeCraft', 'lifeBattle', 'lifeExploreKills', 'lifeBossRepeat', 'towerBest', 'wishTotal'].forEach(v =>
    assert.ok(now.includes('return ' + v + ';'), '周进度未接 ' + v));
});

test('ensureWeek 跨周重置进度与领取，同周幂等', () => {
  const f = sliceFn(code, 'ensureWeek', 'function weekProgress');
  assert.ok(f.includes('if (weekly && weekly.wk === wk) return;'), '同周未幂等');
  assert.ok(f.includes('WEEK_BASE_KEYS.forEach'), '未重设基线');
  assert.ok(f.includes('weekly = { wk: wk, base: base, claimed: {} };'), '未清空领取');
});

test('周常目标每周轮换 4 个，领取防重复且全勤有额外奖', () => {
  const plan = sliceFn(code, 'weekPlan', 'function weekGoalProgress');
  assert.ok(plan.includes('start = seed % n;'), '未按周种子轮换');
  assert.ok(plan.includes('Math.min(4, n)'), '未取 4 个目标');
  const claim = sliceFn(code, 'claimWeekly', 'function claimWeeklyBonus');
  assert.ok(claim.includes("if (!t || weekly.claimed[id] || weekGoalProgress(t) < t.goal) return false;"), '未防重复/未校验');
  const bonus = sliceFn(code, 'claimWeeklyBonus', 'var RANK_UNLOCK_LV');
  assert.ok(bonus.includes("if (weekly.claimed.__bonus) return false;"), '全勤未防重复');
  assert.ok(bonus.includes("plan.every(function (t) { return weekly.claimed[t.id]; })"), '全勤未校验全完成');
  assert.ok(bonus.includes('brilliant:2'), '全勤奖励缺失');
});

test('周常接入任务中心：tab/红点/渲染/点击委托齐全', () => {
  assert.ok(code.includes("{ id:'weekly', name:'周常活动' }"), '未加入 TASK_CATS');
  assert.ok(code.includes('function weeklyReadyCount()'), '缺周常红点统计');
  assert.ok(code.includes("data-weekly=\"' + t.id"), '缺周常领奖按钮');
  assert.ok(code.includes("data-weekly-bonus=\"1\""), '缺全勤按钮');
  const render = sliceFn(code, 'renderTaskPanel', "$('taskBody').addEventListener");
  assert.ok(render.includes("if (taskCat === 'weekly')"), '渲染未接周常页签');
});

/* ---------- 存档兼容 ---------- */

test('成就/周常纳入双端存档序列化与恢复，老档缺字段不崩', () => {
  assert.ok(code.includes('ach: achClaimed, wk: weekly,'), '未写入存档对象');
  assert.ok(code.includes('achClaimed = {};'), '恢复时未初始化成就');
  assert.ok(code.includes('weekly = freshWeekly();'), '恢复时未初始化周常');
  const occ = (code.match(/if \(d\.ach && typeof d\.ach === 'object'\)/g) || []).length;
  assert.ok(occ >= 1, '云端存档未读 ach');
  const occ2 = (code.match(/if \(o\.ach && typeof o\.ach === 'object'\)/g) || []).length;
  assert.ok(occ2 >= 1, '本地存档未读 ach');
  assert.ok(code.includes('achClaimed = {}; weekly = freshWeekly();'), '重置新档未清成就/周常');
});

test('顶部任务红点包含成就与周常，CSS 有成就墙样式', () => {
  const f = sliceFn(code, 'taskReadyCount', 'function taskDotOn');
  assert.ok(f.includes('n += achReadyCount() + weeklyReadyCount() + festReadyCount();'), '红点未计入成就/周常/节庆');
  assert.ok(html.includes('.ach-grid') && html.includes('.ach-card'), '缺成就墙 CSS');
  assert.ok(html.includes('.daily-hero.weekly-hero'), '缺周常样式');
});
