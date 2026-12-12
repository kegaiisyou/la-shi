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

test('配方等级锁统一进 recipeUnlocked，不再只靠 craftTimes 隐式挡', () => {
  const f = sliceFn(code, 'recipeUnlocked', 'function recipeLockReason');
  assert.ok(f.includes('if (r.lvNeed && lv < r.lvNeed) return false;'), '未把 lvNeed 纳入解锁判定');
  const times = sliceFn(code, 'craftTimes', 'var CRAFT_Q_MAX');
  assert.ok(times.includes('if (r.lvNeed && lv < r.lvNeed) return 0;'), 'craftTimes 原有防线被删（双保险应保留）');
});

test('修复科技名显示：recipeLockReason 用 techById 而不是 recipeById', () => {
  const f = sliceFn(code, 'recipeLockReason', 'function migrateRecipeGates');
  assert.ok(f.includes('var t = techById(r.tech);'), '未用 techById 查科技');
  assert.ok(f.includes("(t ? t.name : r.tech)"), '未回退到科技名');
  assert.ok(!f.includes('recipeById(r.tech)'), '仍在用配方表查科技 id');
});

test('锁定原因覆盖科技/大类/等级/梯度四种，且等级写明当前等级', () => {
  const f = sliceFn(code, 'recipeLockReason', 'function migrateRecipeGates');
  assert.ok(f.includes('需先研究「'), '缺科技前置原因');
  assert.ok(f.includes("return 'Lv.' + ALCH_LV + ' 开放炼金'"), '缺炼金开放原因');
  assert.ok(f.includes("return 'Lv.' + SYSTEM_LV.cook + ' 开放烹饪'"), '缺烹饪开放原因');
  assert.ok(f.includes("'需角色 Lv.' + r.lvNeed + '（当前 Lv.' + lv + '）'"), '等级原因未写明当前等级');
  assert.ok(f.includes("'需先做出「' + g.preName + '」'"), '缺梯度原因');
});

test('科技卡片提前写明「研究后制作需 Lv.X」', () => {
  const hint = sliceFn(code, 'techAfterHint', 'function techCardHtml');
  assert.ok(hint.includes("if (!t || techUnlocked(t.id)) return ''"), '已解锁仍弹提示');
  assert.ok(hint.includes('r.tech !== t.id'), '未关联科技与配方');
  assert.ok(hint.includes('if (!minLv || r.lvNeed < minLv) minLv = r.lvNeed;'), '未取最低可用等级');
  assert.ok(hint.includes('minLv > lv'), '等级已达标仍提示');
  assert.ok(hint.includes('研究后 · 制作需 Lv.'), '缺提示文案');
  const card = sliceFn(code, 'techCardHtml', 'function techGroupCards');
  assert.ok(card.includes("(busy ? '' : techAfterHint(t))"), '进行中/已入队未抑制提示');
  assert.ok(html.includes('.tech-need.after-tip'), '缺 after-tip 样式');
});

test('制作卡片统一 locked：禁用、灰化、隐藏自动按钮、不误报缺料', () => {
  const render = sliceFn(code, 'renderCraftPanel', 'var researchChoiceId');
  assert.ok(render.includes("var lockTip = recipeLockReason(r), locked = !!lockTip;"), '未算统一锁定态');
  assert.ok(render.includes('if (locked) can = false;'), '锁定态未禁写');
  assert.ok(render.includes("(locked ? ' gate-locked' : '')"), '锁定态未灰化');
  assert.ok(render.includes('if (!making && !locked) {'), '锁定态仍显示缺料');
  assert.ok(render.includes("locked ? '<span class=\"craft-making\">尚未解锁</span>'"), '锁定态缺替代文案');
  assert.ok(render.includes("(locked && !making ? '<div class=\"craft-lock\">"), '未显示锁定原因');
  assert.ok(render.includes("(locked || making ? '' : '<button type=\"button\" class=\"ghost\" data-craft-plan="), '未隐藏自动按钮');
});

test('自动制作计划与手动制作都走同一个解锁判定', () => {
  const plan = sliceFn(code, 'setCraftPlan', 'function cancelCraftPlan');
  assert.ok(plan.includes('if (!r || !recipeUnlocked(r))'), '计划未校验解锁');
  assert.ok(plan.includes('toast(r ? recipeLockReason(r)'), '等级不足未给明确提示');
  const pump = sliceFn(code, 'pumpCraftPlan', 'function coopRowOps');
  assert.ok(pump.includes('if (!r || !recipeUnlocked(r))'), '计划泵未校验解锁');
  assert.ok(pump.includes('var can = craftTimes(r);'), '计划泵仍按可做次数执行');
});

test('取证：科技树无等级门槛，而配方普遍带 lvNeed（错位来源）', () => {
  const techDef = code.slice(code.indexOf('var BASE_TECH_NODES'), code.indexOf('/* 旧版科技'));
  assert.ok(!techDef.includes('lvNeed:') && !techDef.includes('lv:'), '科技节点出现了等级门槛（与结论不符）');
  assert.ok(code.includes("if (t.req && !techUnlocked(t.req))"), 'techLockReason 仍应只查前置与余额');
  const recipes = code.slice(code.indexOf('var RECIPES = ['), code.indexOf('var RECIPE_TIERS'));
  const n = (recipes.match(/lvNeed:/g) || []).length;
  assert.ok(n > 40, '配方等级门槛样本不足，实测 ' + n);
  assert.ok(recipes.includes('lvNeed: 16') && recipes.includes('lvNeed: 41'), '等级区间不符');
});
