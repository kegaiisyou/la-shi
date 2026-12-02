import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');

// ---- 基础数据完整性 ----
test('TOWER_FLOORS 共 10 层', () => {
  const m = code.match(/var TOWER_FLOORS = \[(.*?)\];/s);
  assert.ok(m, 'TOWER_FLOORS not found');
  // 数大括号对来估算条目数量（粗略）
  const content = m[1];
  const count = (content.match(/\{ hp:/g) || []).length;
  assert.equal(count, 10, '应有 10 层敌人数据');
});

test('第5层与第10层为Boss', () => {
  const m = code.match(/var TOWER_FLOORS = \[(.*?)\];/s);
  const lines = m[1].split(',').filter(l => l.includes('boss:'));
  assert.equal(lines.length, 2, '应有2个Boss标记');
  for (const line of lines) {
    assert.ok(line.includes('boss: true'), 'Boss行应有 boss: true');
  }
});

test('新物品 shards 与 essence 已在 BAG_ITEMS 中', () => {
  assert.ok(code.includes("id: 'shards'"), '缺少 shards 物品');
  assert.ok(code.includes("id: 'essence'"), '缺少 essence 物品');
});

test('tower1 科技节点存在且 cost 合理', () => {
  assert.ok(code.includes("id: 'tower1'"), '缺少 tower1 科技');
  assert.ok(code.includes("group: 'battle'"), 'tower1 应在 battle 分组');
  // cost 应该是 800 左右
  const m = code.match(/id: 'tower1'.*?cost:\s*(\d+)/s);
  assert.ok(m, 'tower1 需要有 cost');
  const cost = parseInt(m[1], 10);
  assert.ok(cost >= 500 && cost <= 2000, `tower1 cost=${cost} 应在 500~2000`);
});

// ---- 函数存在性 ----
test('towerEnter / battleTick / renderTowerPanel 等核心函数已定义', () => {
  for (const fn of ['towerEnter', 'battleTick', 'battleWin', 'battleLose', 
                     'closeTowerBattle', 'getTowerTicketCost', 'renderTowerPanel']) {
    assert.ok(new RegExp(`function ${fn}\\s*\\(`).test(code), `缺少函数 ${fn}`);
  }
});

test('PANELS 中包含 tower 面板项', () => {
  assert.ok(code.includes("id: 'tower'"), 'PANELS 缺 tower 项');
  assert.ok(code.includes("need: 'tower1'"), 'tower 面板应有 need 门槛');
});

test('TECH_GROUPS 包含 battle 分组', () => {
  assert.ok(code.includes("id: 'battle'"), 'TECH_GROUPS 缺 battle 分组');
});

// ---- 存档集成 ----
test('buildSaveObj 保存 towerBest/towerStars/towerCleared', () => {
  assert.ok(code.includes('towerBest: towerBest'), 'save 缺 towerBest');
  assert.ok(code.includes('towerStars: towerStars'), 'save 缺 towerStars');
  assert.ok(code.includes('towerCleared: towerCleared'), 'save 缺 towerCleared');
});

test('applySaveToMemory 恢复 towerBest/towerStars/towerCleared', () => {
  assert.ok(code.includes('d.towerBest'), 'load 缺 d.towerBest');
  assert.ok(code.includes('d.towerStars'), 'load 缺 d.towerStars');
  assert.ok(code.includes('d.towerCleared'), 'load 缺 d.towerCleared');
});

test('doReset 清空 tower 状态', () => {
  assert.ok(code.includes('towerBest = 0'), 'reset 未清空 towerBest');
  assert.ok(code.includes('towerStars = 0'), 'reset 未清空 towerStars');
  assert.ok(code.includes('towerCleared = {}'), 'reset 未清空 towerCleared');
});

// ---- 门票逻辑 ----
test('门票成本随层数递增', () => {
  // 根据公式 (fIdx+1)*2：第1层=2, 第5层=10, 第10层=20
  assert.ok(code.includes('Math.floor((fIdx + 1) * 2)'), '门票公式不正确');
});

// ---- HTML UI ----
test('game.html 包含 panel-tower section', () => {
  const html = readFileSync(path.join(root, 'game.html'), 'utf8');
  assert.ok(html.includes('panel-tower'), 'HTML 缺 tower 面板容器');
  assert.ok(html.includes('id="towerBody"'), 'HTML 缺 towerBody div');
});
