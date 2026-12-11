import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

// 抽取 SET_PROC 对象在做动态断言（用 node 求值，隔离于游戏闭包）
function extractSetProc() {
  const start = code.indexOf('var SET_PROC = {');
  const end = code.indexOf('function battleFoes', start);
  assert.ok(start >= 0 && end > start, 'SET_PROC 定义存在');
  const src = code.slice(start, end).replace(/^var SET_PROC\s*=\s*/, '').trim().replace(/;$/, '');
  return Function('return ' + src)();
}
const SET_PROC = extractSetProc();

// ---- 数据完整性：38 套全覆盖，机制类型合法 ----
test('SET_PROC 覆盖全部 38 套装备（5 基础 + 23 os + 10 uni）', () => {
  const ids = Object.keys(SET_PROC);
  assert.equal(ids.length, 38, '应有 38 套 proc 定义，实际 ' + ids.length);
  const base = ['starter', 'compress', 'gold', 'leech', 'tissue'];
  base.forEach(id => assert.ok(SET_PROC[id], '缺基础套 ' + id));
  const osCount = ids.filter(id => id.startsWith('os_')).length;
  const uniCount = ids.filter(id => id.indexOf('uni_') === 0).length;
  assert.equal(osCount, 23, 'os 套应 23 套，实际 ' + osCount);
  assert.equal(uniCount, 10, 'uni 套应 10 套，实际 ' + uniCount);
});

test('每套 proc 都有合法类型、件数阈值与展示文案', () => {
  const TYPES = ['regen', 'shield', 'coinRain', 'trueDmg', 'dragonBreath',
                 'lastStand', 'freeze', 'chain', 'critNext', 'burn', 'loot', 'poisonImmune'];
  Object.entries(SET_PROC).forEach(([id, pr]) => {
    assert.ok(TYPES.includes(pr.t), id + ' 机制类型 ' + pr.t + ' 未实现');
    assert.ok(pr.n >= 1 && pr.n <= 5, id + ' 件数阈值非法');
    assert.ok(pr.v > 0, id + ' 强度必须为正');
    assert.ok(typeof pr.label === 'string' && pr.label.length > 2, id + ' 缺展示文案');
  });
});

test('loot 机制必须有掉落物品，poisonImmune 强度为 1', () => {
  assert.equal(SET_PROC.uni_bookworm.t, 'loot');
  assert.ok(SET_PROC.uni_bookworm.item, 'loot 缺 item');
  assert.equal(SET_PROC.uni_flower.t, 'poisonImmune');
  assert.equal(SET_PROC.uni_flower.v, 1);
});

test('低血保命机制每场仅一次，数值保守不超过 25% 最大生命', () => {
  Object.entries(SET_PROC).filter(([, pr]) => pr.t === 'lastStand').forEach(([id, pr]) => {
    assert.ok(pr.v <= 0.25, id + ' 保命回复过高');
  });
  assert.ok(/function procLastStand\(b\)[\s\S]{0,180}procLastUsed/.test(code), 'lastStand 应有每场一次守卫');
});

// ---- 引擎函数存在性 ----
test('proc 引擎核心函数全部定义', () => {
  ['battleFoes', 'foesAllDead', 'procInit', 'procBeforeStrike', 'procAfterStrike',
   'procAbsorb', 'procRegen', 'procLastStand', 'procTurnEnd', 'procFrozen', 'procLoot'
  ].forEach(fn => assert.ok(new RegExp(`function ${fn}\\s*\\(`).test(code), '缺函数 ' + fn));
});

test('equipBonus 收集满件套装的 proc，同类取最大值', () => {
  const m = code.match(/var pr = SET_PROC\[set\.id\];[\s\S]*?res\.procLabels\.push/);
  assert.ok(m, 'equipBonus 未接入 SET_PROC');
  assert.ok(/count >= pr\.n/.test(m[0]), '应按件数阈值激活');
  assert.ok(/Math\.max\(res\.procs\[pr\.t\] \|\| 0, pr\.v\)/.test(m[0]), '同类 proc 应取最大值不叠加');
});

// ---- 战斗循环接入 ----
test('两个战斗 tick 都接入了 proc（出手/受击/回合末/保命）', () => {
  function sliceFn(sig, nextName) {
    const a = code.indexOf('function ' + sig);
    const z = code.indexOf('function ' + nextName, a);
    assert.ok(a >= 0 && z > a, '缺函数 ' + sig);
    return code.slice(a, z);
  }
  const segments = [
    ['组队', sliceFn('battleGroupTick(b) {', 'battleTick')],
    ['单敌', sliceFn('battleTick() {', 'battleWin')]
  ];
  for (const [label, seg] of segments) {
    assert.ok(/procAfterStrike\(/.test(seg), label + ' 缺出手后 proc');
    assert.ok(/procTurnEnd\(/.test(seg), label + ' 缺回合末 proc');
    assert.ok(/procAbsorb\(/.test(seg), label + ' 缺护盾吸收');
    assert.ok(/procRegen\(/.test(seg), label + ' 缺受击回复');
    assert.ok(/procLastStand\(/.test(seg), label + ' 缺保命判定');
    assert.ok(/procFrozen\(/.test(seg), label + ' 缺冻结判定');
  }
});

test('暴击必中机制接入出手判定', () => {
  const m = code.match(/function battlePlayerStrike\(b, def\) \{[\s\S]*?\n  \}/);
  assert.ok(m, '缺 battlePlayerStrike');
  assert.ok(/procBeforeStrike\(b\)/.test(m[0]), '出手前未蓄力');
  assert.ok(/b\.procForceCrit/.test(m[0]), '暴击必中未接入');
});

test('战斗胜利结算掉落 proc', () => {
  assert.ok(/procLoot\(b\); battleWin\(\)/.test(code), '击杀时应结算 loot');
});

test('中毒免疫接入组队战斗', () => {
  assert.ok(/es\.t === 'poison' && !b\.procs\.poisonImmune/.test(code), '中毒免疫未接入');
});

// ---- 三处战斗初始化接入 ----
test('两处活跃战斗入口都初始化 proc', () => {
  const inits = (code.match(/procInit\((towerBattle|_ebField)[^)]*\)/g) || []);
  assert.ok(inits.length >= 2, '应有至少两处 procInit 调用，实际 ' + inits.length);
});

// ---- UI 展示 ----
test('图鉴与装备面板展示独特机制', () => {
  assert.ok(/setbook-proc/.test(code), '图鉴缺 proc 展示');
  assert.ok(/eqi-proc/.test(code), '装备面板缺 proc 展示');
  assert.ok(/\.setbook-proc/.test(readFileSync(path.join(root, 'game.html'), 'utf8')), '图鉴 proc 缺样式');
});
