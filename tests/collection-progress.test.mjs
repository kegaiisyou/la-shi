import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

function sliceFn(src, name, next) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, '缺函数 ' + name);
  const j = next ? src.indexOf(next, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 6000);
}

/* 用真实 EQUIP_ITEMS 定义取证，不靠目测 */
function realEquipItems() {
  /* EQUIP_ITEMS 先声明 25 件，再用 push 追加 os_/uni_ 装备，必须整段执行才拿得到全量 */
  const s = code.indexOf('var EQUIP_SETS = [');
  const i = code.indexOf('var EQUIP_ITEMS = [', s);
  const j = code.indexOf('var EQUIP_DROPS', i);
  assert.ok(s >= 0 && i > s && j > i, '截取 EQUIP_ITEMS 构建区间失败');
  const ctx = { itemPic: () => '<i/>', ICONS: new Proxy({}, { get: () => '<svg/>' }) };
  vm.createContext(ctx);
  vm.runInContext(code.slice(s, j) + '\nthis.ITEMS = EQUIP_ITEMS;', ctx);
  return JSON.parse(JSON.stringify(ctx.ITEMS));
}

/* ---------- 装备：下一件从哪来 ---------- */

test('equipSourceText 按真实装备定义给出可执行的获取途径', () => {
  const items = realEquipItems();
  assert.ok(items.length >= 100, '装备定义数量异常 ' + items.length);
  const src = sliceFn(code, 'equipSourceText', 'function nextEquipGoal');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src + '\nthis.f = equipSourceText;', ctx);
  const byId = {};
  items.forEach(it => { byId[it.id] = it; });

  assert.equal(ctx.f(byId.n_weapon), '七日签到第 1 天', '新手套应写明签到');
  const craftLv = items.filter(it => it.craftOnly && it.need > 0)[0];
  assert.ok(craftLv, '缺 craftOnly 且带等级的装备');
  assert.equal(ctx.f(craftLv), '制作台打造 · 需 Lv.' + craftLv.need, '制作装应写明等级门槛');
  const drops = items.filter(it => !it.craftOnly && it.need >= 100);
  assert.ok(drops.length, '缺可掉落装备');
  const low = drops.filter(it => it.need === 100)[0];
  const high = drops.filter(it => it.need === 800)[0];
  assert.ok(low && high, '缺 100 / 800 档装备');
  assert.equal(ctx.f(low), '挑战塔第 0 层起掉落');
  assert.equal(ctx.f(high), '挑战塔第 100 层起掉落');
});

test('nextEquipGoal 按槽位顺序取第一件未拥有，集齐后返回 null', () => {
  const src = sliceFn(code, 'equipSourceText', 'function nextEquipGoal') + '\n' +
    sliceFn(code, 'nextEquipGoal', '/* 套装图鉴');
  let bag = {};
  const ctx = { bagCount: id => bag[id] || 0 };
  vm.createContext(ctx);
  vm.runInContext(src + '\nthis.f = nextEquipGoal;', ctx);
  const items = [
    { slot: 'weapon', id: 'w', name: '武器' },
    { slot: 'head', id: 'h', name: '头盔' }
  ];
  assert.equal(ctx.f(items).name, '武器');
  assert.equal(ctx.f(items).panel, 'tower', '掉落装应能直达挑战塔');
  bag.w = 1;
  assert.equal(ctx.f(items).name, '头盔');
  bag.h = 1;
  assert.equal(ctx.f(items), null, '集齐后不应再提示下一件');
  const crafts = [{ slot: 'weapon', id: 'c', name: '制作武器', set: 'compress', craftOnly: true, need: 16 }];
  assert.equal(ctx.f(crafts).panel, 'craft', '制作装应能直达制作台');
  const starters = [{ slot: 'weapon', id: 'n', name: '实习便勺', set: 'starter', craftOnly: true, need: 0 }];
  assert.equal(ctx.f(starters).panel, '', '新手套走签到页签，不应跳面板被智能落地带偏');
});

