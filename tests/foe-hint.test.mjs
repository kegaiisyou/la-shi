import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

function block(start, end, label) {
  const a = code.indexOf(start);
  assert.ok(a >= 0, `找不到起点 ${label}`);
  const b = code.indexOf(end, a);
  assert.ok(b > a, `找不到终点 ${label}`);
  return code.slice(a, b);
}

test('FOE_TRAITS 全部 12 类都有 hint，且指向可执行的套装/预设/药水', () => {
  const seg = block('var FOE_TRAITS = {', '\n  var FOE_SEQ', 'FOE_TRAITS');
  const entries = [...seg.matchAll(/^\s{4}([a-z]+):\s*\{[^\n]*hint:'([^']*)'/gm)];
  const keys = entries.map(m => m[1]);
  for (const k of ['bulwark','assassin','aegis','drain','regen','thorns','enrage','poison','guard','boss','crown']) {
    assert.ok(keys.includes(k), `机制 ${k} 缺 hint`);
  }
  // 每类实质机制（非 none）的 hint 都要给出具体对策，而非空话
  for (const [, k, hint] of entries) {
    if (k === 'none') continue;
    assert.ok(hint.length >= 12, `${k} 的 hint 太短，没有可执行建议：${hint}`);
    assert.match(hint, /套装|药水|净化|保命|冻结|灼烧|真伤|爆发|龙息|蓄力|自动用药|轮回|撑血/, `${k} 的 hint 未指向具体手段：${hint}`);
  }
  // 此前完全缺对策的三类必须补上具体建议
  const byKey = Object.fromEntries(entries.map(m => [m[1], m[2]]));
  assert.match(byKey.bulwark, /真伤|龙息|蓄力|爆发/);
  assert.match(byKey.assassin, /保命|冻结|撑血|爆发/);
  assert.match(byKey.drain, /爆发|灼烧|中毒|攻速/);
  assert.match(byKey.poison, /净化|毒免疫/);
});

test('对策提示和已有 proc 引擎 / 自动用药预设联动（用词对齐，不是孤立文案）', () => {
  const seg = block('var FOE_TRAITS = {', '\n  var FOE_SEQ', 'FOE_TRAITS');
  assert.match(seg, /毒免疫套装/, '中毒对策应指向 poisonImmune proc 的玩家用词');
  assert.match(seg, /自动用药开/, '中毒/反伤对策应指向 autoPotion 净化预设');
  assert.match(seg, /轮回/, '塔冠对策应指向轮回进阶，和 towerFloorRuntime 联动');
});

test('foeTraitBadge 同时渲染标签与 hint，三处展示点统一生效', () => {
  const fn = block('function foeTraitBadge(t) {', '\n  var equipped', 'foeTraitBadge');
  assert.match(fn, /var tr = FOE_TRAITS\[t\]/);
  assert.match(fn, /tr\.hint \? '<div class="foe-hint">' \+ esc\(tr\.hint\) \+ '<\/div>' : ''/, '未渲染 hint');
  assert.match(fn, /'<span class="foe-trait">' \+ esc\(tr\.label\) \+ '<\/span>' \+ hint/, '标签与 hint 未一起返回');
  // 三处展示点都调用 foeTraitBadge，一处改全生效
  const calls = code.match(/foeTraitBadge\(/g) || [];
  assert.ok(calls.length >= 4, `foeTraitBadge 调用点过少：${calls.length}（定义1 + 群怪/单体/塔层3）`);
});

test('样式层：foe-hint 有独立可辨识样式，且塔层列表允许换行', () => {
  assert.match(html, /\.foe-hint\s*\{[^}]*color:/, '缺 foe-hint 样式');
  assert.match(html, /\.foe-hint\s*\{[^}]*border-left:/, 'foe-hint 应与红色机制标签视觉区分');
  assert.match(html, /\.tw-row \.foe-hint\s*\{[^}]*white-space:\s*normal/, '塔层列表 hint 应允许换行，避免撑破');
});
