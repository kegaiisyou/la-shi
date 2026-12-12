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
  return j > i ? src.slice(i, j) : src.slice(i, i + 4000);
}

/* 用真实 EQUIP_SETS / EQUIP_ITEMS 定义取证，不照抄数值 */
function equipData() {
  const lines = code.split('\n');
  const a = lines.findIndex(l => l.includes('var EQUIP_SETS = ['));
  const b = lines.findIndex(l => l.includes('var SET_PROC = {'));
  assert.ok(a >= 0 && b > a, '未定位装备定义区');
  const ctx = { itemPic: x => x, ICONS: {}, console };
  vm.createContext(ctx);
  vm.runInContext(lines.slice(a, b).join('\n'), ctx);
  return ctx;
}
function curve(lv) {
  const p = [[1, 0.027], [10, 0.083], [30, 0.217], [50, 0.4], [70, 0.667], [90, 1]];
  lv = Math.max(1, Math.min(90, lv));
  for (let i = 1; i < p.length; i++) {
    if (lv <= p[i][0]) {
      const u = p[i - 1], v = p[i], t = (lv - u[0]) / (v[0] - u[0]);
      return u[1] + (v[1] - u[1]) * t;
    }
  }
  return 1;
}
function power(ctx, it, lv) {
  const set = ctx.EQUIP_SETS.find(s => s.id === it.set);
  const base = (set && set.slots && set.slots[it.slot]) || {}, m = curve(lv);
  return (base.hp || 0) * 0.02 * m + (base.atk || 0) * m + (base.def || 0) * 0.8 * m +
    (base.magic || 0) * 0.8 * m + (base.mana || 0) * 0.1 * m +
    (base.crit || 0) * 8 * m + (base.spd || 0) * 2 * m;
}

test('取证：need=100 档掉落装确实普遍弱于新手套（数值倒挂）', () => {
  const ctx = equipData();
  const starter = ctx.EQUIP_ITEMS.filter(i => i.set === 'starter');
  const drops = ctx.EQUIP_ITEMS.filter(i => !i.craftOnly);
  const low = drops.filter(i => (i.need || 0) === 100);
  assert.ok(low.length >= 10, '低档掉落样本不足');
  const avg = low.reduce((s, i) => {
    const cur = starter.find(x => x.slot === i.slot);
    return s + (power(ctx, i, 1) - power(ctx, cur, 1));
  }, 0) / low.length;
  assert.ok(avg < -1, '低档装平均强度应显著低于新手套，实测 ' + avg.toFixed(2));
  const high = drops.filter(i => (i.need || 0) === 800);
  const avgHigh = high.reduce((s, i) => {
    const cur = starter.find(x => x.slot === i.slot);
    return s + (power(ctx, i, 1) - power(ctx, cur, 1));
  }, 0) / high.length;
  assert.ok(avgHigh > avg + 2, '高档装应明显强于低档装');
});

test('掉落档位随层数单调增长且封顶 800', () => {
  const f = sliceFn(code, 'equipDropCap', 'function equipDropPick');
  assert.ok(f.includes("Math.max(100, Math.min(800, 100 + Math.floor(f * 7)))"), '档位公式被改');
  const cap = fi => Math.max(100, Math.min(800, 100 + Math.floor(Math.max(0, fi) * 7)));
  assert.equal(cap(0), 100);
  assert.equal(cap(100), 800);
  assert.equal(cap(999), 800);
  for (let i = 1; i <= 100; i++) assert.ok(cap(i) >= cap(i - 1), '档位非单调');
});

test('掉落只从未拥有且当前档位内的装备里选，优先比当前穿戴更强', () => {
  const f = sliceFn(code, 'equipDropPick', 'function equipSalvageInfo');
  assert.ok(f.includes('if (bagCount(id) > 0) return;'), '未排除已拥有装备');
  assert.ok(f.includes('(it.need || 0) > cap'), '未用 need 开放档位');
  assert.ok(f.includes('equipDropCap(fi)'), '未取当前档位');
  assert.ok(f.includes('gain: pw - (cur ? equipPower(cur, equipLvOf(cur.id)) : 0)'), '未算与当前穿戴差值');
  assert.ok(f.includes('if (ua !== ub) return ua ? -1 : 1;'), '未优先「比当前强」');
  assert.ok(f.includes('if (b.need !== a.need) return b.need - a.need;'), '同优先级未取高档');
});

