import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

test('科技面板开局常驻，不等首次倒夜壶', () => {
  assert.match(code, /function techSystemVisible\(\)\s*\{\s*return true;/);
});

test('套装属性挂在装备详情上，不再有底部套装大卡', () => {
  assert.doesNotMatch(html, /class="eq-set"/);
  assert.match(code, /function equipSetDesc\(/);
  assert.match(code, /class="ei-set"/);
  assert.match(code, /class="bag-set"/);
});

test('登录奖励只有 50 便便币与门票，不送经典味便便', () => {
  const line = code.split('\n').find((x) => x.includes("id:'n_login'"));
  assert.ok(line, 'n_login missing');
  assert.match(line, /raw:50/);
  assert.match(line, /towerkey:1/);
  assert.doesNotMatch(line, /fp_classic|经典味便便/);
  assert.match(line, /50 便便币/);
});

test('背包不重复显示便便币与便便', () => {
  assert.match(code, /BAG_ITEMS\.filter\(function \(d\) \{ return d\.id !== 'poop'; \}\)/);
});

test('重置后存在旧云档/旧云榜回灌护栏', () => {
  assert.match(code, /RESET_GUARD_KEY/);
  assert.match(code, /RESET_CLOUD_GUARD_KEY/);
  assert.match(code, /savePush\(buildSaveObj\(\), \{ force: true \}\)/);
});

test('行动队列只保留右下悬浮窗，不再内联到制作/探索/研究面板', () => {
  assert.doesNotMatch(code, /craftQueueHtml\(/);
  assert.doesNotMatch(code, /class="rs-queue"/);
  assert.match(html, /\.qd-row \.cq-sub \{[^}]*font-size: 9px;/);
});

test('排队与队列满都有明确提示，不会点了没反应', () => {
  assert.match(code, /排队已满 · 等前面的做完再来/);
  assert.match(code, /已排队 · .{0,30}第 ' \+ queuePos\(\) \+ ' 位/);
  assert.match(code, /这项研究已在排队 · 不用重复点/);
});
