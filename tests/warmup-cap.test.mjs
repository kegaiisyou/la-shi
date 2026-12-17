// 入门研究「开窍」必须给真实作用：容器永久 +2；判定/显示/裁剪三处一致
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const js = readFileSync(path.join(process.cwd(), 'game.js'), 'utf8');

function slice(src, from, to) {
  const i = src.indexOf(from);
  assert.ok(i >= 0, '缺 ' + from);
  const j = to ? src.indexOf(to, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 800);
}

test('开窍有真实收益：vesselCap 在解锁后给容器 +2', () => {
  const f = slice(js, 'function vesselCap(v)', 'function vesselIndex');
  assert.ok(f.includes('return base + (tech.warmup ? WARMUP_CAP_BONUS : 0);'),
    'vesselCap 未按 warmup 解锁状态加容量');
  assert.match(js, /var WARMUP_CAP_BONUS = 2;/, '加成值应为 2 坨');
  // 用 vm 真跑一遍：未解锁=基准、解锁=基准+2
  const ctx = { tech: {}, WARMUP_CAP_BONUS: 2, currentVessel: () => ({ cap: 5 }) };
  vm.createContext(ctx);
  vm.runInContext(f + '\nthis.__cap = vesselCap;', ctx);
  assert.equal(ctx.__cap(), 5, '未解锁开窍时不应加容量');
  ctx.tech.warmup = true;
  assert.equal(ctx.__cap(), 7, '解锁开窍后容器应 +2');
});

test('满桶/溢出/自动冲水/显示全都走 vesselCap，不出现「显示 7 却 5 坨判满」', () => {
  const js2 = js;
  assert.ok(js2.includes('var full = toilet >= vesselCap();'), '便灵满桶显示未走派生容量');
  assert.ok(js2.includes('if (spiritAutoFlushLv() && toilet >= vesselCap()) maybeAutoFlush();'), '自动冲水未走派生容量');
  assert.ok(js2.includes('var cap = vesselCap();'), '挤压溢出判定未走派生容量');
  assert.ok(js2.includes('if (toilet >= vesselCap()) {'), '满桶提示/按住溢出未走派生容量');
  assert.ok(js2.includes('var wasFull = n >= vesselCap(oldVessel);'), '冲水堵点判定未走派生容量');
  assert.ok(js2.includes('fmt(vesselCap())'), '面板容量显示未走派生容量');
  assert.ok(js2.includes('fmt(vesselCap(v))'), '统计面板容量显示未走派生容量');
  assert.ok(js2.includes('vesselCap: vesselCap()'), '原型钩子容量未按派生值上报');
  // 不应残留会误判的裸基准容量（只留裁剪宽松上限 + 科技描述基准）
  const bare = js2.match(/currentVessel\(\)\.cap/g) || [];
  assert.ok(bare.length <= 3, '仍有过多裸 currentVessel().cap 判定点，可能漏改');
});

test('读档裁剪用宽松上限 cap+2，避免 tech 加载晚于裁剪误删开窍多装的坨', () => {
  const hits = (js.match(/currentVessel\(\)\.cap \+ WARMUP_CAP_BONUS/g) || []).length;
  assert.ok(hits >= 3, '读档/云端合并/修复三处裁剪都应用宽松上限 cap+2，实际 ' + hits);
});

test('开窍科技描述与引导文案说明真实收益，不再只说「尝尝研究滋味」', () => {
  const warm = slice(js, "{ id: 'warmup'", "cost: 1, dur: 2, group: 'squeeze' }");
  assert.match(warm, /容器永久多装 2 坨/, '科技描述未写真实收益');
  assert.ok(js.includes('容器永久 +2 坨，下一项「双份挤压」已解锁'), '完成提示未写真实收益');
  assert.ok(js.includes('研究完容器永久多装 2 坨'), '新手引导未写真实收益');
});
