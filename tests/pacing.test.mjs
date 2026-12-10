import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');

// 与 game.js 保持一致的参考实现（用于数值推演）
const need = (n) => Math.round(14 * Math.pow(n, 1.7));
const oldNeed = (n) => 10 * n * n;

test('升级曲线 14×n^1.7：平滑递增、Lv20 门槛 2280，节奏较旧平方放缓', () => {
  assert.match(code, /function need\(n\) \{ return Math\.round\(14 \* Math\.pow\(n, 1\.7\)\); \}/);
  // 起点抬到 14，前期放缓；对中高等级仍低于旧平方曲线
  assert.equal(need(1), 14);
  for (let n = 4; n <= 90; n++) {
    assert.ok(need(n) <= oldNeed(n), `Lv.${n} 需求 ${need(n)} 不应超过旧平方 ${oldNeed(n)}`);
  }
  for (let n = 2; n <= 90; n++) assert.ok(need(n) > need(n - 1), `Lv.${n} 需求应递增`);
  for (let n = 2; n <= 90; n++) {
    const inc = need(n) - need(n - 1);
    const prev = need(n - 1) - need(n - 2);
    assert.ok(inc >= prev && inc - prev <= 18, `Lv.${n} 增量应平滑递增`);
  }
  // Lv20 门槛从 1628 提到 2280，全解锁节奏放缓约 40%
  assert.equal(need(20), 2280);
  assert.ok(need(20) > 2000 && need(20) < 2600, `Lv.20 需求 ${need(20)} 应在 2000-2600 之间`);
});

test('解锁表：三件套低位，社交/深度系统从 Lv10 起每 2 级一个，无扎堆', () => {
  assert.match(code, /var SYSTEM_LV = \{ equip: 3, craft: 5, spirit: 7, wish: 10, coop: 12, rank: 14, alch: 16, cook: 18, tower: 20 \};/);
  assert.match(code, /var ALCH_LV = 16;/);
  assert.match(code, /var RANK_UNLOCK_LV = 14;/);
  // 引导依赖装备 Lv.3 / 制作 Lv.5 保持低位
  const sys = { equip: 3, craft: 5, spirit: 7, wish: 10, coop: 12, rank: 14, alch: 16, cook: 18, tower: 20 };
  assert.equal(sys.equip, 3);
  assert.equal(sys.craft, 5);
  // 三件套 3/5/7 之后，从 Lv10 起相邻解锁间隔均为 2 级，彻底消除原 Lv9/10/11 三连
  assert.equal(sys.spirit, 7);
  assert.equal(sys.wish, 10);
  const late = [10, 12, 14, 16, 18, 20];
  for (let i = 1; i < late.length; i++) {
    assert.ok(late[i] - late[i - 1] === 2, `解锁间隔 ${late[i] - late[i - 1]} 应恰好为 2 级`);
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
  assert.equal(lvOf(candy), 16, '炼金首个配方应 Lv.16 可做');
  assert.equal(lvOf(tea), 18, '烹饪首个配方应 Lv.18 可做');
  // 所有炼金/烹饪配方门槛不低于其系统解锁级
  for (const l of alchLines) assert.ok(lvOf(l) >= 16, `${idOf(l)} 炼金门槛 ${lvOf(l)} 不应低于 16`);
  for (const l of cookLines) assert.ok(lvOf(l) >= 18, `${idOf(l)} 烹饪门槛 ${lvOf(l)} 不应低于 18`);
  // 全局配方门槛不越界
  for (const l of lines.filter((x) => /lvNeed:/.test(x))) {
    assert.ok(lvOf(l) <= 90, `${idOf(l)} 门槛 ${lvOf(l)} 不应超过满级 90`);
  }
});

test('升级跨过解锁线时批量提示，提示顺序按等级排列，且排行榜仍触发云同步', () => {
  assert.match(code, /function unlockNotices\(oldLv, newLv\)/);
  assert.match(code, /var crossed = unlockNotices\(oldLv, newLv\)/);
  assert.match(code, /toast\('新解锁 · ' \+ crossed\.join\('、'\)\)/);
  assert.match(code, /crossed\.indexOf\('排行榜'\) >= 0\) syncBagToCloud\(\)/);
  // 提示表覆盖全部渐进解锁系统
  for (const name of ['装备', '制作', '便灵', '联机', '结伴抽卡', '排行榜', '炼金', '烹饪', '挑战塔']) {
    assert.ok(code.includes(`name: '${name}'`), `解锁提示表应含 ${name}`);
  }
  // 提示表按解锁等级升序：wish(10) 应在 coop(12) 之前
  const block = code.split('var UNLOCK_LABELS = [')[1].split('];')[0];
  const wishIdx = block.indexOf("name: '结伴抽卡'");
  const coopIdx = block.indexOf("name: '联机'");
  assert.ok(wishIdx >= 0 && coopIdx >= 0 && wishIdx < coopIdx, '结伴抽卡(10) 应排在联机(12) 之前');
});
