import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');
function sliceFn(src, name, next) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, '缺函数 ' + name);
  const j = next ? src.indexOf(next, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 4000);
}

test('梯度分档覆盖风味/药水/料理/专属装备四条链', () => {
  const i = code.indexOf('var RECIPE_TIERS = {');
  const j = code.indexOf('var RECIPE_GATE', i);
  const defs = code.slice(i, j);
  ['flavor', 'potion', 'cook', 'unique'].forEach(k => {
    assert.ok(defs.includes(k + ': ['), '缺梯度链 ' + k);
  });
  assert.ok(defs.includes("'alch_candy'") && defs.includes("'alch_void'"), '风味链缺首尾');
  assert.ok(defs.includes("'potion_heal'") && defs.includes("'brew_ultimate'"), '药水链缺首尾');
  assert.ok(defs.includes("'cook_tea'") && defs.includes("'cook_ultimate'"), '料理链缺首尾');
});

test('每档前若干个为敲门砖无前置，后续指向前 stride 个', () => {
  const f = sliceFn(code, 'buildRecipeGates', 'function gateFlag');
  assert.ok(f.includes('if (i < stride) continue;'), '敲门砖未免前置');
  assert.ok(f.includes('var pre = ids[i - stride]'), '前置未指向前 stride 个');
  assert.ok(f.includes("markChain(RECIPE_TIERS.flavor, 'flavor', 2)"), '风味 stride 错误');
  assert.ok(f.includes("markChain(RECIPE_TIERS.potion, 'potion', 3)"), '药水 stride 错误');
});

test('前置完成态用 made_ 前缀存 recipeFlags，不污染科技命名空间', () => {
  const f = sliceFn(code, 'gateFlag', 'function recipeGate');
  assert.ok(f.includes("return 'made_' + pre;"), '前置标记缺 made_ 前缀');
  const done = sliceFn(code, 'gateDone', 'function recipeUnlocked');
  assert.ok(done.includes('recipeFlags[gateFlag(g.pre)]'), '未用 recipeFlags 存前置完成态');
});

test('recipeUnlocked 综合判定科技/大类/梯度前置', () => {
  const f = sliceFn(code, 'recipeUnlocked', 'function recipeLockReason');
  assert.ok(f.includes('if (!techUnlocked(r.tech)) return false;'), '未校验科技');
  assert.ok(f.includes('return !g || gateDone(g);'), '未校验梯度前置');
});

test('recipeLockReason 给出可读原因：前置做出某配方', () => {
  const f = sliceFn(code, 'recipeLockReason', 'function migrateRecipeGates');
  assert.ok(f.includes("return '需先做出「' + g.preName + '」';"), '缺前置可读原因');
  assert.ok(f.includes('需先研究「'), '缺科技可读原因');
});

test('老档一次性补正：只点亮等级已达标档位，绝不锁回老配方', () => {
  const f = sliceFn(code, 'migrateRecipeGates', 'function craftDur');
  assert.ok(f.includes('(preR.lvNeed || 0) <= lv'), '未按等级判断补正');
  assert.ok(f.includes('techUnlocked(preR.tech)'), '补正未校验科技');
  assert.ok(f.includes('recipeFlags[gateFlag(g.pre)] = true;'), '未点亮前置');
  assert.ok(f.includes('if (!g || recipeFlags[gateFlag(g.pre)]) return;'), '未跳过已点亮的');
});

test('rgmV 版本号保证补正只跑一次，两处存档恢复都接了', () => {
  assert.ok(/ach: achClaimed, wk: weekly,[^\\n]*rgmV: 1,/.test(code), '存档未写 rgmV 标记');
  assert.ok(code.includes('if (o && !o.rgmV) migrateRecipeGates();'), '本地老档未补正');
  assert.ok(code.includes('if (d && !d.rgmV) migrateRecipeGates();'), '云端老档未补正');
});

test('做出配方即点亮前置，三个制作入口都做梯度校验', () => {
  const done = sliceFn(code, 'craftJobDone', 'function setCraftPlan');
  assert.ok(done.includes("recipeFlags[gateFlag(j.rid)] = true;"), '制作完成未点亮前置');
  // 手动 / 自动计划 / 计划泵三处
  assert.ok(code.includes('if (!recipeUnlocked(r)) { toast(recipeLockReason(r)); renderCraftPanel(); return; }'), '手动入口未拦梯度');
  assert.ok(code.includes("toast(r ? recipeLockReason(r) : '该制作尚未解锁'); return false;"), '自动计划入口未拦梯度');
  assert.ok(code.includes('craftPlan = freshCraftPlan();\n      return;'), '计划泵未清失效计划');
});

test('梯度锁定配方可见但禁用，且带锁定原因与样式', () => {
  const render = sliceFn(code, 'renderCraftPanel', 'var researchChoiceId');
  assert.ok(render.includes("var lockTip = recipeLockReason(r), locked = !!lockTip"), '卡片未算统一锁定态');
  assert.ok(render.includes("class=\"craft-lock\""), '缺锁定原因行');
  assert.ok(render.includes("(locked || making ? '' : '<button type=\"button\" class=\"ghost\" data-craft-plan="), '锁定配方未隐藏自动按钮');
  assert.ok(render.includes("(locked ? ' gate-locked' : '')"), '锁定卡片未套灰化样式');
  assert.ok(!render.includes('return techUnlocked(r.tech) &&'), '仍在隐藏未解锁配方');
  assert.ok(html.includes('.craft-card.gate-locked') && html.includes('.craft-lock'), '缺锁定 CSS');
});
