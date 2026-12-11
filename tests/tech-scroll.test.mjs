import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');

function block(start, end, label) {
  const a = code.indexOf(start);
  assert.ok(a >= 0, `找不到起点 ${label}`);
  const b = code.indexOf(end, a);
  assert.ok(b > a, `找不到终点 ${label}`);
  return code.slice(a, b);
}

test('renderTechPanel 重绘前保存 .tech-map 滚动位置', () => {
  const fn = block('function renderTechPanel() {', '\n  function craftTimes', 'renderTechPanel');
  assert.match(fn, /var bodyEl = \$\('techBody'\)/, '未缓存 techBody');
  assert.match(fn, /bodyEl\.querySelector\('\.tech-map'\)/, '未取横向分类条');
  assert.match(fn, /var savedScroll = mapEl \? mapEl\.scrollLeft : 0/, '未保存 scrollLeft');
  assert.match(fn, /var activeWasVisible = visGroups\.some/, '未记录分类是否可见');
});

test('renderTechPanel 重绘后恢复滚动：分类可见保留位置，被重置则滚到激活节点', () => {
  const fn = block('function renderTechPanel() {', '\n  function craftTimes', 'renderTechPanel');
  assert.match(fn, /bodyEl\.innerHTML = head \+ body/, '仍是整体 innerHTML 重建');
  assert.match(fn, /var mapNew = bodyEl\.querySelector\('\.tech-map'\)/, '未取重建后的分类条');
  assert.match(fn, /if \(!activeWasVisible\) \{[\s\S]*?\.tm-node\.active[\s\S]*?offsetLeft[\s\S]*?\} else \{\s*mapNew\.scrollLeft = savedScroll/,
    '分类重置分支应滚到激活节点、否则保留 savedScroll');
});

test('分类被重置时兜底滚到 0，不会留下旧的大 scrollLeft', () => {
  const fn = block('function renderTechPanel() {', '\n  function craftTimes', 'renderTechPanel');
  assert.match(fn, /else mapNew\.scrollLeft = 0/, '激活节点缺失时应归零而非保留旧值');
});

test('队列跳转研究分组后把目标节点滚入视野（复用 .103 定位）', () => {
  const fn = block('function queueGoto(target, kind, focus) {', '\n  function updateRailEdge', 'queueGoto');
  assert.match(fn, /if \(target === 'tech' && focus\)/, '缺研究跳转分支');
  assert.match(fn, /querySelector\('\.tm-node\.active'\)/, '未定位激活节点');
  assert.match(fn, /tmap\.scrollLeft = Math\.max\(0, tact\.offsetLeft - 8\)/, '未把目标分组滚入视野');
});
