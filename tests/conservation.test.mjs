import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(path.join(root, 'game.js'), 'utf8');

function recipe(id) {
  const start = src.indexOf(`{ id: '${id}'`);
  assert.notEqual(start, -1, `game.js 中找不到配方 ${id}`);
  const end = src.indexOf('}', start);
  const text = src.slice(start, end + 1);
  const cost = Number(text.match(/\bcost:\s*(\d+)/)?.[1]);
  const out = Number(text.match(/\bout:\s*(\d+)/)?.[1]);
  const mat = Number(text.match(/mat:\s*\{[^}]*compressed:\s*(\d+)/)?.[1] || 0);
  assert(Number.isFinite(cost) && Number.isFinite(out), `配方 ${id} 数值解析失败: ${text}`);
  return { cost, out, mat };
}

test('残渣回收产出为 50，而不是会盈利的 80', () => {
  const recycle = recipe('recycle');
  assert.equal(recycle.out, 50);
  assert.equal(recycle.mat, 10);
});

test('初级压缩 → 残渣回收必须净损耗', () => {
  const compressed = recipe('compressed');
  const recycle = recipe('recycle');
  for (let n = 1; n <= 20; n++) {
    const rawIn = compressed.cost * recycle.mat * n;
    const rawOut = recycle.out * n;
    assert(rawOut < rawIn, `初级压缩第 ${n} 组出现正收益: ${rawIn} → ${rawOut}`);
  }
});

test('高压压缩 → 残渣回收必须净损耗，禁止无限刷材料', () => {
  const compressed3 = recipe('compressed3');
  const recycle = recipe('recycle');
  for (let n = 1; n <= 20; n++) {
    const rawIn = compressed3.cost * n;
    const gotCompressed = compressed3.out * n;
    const rawOut = Math.floor(gotCompressed / recycle.mat) * recycle.out;
    assert(rawOut < rawIn, `高压压缩第 ${n} 组出现正收益: ${rawIn} → ${rawOut}`);
  }
});

function lineAt(prefix, label) {
  const start = src.indexOf(prefix);
  assert.notEqual(start, -1, `game.js 中找不到 ${label}`);
  const end = src.indexOf('\n', start);
  return src.slice(start, end < 0 ? undefined : end);
}

function blockAt(startText, endMarker, label) {
  const start = src.indexOf(startText);
  assert.notEqual(start, -1, `game.js 中找不到 ${label}`);
  const end = src.indexOf(endMarker, start);
  assert.notEqual(end, -1, `game.js 中找不到 ${label} 的结束位置`);
  return src.slice(start, end);
}

function loadMergeSave() {
  const code = [
    lineAt('var RES_MAX =', 'RES_MAX'),
    lineAt('function clampInt(', 'clampInt'),
    lineAt('function numOf(', 'numOf'),
    lineAt('var EVENT_LOG_MAX =', 'EVENT_LOG_MAX'),
    blockAt('function normalizeEventLog(', '\n  function normalizeOfflineReports', 'normalizeEventLog'),
    blockAt('function normalizeOfflineReports(', '\n  function mergeRecordLists', 'normalizeOfflineReports'),
    blockAt('function mergeRecordLists(', '\n  function eventPush', 'mergeRecordLists'),
    blockAt('function mergeMap(', '\n  function mergeSave', 'mergeMap'),
    blockAt('function autoPotionFrom(', '\n  var equipLv', 'autoPotionFrom'),
    blockAt('function todayKey() {', '\n  function freshDaily', 'todayKey'),
    /* .119 回归礼包：mergeSave 依赖档位查询，测试里注入等价桩（只用到 id/min） */
    'var RETURN_TIERS = [{id:"r14",min:14},{id:"r7",min:7},{id:"r2",min:2}];',
    'function returnTierById(id) { var t = null; RETURN_TIERS.forEach(function (x) { if (x.id === id) t = x; }); return t; }',
    /* .121 节庆：mergeSave 现在合并 wk/fst 档期，沙箱补上基线键列表与档期键桩 */
    'var WEEK_BASE_KEYS = ["craft","battle","exploreKills","bossRepeat","towerBest","wish"];',
    'var FEST_BASE_KEYS = WEEK_BASE_KEYS.slice();',
    blockAt('function mergeSave(local, remote) {', '\n  function applySaveToMemory', 'mergeSave'),
    'globalThis.__mergeSave = mergeSave;'
  ].join('\n');
  const sandbox = {};
  vm.runInNewContext(code, sandbox);
  return sandbox.__mergeSave;
}

test('云存档合并：旧本地档不能恢复云端已消耗的便便', () => {
  const merge = loadMergeSave();
  const local = { rev: 2, updatedAt: 1000, bag: 100, rawPoop: 100, vesselLevel: 1, tech: {}, items: {} };
  const remote = {
    rev: 9, updatedAt: 2000, bag: 100, rawPoop: 20, vesselLevel: 1,
    tech: { compress1: true },
    items: {},
    res: { earned: 100, spent: 80, itemEarned: {}, itemSpent: {} }
  };
  const merged = merge(local, remote);
  assert.equal(merged.rawPoop, 20, '旧本地 100 坨不能把已花的 80 坨带回来');
  assert.equal(merged.res.spent, 80);
  assert.equal(merged.tech.compress1, true, '科技仍取并集');
  assert.equal(merged.bag, 100, '累计分数不能被回退');
});