/* ---------- 便灵：下一只从哪来 ---------- */

test('nextSkinHint 给出剩余数量与可直送目标，集齐后不再提示抽取', () => {
  const i = code.indexOf('var SKIN_FREE_SOURCE');
  const j = code.indexOf('function renderGachaBox', i);
  assert.ok(i >= 0 && j > i, '缺便灵来源定义');
  const skins = [{ id: 'classic' }, { id: 'shades' }, { id: 'lava' }, { id: 'gold' }];
  let granted = {};
  const alias = { shades: '墨镜屎', lava: '岩浆屎' };
  const ctx = {
    SKINS: skins,
    unlocked: s => s.id === 'classic' || !!granted[s.id],
    skinById: id => skins.filter(s => s.id === id)[0] || { id },
    charName: id => alias[id] || id
  };
  vm.createContext(ctx);
  vm.runInContext(code.slice(i, j) + '\nthis.f = nextSkinHint;', ctx);

  let text = ctx.f();
  assert.ok(text.includes('还差 3 只'), '剩余数量不对：' + text);
  assert.ok(text.includes('结伴优先抽未拥有的'), '未写明抽卡优先未拥有');
  assert.ok(text.includes('可直送：墨镜屎 · 七日签到第 3 天 等 2 种'), '可直送提示不完整：' + text);
  granted = { shades: true, lava: true, gold: true };
  text = ctx.f();
  assert.equal(text, '全部便灵已收集 · 重复抽到转为共鸣');
});

/* ---------- 渲染与样式 ---------- */

test('便灵面板与套装图鉴渲染收集进度，分母改为动态统计', () => {
  const gacha = sliceFn(code, 'renderGachaBox', '/* 图鉴增量');
  assert.ok(gacha.includes("'<div class=\"gacha-next\">' + nextSkinHint() + '</div></div>'"),
    '结伴卡未渲染下一只提示');
  const book = sliceFn(code, 'equipBookHtml', 'function renderEquipPanel');
  assert.ok(book.includes('var goal = nextEquipGoal(items);'), '套装未取下一件');
  assert.ok(book.includes("下一件 · ' + goal.name"), '未显示下一件名称');
  assert.ok(book.includes("这套已集齐 ' + items.length + ' 件"), '集齐态缺失');
  assert.ok(book.includes('data-panel-go=') && book.includes('goal.panel'), '来源按钮未接面板跳转');
  assert.ok(book.includes("ownedAll + '/' + totalAll + ' 件"), '总数分母未动态化');
  assert.ok(!book.includes("ownedAll + '/115 件"), '旧硬编码分母仍存在（新增套装后会过时）');
  const panel = sliceFn(code, 'renderEquipPanel', '/* 装备快捷浮层');
  assert.ok(panel.includes('套装图鉴 · \' + EQUIP_SETS.filter'), '图鉴入口仍硬编码套数');
});

test('新增样式覆盖便灵提示与套装下一件，集齐态有区分色', () => {
  assert.ok(html.includes('.gacha-next {'), '缺便灵下一只样式');
  assert.ok(html.includes('.setbook-next {'), '缺套装下一件样式');
  assert.ok(html.includes('.setbook-next .next-go {'), '缺来源标签样式');
  assert.ok(html.includes('.setbook-next button.next-go:active {'), '缺按钮按压态');
  assert.ok(html.includes('.setbook-next.done {'), '缺集齐态样式');
});

test('版本号格式正确且不低于 .118 基线', () => {
  const m = code.match(/var LS_VER = '(\d{4}\.\d{1,2}\.\d{1,2}\.\d+)'/);
  assert.ok(m, '版本号缺失或格式不对');
  const cur = m[1].split('.').map(Number), base = [2026, 12, 9, 118];
  const cmp = cur.reduce((r, n, i) => r || n - base[i], 0);
  assert.ok(cmp >= 0, '版本号低于基线 ' + m[1]);
});
