import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');

// 与 game.js 保持一致的参考实现（用于数值推演）
const need = (n) => Math.round(10 * Math.pow(n, 1.7));
const oldNeed = (n) => 10 * n * n;

test('升级曲线改为 1.7 次方：前期更快，且对任意等级老存档都不掉级', () => {
  assert.match(code, /function need\(n\) \{ return Math\.round\(10 \* Math\.pow\(n, 1\.7\)\); \}/);
  // 新需求始终 ≤ 旧需求：老玩家 bag 换算后等级只升不降
  for (let n = 1; n <= 90; n++) {
    assert.ok(need(n) <= oldNeed(n), `Lv.${n} 新需求 ${need(n)} 不应超过旧需求 ${oldNeed(n)}`);
  }
  // 起点不变、单调递增、增量平滑（不出现跳变）
  assert.equal(need(1), 10);
  for (let n = 2; n <= 90; n++) assert.ok(need(n) > need(n - 1), `Lv.${n} 需求应递增`);
  for (let n = 2; n <= 90; n++) {
    const inc = need(n) - need(n - 1);
    const prev = need(n - 1) - need(n - 2);
    assert.ok(inc >= prev && inc - prev <= 12, `Lv.${n} 增量应平滑递增`);
  }
  // 1-20 级总门槛从 4000 降到约 1628，新手前 20 级明显加快
  assert.ok(need(20) < 2000, `Lv.20 需求 ${need(20)} 应显著低于旧值 4000`);
});

test('解锁表每 2 级一个新系统，填平 Lv.12–15 空窗', () => {
  assert.match(code, /var SYSTEM_LV = \{ equip: 3, craft: 5, spirit: 7, wish: 10, rank: 11, alch: 13, cook: 15, tower: 17, coop: 9 \};/);
  assert.match(code, /var ALCH_LV = 13;/);
  assert.match(code, /var RANK_UNLOCK_LV = 11;/);
  // 引导依赖装备 Lv.3 / 制作 Lv.5 保持低位
  const sys = { equip: 3, craft: 5, spirit: 7, wish: 10, rank: 11, alch: 13, cook: 15, tower: 17 };
  assert.equal(sys.equip, 3);
  assert.equal(sys.craft, 5);
  // 12–20 段：13/15/17 各有解锁，相邻解锁间隔 ≤3 级
  const late = [11, 13, 15, 17].sort((a, b) => a - b);
  for (let i = 1; i < late.length; i++) {
    assert.ok(late[i] - late[i - 1] <= 2, `解锁间隔 ${late[i] - late[i - 1]} 应 ≤2 级`);
  }
  // 顺带：tower/cook 解锁判断确实走 SYSTEM_LV
  assert.match(code, /function cookOpen\(\) \{ return lv >= SYSTEM_LV\.cook; \}/);
  assert.match(code, /lv < SYSTEM_LV\.tower/);
});

test('炼金/烹饪首个配方门槛与系统解锁级对齐，开面板即有东西可做', () => {
  const lines = code.split('\n');
  const lvOf = (line) => Number((line.match(/lvNeed:\s*(\d+)/) || [])[1]);
  const idOf = (line) => (line.match(/id:\s*'([^']+)'/) || [])[1];
  const alchLines = lines.filter((l) => /\balch:\s*true/.test(l) && /lvNeed:/.test(l));
  const cookLines = lines.filter((l) => /\bcook:\s*true/.test(l) && /lvNeed:/.test(l));
  const candy = alchLines.find((l) => l.includes("id: 'alch_candy'"));
  const tea = cookLines.find((l) => l.includes("id: 'cook_tea'"));
  assert.ok(candy, '应有 alch_candy 配方');
  assert.ok(tea, '应有 cook_tea 配方');
  assert.equal(lvOf(candy), 13, '炼金首个配方应 Lv.13 可做');
  assert.equal(lvOf(tea), 15, '烹饪首个配方应 Lv.15 可做');
  // 所有炼金/烹饪配方门槛不低于其系统解锁级
  for (const l of alchLines) assert.ok(lvOf(l) >= 13, `${idOf(l)} 炼金门槛 ${lvOf(l)} 不应低于 13`);
  for (const l of cookLines) assert.ok(lvOf(l) >= 15, `${idOf(l)} 烹饪门槛 ${lvOf(l)} 不应低于 15`);
});

test('升级跨过解锁线时批量提示，且排行榜仍触发云同步', () => {
  assert.match(code, /function unlockNotices\(oldLv, newLv\)/);
  assert.match(code, /var crossed = unlockNotices\(oldLv, newLv\)/);
  assert.match(code, /toast\('新解锁 · ' \+ crossed\.join\('、'\)\)/);
  assert.match(code, /crossed\.indexOf\('排行榜'\) >= 0\) syncBagToCloud\(\)/);
  // 提示表覆盖全部渐进解锁系统
  for (const name of ['装备', '制作', '便灵', '联机', '结伴抽卡', '排行榜', '炼金', '烹饪', '挑战塔']) {
    assert.ok(code.includes(`name: '${name}'`), `解锁提示表应含 ${name}`);
  }
});