test('云存档合并：配置跟随最新主档，进度仍取并集', () => {
  const merge = loadMergeSave();
  const local = { rev: 5, updatedAt: 9999, bag: 120, autoOn: true, tech: { b: true }, items: {} };
  const remote = { rev: 10, updatedAt: 3000, bag: 100, autoOn: false, tech: { a: true }, items: {} };
  const merged = merge(local, remote);
  assert.equal(merged.autoOn, false, '配置跟 rev 更高的云端主档，不跟 wall clock');
  assert.equal(merged.bag, 120, '分数仍取大');
  assert.deepEqual(Object.keys(merged.tech).sort(), ['a', 'b'], '科技仍取并集');
});

test('云存档合并：旧本地物品档不能恢复已消耗物品', () => {
  const merge = loadMergeSave();
  const local = { rev: 3, updatedAt: 1000, bag: 50, rawPoop: 0, items: { compressed: 10 } };
  const remote = {
    rev: 7, updatedAt: 2000, bag: 50, rawPoop: 0,
    items: { compressed: 2 },
    res: { earned: 0, spent: 0, itemEarned: { compressed: 12 }, itemSpent: { compressed: 10 } }
  };
  const merged = merge(local, remote);
  assert.equal(merged.items.compressed, 2, '旧本地 10 个不能恢复已消耗的 10 个压缩便便');
  assert.equal(merged.res.itemSpent.compressed, 10);
});

function loadClogChance() {
  const code = [
    lineAt('function cfgNum(', 'cfgNum'),
    blockAt('function clogChance(auto) {', '\n  /* 背包物品', 'clogChance'),
    'var CLOG = { FULL_CHANCE: 0.4, FULL_CHANCE_UNCLOG: 0.12, AUTO_CHANCE: 0.08, AUTO_CHANCE_UNCLOG: 0.02 };',
    'var tech = {};',
    'function techUnlocked(id) { return !!tech[id]; }',
    'globalThis.__clogChance = clogChance; globalThis.__tech = tech;'
  ].join('\n');
  const sandbox = {};
  vm.runInNewContext(code, sandbox);
  return { chance: sandbox.__clogChance, tech: sandbox.__tech };
}

test('自动冲水：堵点概率低于手动，疏通科技对两者都生效', () => {
  const { chance, tech } = loadClogChance();
  assert.equal(chance(false), 0.4);
  assert.equal(chance(true), 0.08, '自动冲水不能和手动一样经常堵');
  tech.unclog1 = true;
  assert.equal(chance(false), 0.12);
  assert.equal(chance(true), 0.02, '疏通科技必须继续作用于自动冲水');
  assert.match(src, /var allowClog = CLOG\.FULL_ONLY === false \|\| wasFull;/, '自动冲水不能再被 !auto 排除在堵点判定之外');
  assert.match(src, /clogChance\(!!auto\)/, '堵点概率必须按是否自动冲水选择');
});

test('配置里存在自动冲水专用堵点概率', () => {
  const cfgSrc = readFileSync(path.join(root, 'config.v3.js'), 'utf8');
  assert.match(cfgSrc, /AUTO_CHANCE:\s*0\.08/);
  assert.match(cfgSrc, /AUTO_CHANCE_UNCLOG:\s*0\.02/);
});

test('每日任务改为核心循环，且不再全科技自动达标', () => {
  const cfgSrc = readFileSync(path.join(root, 'config.v3.js'), 'utf8');
  ['CRAFT', 'FULL_FLUSH', 'COMBO', 'AUTO_FLUSH'].forEach(k => assert.match(cfgSrc, new RegExp(`${k}:`)));
  assert.doesNotMatch(cfgSrc, /FLUSH:\s*\{ goal: 3/);
  assert.match(src, /craft: 0, fullFlush: 0, combo: 0, autoFlush: 0/);
  assert.match(src, /daily\.craft \+= j\.n/);
  assert.match(src, /if \(wasFull\) daily\.fullFlush \+= 1/);
  assert.match(src, /daily\.combo = Math\.max\(daily\.combo, combo\)/);
  assert.match(src, /daily\.autoFlush \+= 1/);
  assert(!src.includes('daily.tech = Math.max(daily.tech, techGoal)'), '不能再靠全科技解锁白拿任务奖励');
});

test('自动制作计划只在入队时扣料，停止不退料、不重复扣料', () => {
  const pump = blockAt('function pumpCraftPlan() {', '\n  function queueRowHtml', 'pumpCraftPlan');
  assert.match(pump, /if \(r\.cost\) takeRaw\(r\.cost \* n\);/);
  assert.match(pump, /Object\.keys\(r\.mat \|\| \{\}\)\.forEach\(function \(id\) \{ takeItem\(id, r\.mat\[id\] \* n\); \}\);/);
  assert.match(pump, /craftPlan\.left = clampInt\(craftPlan\.left - n, 0, CRAFT_PLAN_MAX\)/);
  assert.match(pump, /actionQueue\.push\(\{ k: 'craft'[\s\S]*?plan: true \}\)/);
  assert.doesNotMatch(pump, /addRaw\(|addItem\(/, '泵送阶段不能凭空产出材料');
  const cancel = blockAt('function cancelCraftPlan() {', '\n  function pumpCraftPlan', 'cancelCraftPlan');
  assert.match(cancel, /craftPlan = freshCraftPlan\(\)/);
  assert.doesNotMatch(cancel, /addRaw\(|addItem\(|takeRaw\(|takeItem\(/, '停止计划不能退还或再次扣除已入队材料');
});
