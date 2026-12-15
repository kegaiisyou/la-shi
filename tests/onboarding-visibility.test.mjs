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
  return j > i ? src.slice(i, j) : src.slice(i, i + 6000);
}

/* ---------- 可领来源识别 ---------- */

test('taskReadySources 按周常 > 成就排序，签到与每日视频不抢细分角标', () => {
  const src = sliceFn(code, 'taskReadySources', 'function taskReadyFocus');
  let rewardCalls = 0;
  const ctx = {
    weeklyReadyCount: () => 2,
    festReadyCount: () => 0,
    achReadyCount: () => 3,
    rewardReadyCount: () => { rewardCalls++; return 4; }
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const ids = () => ctx.taskReadySources().map(x => x.id).join(',');
  assert.equal(ids(), 'weekly,ach');
  assert.equal(ctx.taskReadySources()[0].short, '周');
  ctx.weeklyReadyCount = () => 0;
  assert.equal(ids(), 'ach');
  ctx.achReadyCount = () => 0;
  assert.equal(ids(), '');
  assert.equal(rewardCalls, 0, '每日视频不能进侧栏来源：它天天有，会让角标永久常亮');
});

test('侧栏任务按钮渲染来源角标与完整 title，刷新时同步', () => {
  const rail = sliceFn(code, 'buildRail', "if ($('menuBtn'))");
  assert.ok(rail.includes('var focus = isTask ? taskReadyFocus() : null;'), '未取可领来源');
  assert.ok(rail.includes('taskReadyTitle()'), 'title 未写明来源');
  assert.ok(rail.includes('rail-src \' + focus.cls'), '角标未上分类配色');
  assert.ok(rail.includes("+ focus.short +"), '角标未显示缩写');
  const badge = sliceFn(code, 'railSourceBadge', 'function updateRailTaskCount');
  assert.ok(badge.includes("el.className = 'rail-src ' + f.cls"), '刷新时未更新配色');
  assert.ok(sliceFn(code, 'updateRailTaskCount', 'function buildTabs').includes('railSourceBadge(btn)'),
    '领奖后未同步角标');
});

/* ---------- 任务中心智能落地 ---------- */

test('任务中心智能落地只在新进入且引导已完成时改写 taskCat', () => {
  const f = sliceFn(code, 'openMenu', '/* 队列行跳转');
  assert.ok(f.includes("p.id === 'task' && prevPanel !== 'task' && (tutDone || tutReplay)"),
    '落地条件不对：应为跨面板进入且引导已完成');
  assert.ok(f.indexOf('var prevPanel = curPanel;') < f.indexOf('curPanel = p.id;'),
    '必须先记旧面板再覆盖');
  assert.ok(f.includes('taskCat = focus.id;'), '未落到可领页签');
  assert.ok(f.includes('toast(focus.name'), '未给可见提示');
});

/* ---------- 长线系统一次性提示 ---------- */

test('sysTipOnce 同 id 只提示一次并写入本机记录', () => {
  const src = sliceFn(code, 'sysTipOnce', 'var SYS_TIPS');
  const store = {};
  let toastCount = 0;
  const ctx = {
    LS_SYS_TIP: 'ls_sys_tip_v1',
    sysTipSeen: {},
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } },
    setTimeout: fn => { toastCount++; fn(); },
    toast: () => {},
    JSON
  };
  vm.createContext(ctx);
  vm.runInContext(src + '\nthis.__f = sysTipOnce;', ctx);
  assert.equal(ctx.__f('tip-tower', '机制怪提示'), true);
  assert.equal(ctx.__f('tip-tower', '机制怪提示'), false, '同一提示重复弹出');
  assert.equal(toastCount, 1);
  assert.deepEqual(JSON.parse(store.ls_sys_tip_v1), { 'tip-tower': 1 });
});

test('五个长线系统都有一次性提示，只在引导完成后接入面板打开', () => {
  const i = code.indexOf('var SYS_TIPS = {');
  const j = code.indexOf('function sysTipFor', i);
  assert.ok(i >= 0 && j > i, '缺 SYS_TIPS 定义');
  const defs = code.slice(i, j);
  ['tower', 'bag', 'equip', 'task', 'queue'].forEach(id =>
    assert.ok(defs.includes(id + ':'), '缺 ' + id + ' 的提示'));
  const f = sliceFn(code, 'openMenu', '/* 队列行跳转');
  assert.ok(f.includes('if (tutDone && !tutReplay) sysTipFor(p.id);'),
    '提示未接入面板打开，或会与新手引导冲突');
});

/* ---------- 样式与版本 ---------- */

test('来源角标有分类配色且窄屏不越界', () => {
  assert.ok(html.includes('.menu-rail .rail-src {'), '缺来源角标样式');
  assert.ok(html.includes('.menu-rail .rail-src.k-ach'), '缺成就配色');
  assert.ok(html.includes('.menu-rail .rail-src.k-reward'), '缺视频配色');
  assert.ok(html.includes('.menu-rail .rail-src { left: 0; }'), '窄屏角标应保持左上（与右上总数角标错开，不压住「任务」文字）');
});

test('版本号格式正确且不低于 .117 基线', () => {
  const m = code.match(/var LS_VER = '(\d{4}\.\d{1,2}\.\d{1,2}\.\d+)'/);
  assert.ok(m, '版本号缺失或格式不对');
  const cur = m[1].split('.').map(Number), base = [2026, 12, 9, 117];
  const cmp = cur.reduce((r, n, i) => r || n - base[i], 0);
  assert.ok(cmp >= 0, '版本号低于基线 ' + m[1]);
});