test('塔层掉落改走 equipDropPick，不再按数组下标取模', () => {
  const i = code.indexOf('挑战塔掉落装备：按当前层开放档位');
  assert.ok(i >= 0, '缺掉落说明');
  const seg = code.slice(i, i + 500);
  assert.ok(seg.includes('equipDropPick(fi)'), '未调用分档选择');
  assert.ok(!seg.includes('dropStart'), '仍在用取模起点');
});

test('grantEquip 提示带档位，掉落不再只报名字', () => {
  const f = sliceFn(code, 'grantEquip', 'function equipPower');
  assert.ok(f.includes("'（第 ' + (it.need || 100) + ' 档）'"), '提示缺档位');
});

test('equipPower 只用于掉落/对比，不混入战斗结算', () => {
  const bonus = sliceFn(code, 'equipBonus', 'function equipUpgrade');
  assert.ok(!bonus.includes('equipPower('), 'equipPower 漏进战斗结算');
  const p = sliceFn(code, 'equipPower', 'function equipDropCap');
  assert.ok(p.includes('st.hp * 0.02 + st.atk'), '强度公式被改');
});

test('分解入口保护：穿戴中、新手套、唯一件、无核心套装都不可分解', () => {
  const f = sliceFn(code, 'equipSalvageInfo', 'function equipSalvage');
  assert.ok(f.includes('var free = bagShowCount(id);'), '未用可分解余量');
  assert.ok(f.includes('if (free <= 0'), '未排除穿戴中/唯一件');
  assert.ok(f.includes('STARTER_SET.indexOf(id) >= 0 || id === STARTER_WEAPON'), '未保护新手套');
  assert.ok(f.includes('if (!set || !set.core) return null;'), '未校验套装核心');
  assert.ok(f.includes('Math.round((it.need || 100) / 100) * 2'), '回报未随档位递增');
});

test('分解需二次确认，成功后扣装备、给核心并清强化记录', () => {
  const f = sliceFn(code, 'equipSalvage', 'function equipVerdict');
  assert.ok(f.includes("askConfirm('分解装备'"), '缺二次确认');
  assert.ok(f.includes('if (gearLocked())'), '未避让战斗锁装备');
  assert.ok(f.includes('takeItem(id, 1);'), '未扣装备');
  assert.ok(f.includes('addItem(cur.core, cur.n);'), '未给强化核心');
  assert.ok(f.includes('if (bagCount(id) <= 0) delete equipLv[id];'), '未清残留强化等级');
  assert.ok(f.includes('renderCraftPanel()'), '未刷新强化页');
});

test('背包弹层显示强弱结论与换装差值，并挂上分解按钮', () => {
  const pop = sliceFn(code, 'bagPopHtml', 'function renderBagPanel');
  assert.ok(pop.includes('equipVerdict(d.id)'), '缺强弱结论');
  assert.ok(pop.includes('equipDeltaText(dIt)'), '缺换装差值');
  assert.ok(pop.includes('equipSetDesc(d.id)'), '缺套装说明');
  assert.ok(pop.includes('data-bagpop-salv='), '缺分解按钮');
  assert.ok(pop.includes('+ cmp +'), '对比块未插入弹层');
  const bind = code.slice(code.indexOf("bind('[data-bagpop-salv]'"), code.indexOf("bind('[data-bagpop-use]'"));
  assert.ok(bind.includes('equipSalvage('), '分解按钮未绑定');
  assert.ok(html.includes('.bag-pop-btn.salvage') && html.includes('.bag-pop-cmp'), '缺分解/对比 CSS');
});

test('低档弱装有明确出路：分解文案指向制作台强化页', () => {
  assert.ok(code.includes('强化核心用于制作台「强化」页升级同套装装备'), '缺去向说明');
  assert.ok(code.includes('比当前稍弱 · 可分解换强化材料'), '弱装未给建议');
});
