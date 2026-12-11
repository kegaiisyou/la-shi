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
  return j > i ? src.slice(i, j) : src.slice(i, i + 3000);
}

test('组队行构造：未解锁/无房间返回 null，wait/fight 两态齐全', () => {
  const f = sliceFn(code, 'coopQueueRow', 'function queueRows');
  assert.ok(f.includes("if (lv < SYSTEM_LV.coop || !coopRoom) return null;"), '未做解锁/无房间守卫');
  assert.ok(f.includes("coopRoom.status === 'fight' && !!coopBattle"), '未识别战斗态');
  assert.ok(f.includes("label = '组队探索 · '"), '缺组队探索标签');
  assert.ok(f.includes("act = 'watch'"), '战斗态/队长未准备应为查看');
  assert.ok(f.includes("act = (mine && mine.ready) ? 'cancel' : 'ready'"), '非房主应有准备/取消准备');
  assert.ok(f.includes("act = allReady ? 'start' : 'watch'"), '房主全员准备应可开战');
  assert.ok(f.includes("return { kind:'coop'"), '未返回 coop kind');
  assert.ok(f.includes("target:'tower', focus:'coop'"), '未指向 tower/coop');
});

test('组队行接入主队列与进行中计数，但不改队列上限', () => {
  assert.ok(code.includes('var coopRow = coopQueueRow();\n    if (coopRow) rows.push(coopRow);'), '未把组队行插入 queueRows');
  assert.ok(code.includes('(coopQueueRow() ? 1 : 0); }'), '进行中计数未含组队');
  const cap = sliceFn(code, 'queueCap', 'function busyNow');
  assert.ok(!cap.includes('coop'), '队列上限不应被组队挤占');
  const busy = sliceFn(code, 'busyNow', 'function queuePos');
  assert.ok(!busy.includes('coop'), 'busyNow 不应把组队算作单机占用');
});

test('队列签名跟踪组队的准备/回合/按钮状态变化', () => {
  const f = sliceFn(code, 'queueSignature', 'function queuePendingCount');
  assert.ok(f.includes("if (r.kind === 'coop')"), '签名未特判组队行');
  assert.ok(f.includes("r.time + '|' + (r.coopAct || '')"), '签名未跟随时段与快捷按钮');
  assert.ok(f.includes("r.coopReady ? 1 : 0"), '签名未跟踪准备状态');
});

test('两处队列渲染都有组队快捷按钮，且带 index 保证进度刷新', () => {
  assert.ok(code.includes("if (r.kind === 'coop' && r.coopAct) tail = coopRowOps(r, prefix, i);"), '胶囊行未接组队按钮');
  assert.ok(code.includes("if (r.kind === 'coop' && r.coopAct) {\n      var ca = r.coopAct"), '完整队列页未接组队按钮');
  const ops = sliceFn(code, 'coopRowOps', 'function queueRowHtml');
  assert.ok(ops.includes("prefix + 'time' + i"), '时间元素 id 未带 index，进度刷新会错位');
  assert.ok(ops.includes("data-coop-act=\"' + act + '\""), '缺 data-coop-act');
});

test('组队快捷操作复用原状态机并阻止冒泡跳转', () => {
  const f = sliceFn(code, 'handleCoopAct', 'function bindQueuePanel');
  assert.ok(f.includes('e.stopPropagation()'), '未阻止冒泡，点按钮会误触发跳转');
  assert.ok(f.includes('coopToggleReady()'), '准备未复用原函数');
  assert.ok(f.includes('coopHostStart()'), '开战未复用原函数');
  assert.ok(f.includes("queueGoto('tower', 'coop', 'coop')"), '查看未跳组队面板');
  const dock = sliceFn(code, 'bindQueuePanel', 'function queueDockSetOpen');
  assert.ok(dock.includes("closest('[data-coop-act]')"), '完整队列页未拦截组队按钮');
  assert.ok((code.match(/closest\('\[data-coop-act\]'\)/g) || []).length >= 2, '两处委托都需拦截组队按钮');
});

test('跳转与实时刷新：组队行展开组队区，状态变化触发 renderLive', () => {
  const goto = sliceFn(code, 'queueGoto', 'function updateRailEdge');
  assert.ok(goto.includes("kind === 'coop' || focus === 'coop'"), 'queueGoto 未识别 coop');
  assert.ok(goto.includes('coopOpen = true;'), '未展开组队区');
  assert.ok(goto.includes("$('coopBody').scrollIntoView"), '未滚到组队区');
  assert.ok(code.includes('if (sig !== coopLastSig) { coopLastSig = sig; renderCoop(); renderLive(); }'), '组队轮询未刷新队列');
  assert.ok(code.includes('renderCoop(); renderLive();\n  }\n  function coopCheckRevive'), '战斗 tick 未刷新队列');
});

test('样式：两处队列都有组队按钮样式', () => {
  assert.ok(html.includes('.qd-coop {'), '胶囊缺组队按钮样式');
  assert.ok(html.includes('.qd-coop.go {'), '胶囊缺开战高亮');
  assert.ok(html.includes('.qp-coop {'), '完整队列页缺组队按钮样式');
  assert.ok(html.includes('.qp-coop.go {'), '完整队列页缺开战高亮');
});
