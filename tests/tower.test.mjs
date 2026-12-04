import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');

// ---- 基础数据完整性 ----
test('TOWER_FLOORS 至少 11 层（基础 4 场地 + 新增探索区）', () => {
  const m = code.match(/var TOWER_FLOORS = \[(.*?)\];/s);
  assert.ok(m, 'TOWER_FLOORS not found');
  // 数大括号对来估算条目数量（粗略）
  const content = m[1];
  const count = (content.match(/name:'/g) || []).length;
  assert.ok(count >= 11, '至少应有 11 只敌人数据，实际 ' + count);
});

test('存在 Boss 与精英标记', () => {
  const m = code.match(/var TOWER_FLOORS = \[(.*?)\];/s);
  assert.ok(m, 'TOWER_FLOORS not found');
  assert.ok(/boss:\s*true/.test(m[1]), '缺少 Boss 标记');
  assert.ok(/elite:\s*true/.test(m[1]), '缺少精英标记');
  assert.ok(/arena:/.test(m[1]), '缺少场地字段 arena');
});

test('新物品 shards 与 essence 已在 BAG_ITEMS 中', () => {
  assert.ok(code.includes("id: 'shards'"), '缺少 shards 物品');
  assert.ok(code.includes("id: 'essence'"), '缺少 essence 物品');
});

test('战斗不再需要科技准入', () => {
  assert.ok(!code.includes("id: 'tower1'"), 'tower1 准入科技应已移除');
  assert.ok(!code.includes("need: 'tower1'"), '战斗面板不应有科技门槛');
});

// ---- 函数存在性 ----
test('towerEnter / battleTick / renderTowerPanel 等核心函数已定义', () => {
  for (const fn of ['towerEnter', 'battleTick', 'battleWin', 'battleLose', 
                     'closeTowerBattle', 'getTowerTicketCost', 'renderTowerPanel']) {
    assert.ok(new RegExp(`function ${fn}\\s*\\(`).test(code), `缺少函数 ${fn}`);
  }
});

test('PANELS 中包含 tower 面板项且无门槛', () => {
  assert.ok(code.includes("id: 'tower'"), 'PANELS 缺 tower 项');
});

test('场地解锁只需打赢前一场地任意一只', () => {
  const m = code.match(/function arenaUnlocked[\s\S]*?\n  }/);
  assert.ok(m, '缺少 arenaUnlocked');
  assert.ok(/towerCleared\[i\)/.test(m[0]) || /towerCleared\[i\]/.test(m[0]), '应按 towerCleared 判定');
  assert.ok(/return true/.test(m[0]));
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
  // 1 + floor(fIdx / 4)：第1层=1, 第5层=2, 第9层=3，30 层最高 8
  assert.ok(code.includes('1 + Math.floor(fIdx / 4)'), '门票公式不正确');
});

test('挑战塔是独立楼层表，且所有层都是精英', () => {
  const m = code.match(/var TOWER_CLIMB = \(function \(\) \{(.*?)return out;\n  \}\)\(\);$/ms);
  assert.ok(m, '缺少 TOWER_CLIMB 楼层生成');
  assert.ok(m[1].includes('elite: true'), '塔层必须全是精英');
  assert.ok(m[1].includes("nm: '守卫 · '"), '每 3 层要有一个守卫');
});

// ---- HTML UI ----
test('game.html 包含 panel-tower section', () => {
  const html = readFileSync(path.join(root, 'game.html'), 'utf8');
  assert.ok(html.includes('panel-tower'), 'HTML 缺 tower 面板容器');
  assert.ok(html.includes('id="towerBody"'), 'HTML 缺 towerBody div');
});
