import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const code = fs.readFileSync(new URL('../game.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../game.html', import.meta.url), 'utf8');

function sliceFn(src, start, end) {
  const a = src.indexOf(start);
  assert.ok(a >= 0, '未找到起点: ' + start);
  const b = src.indexOf(end, a);
  assert.ok(b > a, '未找到终点: ' + end);
  return src.slice(a, b);
}

test('进行中/排队中科技不再误报"便便不足"（reason 排除 busy）', () => {
  const card = sliceFn(code, 'function techCardHtml(t)', '/* 组内：已解锁的默认折起来');
  assert.ok(card.includes('var busy = cur || q >= 0;'), '未计算 busy 状态');
  assert.ok(card.includes('var reason = (done || busy) ? \'\' : techLockReason(t);'), 'busy 仍会算锁定原因');
  // 单链两处也要排除 busy
  const vessel = sliceFn(code, 'function renderVesselChainCard()', '/* 挂机升级也是单链');
  const chain = sliceFn(code, 'function renderChainCard(list, label)', 'function techCardHtml(t)');
  assert.ok(vessel.includes('var reason = busy ? \'\' : techLockReason(next);'), '容器链未排除 busy');
  assert.ok(chain.includes('var reason = busy ? \'\' : techLockReason(next);'), '挂机链未排除 busy');
});

test('进行中科技卡片带进度条 + 跳队列标记', () => {
  const helper = sliceFn(code, 'function techProgressHtml(t, cur, q)', 'function techCardHtml(t)');
  assert.ok(helper.includes('data-qgo="tech"'), '进度条未带跳队列标记');
  assert.ok(helper.includes('data-qkind="research"'), '进度条缺队列类型');
  assert.ok(helper.includes('<i style="width:'), '研究中缺进度条');
  assert.ok(helper.includes('排队中 · 第 '), '排队中缺提示');
  const card = sliceFn(code, 'function techCardHtml(t)', '/* 组内：已解锁的默认折起来');
  assert.ok(card.includes('techProgressHtml(t, cur, q)'), '卡片未插入进度条');
  assert.ok(card.includes('data-qgo="tech"'), '卡片本体未带跳队列');
});

test('进行中制作卡片不显示"缺X/可做0次"，改显进度', () => {
  const render = sliceFn(code, 'var mats = r.mat || {}, times = craftTimes(r)', 'var researchChoiceId');
  assert.ok(render.includes('var makingJob = null;'), '未识别制作中任务');
  assert.ok(render.includes('if (!making && !locked) {'), '制作中/锁定态仍显示缺料');
  assert.ok(render.includes("locked ? '<span class=\"craft-making\">尚未解锁</span>'"), '锁定态缺替代文案');
  assert.ok(render.includes('craft-making">制作中 · 剩余'), '缺制作中文案');
  assert.ok(render.includes("'制作中…' : verb"), '制作中按钮文案未替换');
});

test('制作/科技卡片点击跳队列面板（cardGotoQueue）', () => {
  const helper = sliceFn(code, 'function cardGotoQueue()', 'function queueGoto(target, kind, focus)');
  assert.ok(helper.includes("openMenu('queue')"), '未打开队列面板');
  const tech = sliceFn(code, 'function onTechClick(e)', 'var jump = e.target.closest');
  assert.ok(tech.includes('cardGotoQueue()'), '科技卡片未接跳转');
  assert.ok(tech.includes('.tech-card.running[data-qgo]'), '未限定进行中卡片');
  const craft = sliceFn(code, "$('craftBody').addEventListener('click'", 'var tab = e.target.closest');
  assert.ok(craft.includes('cardGotoQueue()'), '制作卡片未接跳转');
});

test('进度条每秒实时刷新（paintQueueVisuals 同步卡片）', () => {
  const paint = sliceFn(code, 'function paintQueueVisuals()', 'rows.forEach(function (r, i) {');
  assert.ok(paint.includes('.tech-prog:not(.queued) i'), '科技进度条未实时刷');
  assert.ok(paint.includes('.craft-prog i'), '制作进度条未实时刷');
  assert.ok(paint.includes('.craft-making'), '制作中文案未实时刷');
});

test('启动页不再 CSS 强制淡出（避免云档没到露空数据）', () => {
  assert.ok(!html.includes('bootAutoOut'), '仍有 7 秒强制淡出动画，会绕过闸门');
  const boot = html.slice(html.indexOf('#boot {'), html.indexOf('#boot .boot-wrap'));
  assert.ok(boot.includes('animation: bootFadeIn'), '入场动画丢失');
});

test('启动闸门兜底延长到 8 秒且放行前刷新视图', () => {
  const gate = sliceFn(code, 'var BOOT_T0 = Date.now();', 'function bootQueueDone()');
  assert.ok(gate.includes('}, 8000);'), '兜底超时非 8 秒');
  assert.ok(gate.includes('refreshSaveView();'), '放行前未刷新存档视图');
  const hide = sliceFn(code, 'function hideBoot()', "window.addEventListener('load', hideBoot)");
  assert.ok(hide.includes('if (!bootGateDone)'), 'hideBoot 无闸门判断');
  assert.ok(hide.includes('正在同步云端存档'), '等待态缺文案');
});

test('进度条样式齐全', () => {
  assert.ok(html.includes('.tech-prog'), '缺科技进度条样式');
  assert.ok(html.includes('.craft-prog'), '缺制作进度条样式');
  assert.ok(html.includes('.tech-card.running, .craft-card.making { cursor:pointer; }'), '缺可点击样式');
});
