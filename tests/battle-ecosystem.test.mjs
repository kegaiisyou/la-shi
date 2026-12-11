import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

function block(startText, endMarker, label) {
  const a = code.indexOf(startText);
  assert.notEqual(a, -1, `找不到 ${label}`);
  const z = code.indexOf(endMarker, a);
  assert.notEqual(z, -1, `找不到 ${label} 结束位置`);
  return code.slice(a, z);
}

/* ---------- 1. 机制怪物定义 ---------- */

test('FOE_TRAITS 覆盖 11 种机制且护盾/回血以 atk 为基准', () => {
  const seg = block('var FOE_TRAITS = {', '\n  var FOE_SEQ', 'FOE_TRAITS');
  const keys = [...seg.matchAll(/^\s{4}([a-z]+):\s*\{/gm)].map(m => m[1]);
  for (const k of ['none','bulwark','assassin','aegis','drain','regen','thorns','enrage','poison','guard','boss','crown']) {
    assert.ok(keys.includes(k), `缺机制 ${k}`);
  }
  // 护盾/回血机制必须是数值系数（乘 atk），不能是最大生命百分比
  const engine = block('function foeTraitInit(e) {', '\n  function foeMaxHp', 'foeTraitInit');
  assert.match(engine, /e\.foeAegis = t\.aegis \? Math\.max\(1, Math\.round\(e\.atk \* t\.aegis\)\)/);
  assert.match(engine, /e\.foeRegen = t\.regen \? Math\.max\(1, Math\.round\(e\.atk \* t\.regen\)\)/);
  assert.doesNotMatch(engine, /e\.maxHp \* t\.(aegis|regen)/, '护盾/回血不得按最大生命百分比，否则后段形成无解墙');
});

test('traitForFloor：前 9 层教学、100 层塔冠、每 10 层守卫', () => {
  const seg = block('function traitForFloor(i) {', '\n  /* 挑战塔难度', 'traitForFloor');
  const sandbox = { FOE_SEQ: ['bulwark','aegis','assassin','regen','thorns','drain','enrage','poison','bulwark','aegis'] };
  vm.runInNewContext(seg + '\nglobalThis.__f = traitForFloor;', sandbox);
  const f = sandbox.__f;
  for (let i = 0; i < 9; i++) assert.equal(f(i), 'none', `第 ${i+1} 层应为纯数值教学期`);
  assert.equal(f(99), 'crown', '100 层为塔冠');
  assert.equal(f(9), 'guard'); assert.equal(f(29), 'guard');
  assert.equal(f(69), 'boss'); assert.equal(f(89), 'boss');
  assert.notEqual(f(10), 'none', '第 11 层起必须有机制怪');
});

/* ---------- 2. 塔层难度曲线 ---------- */

test('塔层曲线：前 30 层收紧、70 层起高压、100 层塔冠门槛', () => {
  assert.match(code, /var TOWER_HI_FROM = 70, TOWER_HI_HP = 0\.2, TOWER_HI_ATK = 0\.1,/);
  assert.match(code, /TOWER_CROWN_HP = 1\.35, TOWER_CROWN_ATK = 1\.18, TOWER_RB_PER = 0\.10/);
  const seg = block('TOWER_CLIMB.forEach(function (fl, i) {', '\n  /* 运行时副本', 'TOWER_CLIMB 曲线');
  assert.match(seg, /var hp = 120 \+ 0\.075 \* i \* i \* i, atk = 8 \+ 0\.08 \* i \* i/, '起始血/攻抬高，收紧前 30 层');
  assert.match(seg, /if \(i >= TOWER_HI_FROM\)/);
  assert.match(seg, /hp \*= 1 \+ TOWER_HI_HP \* t \* t/);
  assert.match(seg, /if \(i === 99\) \{ hp \*= TOWER_CROWN_HP; atk \*= TOWER_CROWN_ATK; \}/);
  assert.match(seg, /fl\.trait = traitForFloor\(i\)/);
  assert.match(seg, /if \(tr\.hpMul\) fl\.hp = Math\.round\(fl\.hp \* tr\.hpMul\)/);
});

test('轮回补偿：塔层运行时按转生次数增强，且记录 baseHp/baseAtk', () => {
  const seg = block('function towerFloorRuntime(i) {', '\n  function towerFloorAt', 'towerFloorRuntime');
  assert.match(seg, /var k = 1 \+ RB\.n \* TOWER_RB_PER/);
  assert.match(seg, /c\.baseHp = c\.hp; c\.baseAtk = c\.atk/);
  assert.match(code, /towerFloorRuntime\(/, '运行时副本必须被实际调用');
});

test('曲线数值推演：单调递增且第 100 层为全局峰值', () => {
  const SC = { hp: 1.55, atk: 1.42, def: 1.30 };
  const HI_FROM = 70, HI_HP = 0.2, HI_ATK = 0.1, CROWN_HP = 1.35, CROWN_ATK = 1.18;
  const cols = { hp: [], atk: [] };
  for (let i = 0; i < 100; i++) {
    let hp = 120 + 0.075 * i ** 3, atk = 8 + 0.08 * i ** 2;
    if (i >= HI_FROM) {
      const t = (i - HI_FROM) / (99 - HI_FROM);
      hp *= 1 + HI_HP * t * t; atk *= 1 + HI_ATK * t * t;
    }
    if (i === 99) { hp *= CROWN_HP; atk *= CROWN_ATK; }
    cols.hp.push(Math.round(hp * SC.hp)); cols.atk.push(Math.round(atk * SC.atk));
  }
  for (let i = 1; i < 100; i++) {
    assert.ok(cols.hp[i] >= cols.hp[i-1], `第 ${i+1} 层血量不应低于前一层`);
    assert.ok(cols.atk[i] >= cols.atk[i-1], `第 ${i+1} 层攻击不应低于前一层`);
  }
  assert.equal(cols.hp[99], Math.max(...cols.hp));
  assert.equal(cols.atk[99], Math.max(...cols.atk));
  assert.ok(cols.hp[0] >= 120, '第 1 层比旧曲线(40)更硬，前 30 层不再是白给');
});

/* ---------- 3. 机制接入两份战斗循环 ---------- */

test('两份战斗循环都接入机制怪与自动用药', () => {
  const g = block('function battleGroupTick(b) {', '\n  function battleTick(', 'battleGroupTick');
  const s = block('function battleTick() {', '\n  function battleWin', 'battleTick');
  for (const [label, seg] of [['组队', g], ['单敌', s]]) {
    assert.match(seg, /foeShieldRefresh\(b\)/, `${label} 缺护盾刷新`);
    assert.match(seg, /autoPotionTick\(b\)/, `${label} 缺自动用药`);
    assert.match(seg, /foeShieldAbsorb\(/, `${label} 缺护盾吸收`);
    assert.match(seg, /foeRegenTick\(/, `${label} 缺怪物回血`);
    assert.match(seg, /foeEnrageAtk\(/, `${label} 缺半血狂暴`);
    assert.match(seg, /foeThornsTick\(|foeDrainTick\(/, `${label} 缺吸血/反伤结算`);
  }
});

test('战斗面板展示机制标签，图鉴可查', () => {
  assert.match(code, /function foeTraitBadge\(/);
  assert.match(code, /foeTraitBadge\(t\.trait\)/);
  assert.match(code, /foeTraitBadge\(e\.trait\)/);
  assert.match(code, /foeTraitBadge\(fl\.trait\)/, '塔层列表也要标注机制');
  assert.match(html, /\.foe-trait/);
});

/* ---------- 4. 自动用药预设 ---------- */

test('autoPotion 归一化：字段齐全且 hpAt 钳制在 15%~95%', () => {
  const seg = block('function autoPotionFrom(v) {', '\n  var equipLv', 'autoPotionFrom');
  const sandbox = { numOf: Number };
  vm.runInNewContext(seg + '\nglobalThis.__f = autoPotionFrom;', sandbox);
  const f = sandbox.__f;
  const d = f(null);
  assert.equal(d.on, false); assert.equal(d.hpAt, 0.55);
  assert.equal(d.cleanse, true); assert.equal(d.mana, true); assert.equal(d.buff, true);
  assert.equal(f({ hpAt: 5 }).hpAt, 0.95);
  assert.equal(f({ hpAt: -1 }).hpAt, 0.15);
  assert.equal(f({ on:true, cleanse:false, mana:false, buff:false }).on, true);
  assert.equal(f({ on:true, cleanse:false }).cleanse, false);
});

test('autoPotionTick：按战况触发且有 silent 模式不刷 toast', () => {
  const seg = block('function autoPotionTick(b) {', '\n  function useBagItem', 'autoPotionTick');
  assert.match(seg, /if \(!autoPotion\.on \|\| !b \|\| b\.ended\) return/);
  assert.match(seg, /\['potion1', 'potion2'\]/);
  for (const k of ['cleanse','mana','heal','atk','guard']) assert.match(seg, new RegExp(`kind === '${k}'|kind === 'atk' \\|\\| kind === 'guard'`));
  assert.match(seg, /usePotionItem\(id, true, b\)/, '自动用药必须走 silent 参数并传入当前战场');
  assert.match(code, /function usePotionItem\(id, silent, battle\)/);
  assert.match(code, /if \(!silent\) \{ renderTowerPanel\(\)/);
});

test('autoPotion 持久化链路：本地档/云合并/云加载/已知键/自愈/重置', () => {
  assert.match(code, /autoPotion = autoPotionFrom\(o\.autoPotion\)/, '本地读档');
  assert.match(code, /out\.autoPotion = autoPotionFrom\(/, '云合并');
  assert.match(code, /autoPotion = autoPotionFrom\(d\.autoPotion\)/, '云加载');
  assert.match(code, /'food','consumables','autoPotion','craftPlan'/, 'SAVE_KNOWN_KEYS');
  assert.match(code, /d\.autoPotion = autoPotionFrom\(null\); fixes\.push\('autoPotion'\)/, '自愈兜底');
  assert.match(code, /autoPotion: autoPotion,/, '写档字段');
  assert.match(code, /autoPotion = autoPotionFrom\(null\);/, '重置');
});

test('自动用药预设 UI 开关与样式齐备', () => {
  assert.match(code, /function autoPotionHtml\(\)/);
  assert.match(code, /data-auto-toggle="1"/);
  assert.match(code, /data-auto-hp="'/);
  assert.match(code, /data-auto-flag="'/);
  for (const k of ['data-auto-toggle','data-auto-hp','data-auto-flag']) {
    assert.match(code, new RegExp(`closest\\('\\[${k}\\]'\\)`), `缺 ${k} 事件委托`);
  }
  assert.match(html, /\.arx-toggle\.on/);
  assert.match(html, /\.arx-chip\.on/);
});

/* ---------- 5. 经济闭环：消耗品产出通道 ---------- */

test('TRAIT_DROP：每种机制怪都有对应克制药水且物品真实存在', () => {
  const seg = block('var TRAIT_DROP = {', '\n  function battleConsumableDrop', 'TRAIT_DROP');
  const pairs = [...seg.matchAll(/([a-z]+):'([a-z0-9_]+)'/g)];
  const traits = pairs.map(m => m[1]), ids = pairs.map(m => m[2]);
  assert.equal(traits.length, 11, 'TRAIT_DROP 应覆盖 11 种机制');
  for (const k of ['bulwark','aegis','assassin','regen','thorns','drain','enrage','poison','guard','boss','crown']) {
    assert.ok(traits.includes(k), `缺机制的克制药水映射: ${k}`);
  }
  for (const id of new Set(ids)) {
    assert.match(code, new RegExp(`\\{ id: '${id}', name:`), `${id} 不在 BAG_ITEMS 中`);
  }
});

test('battleConsumableDrop：首通必给、重复刷只小概率、分段守卫给料理', () => {
  const seg = block('function battleConsumableDrop(b, firstClear) {', '\n  function battleWin', 'battleConsumableDrop');
  assert.match(seg, /if \(firstClear \|\| b\.explore\) got\.push\(tid\)/);
  assert.match(seg, /else if \(Math\.random\(\) < 0\.25\)/, '重复刷需有防通胀阈值');
  assert.match(seg, /got\.push\(fi >= 60 \? 'dish_crown' : \(fi >= 30 \? 'dish_ember' : 'dish_noodle'\)\)/);
  assert.match(code, /var firstClear = !b\.explore/);
  assert.match(code, /var consumDrops = battleConsumableDrop\(b, firstClear\)/);
  assert.match(code, /consumDrops\.length\) \{[\s\S]{0,200}b\.log\.push\('战利品/);
});
