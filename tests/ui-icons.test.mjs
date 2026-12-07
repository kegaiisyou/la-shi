import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const js = fs.readFileSync(new URL('../game.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../game.html', import.meta.url), 'utf8');

test('技能、任务、后勤统一使用图形徽章', () => {
  assert.match(js, /function uiBadge\(/);
  assert.match(js, /function skillBadge\(/);
  assert.match(js, /function taskBadge\(/);
  assert.match(js, /function backlineBadge\(/);
  assert.match(js, /'<div class="spd-skill">' \+ skillBadge/);
  assert.match(js, /'<div class="task-head">' \+ taskBadge/);
  assert.match(js, /task-main/);
  assert.match(js, /task-meta/);
  assert.match(js, /bag-name/);
  assert.match(js, /data-bag-filter/);
  assert.match(js, /SKINS.forEach\(function \(sk\)/);
  assert.match(js, /craft-desc/);
});

test('任务不再依赖零散的物品位图或星形兜底作为图标', () => {
  assert.doesNotMatch(js, /class="task-ico">' \+ t\.icon/);
  assert.doesNotMatch(js, /class="task-ico">' \+ \(t\.icon \|\| ICONS\.star\)/);
});

test('装备空槽也有部位图形，不再是纯文字格子', () => {
  assert.match(js, /weapon: ICONS\.sword/);
  assert.match(js, /head: ICONS\.helmet/);
  assert.match(js, /shoes: ICONS\.boot/);
  assert.match(js, /amulet: ICONS\.amulet/);
});

test('新手引导整卡居中、箭头尾巴可对准目标中心，且不压行动队列', () => {
  assert.match(html, /\.guide-card \{[^}]*left: 50%/s);
  assert.match(html, /\.guide-card\.on \{ transform: translate\(-50%, 0\)/);
  assert.match(html, /--tail/);
  assert.match(html, /body\.tut-on \.queue-dock/);
  assert.match(html, /\.ui-badge\.tone-/);
});


test('容器按五个阶段切换场景氛围，且不改 UI 卡片', () => {
  assert.match(js, /function sceneForVessel\(i\)/);
  assert.match(js, /function applyScene\(force\)/);
  assert.match(js, /applyScene\(\);/);
  assert.match(html, /#game\.scene-0/);
  assert.match(html, /#game\.scene-4/);
  assert.match(html, /\.scene-glow/);
  assert.match(html, /--sc-glow/);
});

test('装备栏只负责穿脱与属性对比，强化移到背包和制作台', () => {
  const equipFn = js.slice(js.indexOf('function renderEquipPanel'), js.indexOf('function equipPopHtml'));
  assert.doesNotMatch(equipFn, /data-eup/);
  const popFn = js.slice(js.indexOf('function equipPopHtml'), js.indexOf("$('equipBody').addEventListener"));
  assert.doesNotMatch(popFn, /data-eup/);
  assert.match(js, /强化 1 级/);
  assert.match(js, /function craftUpgradeHtml/);
  assert.match(js, /data-bagpop-up/);
  assert.match(js, /eq-tile eq-pos-/);
  assert.match(js, /tone-/);
  assert.match(html, /\.eq-doll-map/);
  assert.match(html, /\.eq-info/);
  assert.match(js, /eq-pos-/);
  assert.match(js, /eq-pos-sets/);
  assert.match(js, /eq-pos-boost/);
  assert.match(js, /eq-pos-skill/);
  assert.match(html, /\.eq-tile\.tone-atk/);
});

test('便灵选择顶部可直接卸下，不需要滑到底部', () => {
  const pick = js.slice(js.indexOf('if (spiritPick)'), js.indexOf('if (equipSlot)'));
  assert.match(pick, /spirit-pick-head/);
  assert.match(pick, /data-spirit-off/);
  assert.match(html, /\.spirit-grid/);
});

test('强化一次只升一级，并先展示材料与增益', () => {
  assert.match(js, /function openEquipUp\(/);
  assert.match(js, /data-eum-confirm/);
  assert.match(js, /强化 1 级/);
  const upFn = js.slice(js.indexOf('function craftUpgradeHtml'), js.indexOf('function renderCraftPanel'));
  assert.doesNotMatch(upFn, /全部强化|一键/);
  assert.match(html, /\.eum-card/);
  assert.match(html, /\.equip-up-mask/);
});
