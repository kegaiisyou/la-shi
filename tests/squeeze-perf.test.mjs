// .126 连挤掉帧 + 多坨同时掉落观感的回归锁定
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const root = process.cwd();
const js = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

function sliceFn(src, name, next) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, '缺函数 ' + name);
  const j = next ? src.indexOf(next, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 6000);
}

test('一次挤压只量一次几何：不再每坨都触发 getBoundingClientRect 强制回流', () => {
  assert.ok(js.includes('function pileGeo()'), '缺几何缓存函数');
  const spawn = sliceFn(js, 'spawnLandedPoop', 'function clearLanded');
  assert.ok(spawn.includes('var g = geo || pileGeo();'), 'spawnLandedPoop 未复用 geo');
  assert.ok(!spawn.includes('poop.getBoundingClientRect()'), '仍在内层读 rect');
  assert.ok(js.includes('var geo = pileGeo();'), 'burst 未预计算 geo');
  const restore = sliceFn(js, 'syncPile', '/* 刷新后把存档里的便池坨数原样摆回去');
  assert.ok(restore.includes('var geo = pileGeo();') && restore.includes(', geo, 0)'),
    '恢复存档的批量摆放也应复用一次几何');
});

test('多坨错峰发射：delay + waiting 暂停，飞行循环按序放行', () => {
  const spawn = sliceFn(js, 'spawnLandedPoop', 'function clearLanded');
  assert.match(spawn, /var delay = instant \? 0 : \(order \|\| 0\) \* 0\.09/, '未按顺序设置发射间隔');
  assert.ok(spawn.includes("(delay > 0 ? ' waiting' : '')"), '未给未发射的坨加 waiting');
  assert.ok(spawn.includes('delay: delay'), 'flyer 未携带 delay');
  const loop = js.slice(js.indexOf('/* 飞行屎：JS 驱动真抛物线位移'), js.indexOf('/* 震屏 */'));
  assert.match(loop, /if \(fl\.delay > 0\)[\s\S]{0,220}remove\('waiting'\)/, '飞行循环未处理 delay');
  assert.ok(html.includes('.landed-poop.waiting { opacity: 0; }'), '缺 waiting 隐藏样式');
  assert.ok(html.includes('animation-play-state: paused'), 'waiting 时弹射动画未暂停');
});

test('落点散开、抛物线高低有差异，避免多坨齐刷刷砸在一处', () => {
  const spawn = sliceFn(js, 'spawnLandedPoop', 'function clearLanded');
  assert.match(spawn, /\(Math\.random\(\) - \.5\) \* 0\.055/, '落点缺横向随机错位');
  assert.match(spawn, /\(Math\.random\(\) - \.5\) \* 8/, '落点缺纵向抖动');
  assert.match(spawn, /rise = 62 \+ Math\.random\(\) \* 46 \+ \(order \|\| 0\) \* 6/, '起跳高度未按序差异化');
});

test('落地坨常驻到冲水：不再淘汰旧坨，堆满后停止新建 DOM', () => {
  const spawn = sliceFn(js, 'spawnLandedPoop', 'function clearLanded');
  assert.ok(spawn.includes('if (landed.length >= PILE_MAX) return null;'),
    '堆满未停手，会把老坨挤掉');
  assert.ok(!spawn.includes('landed.shift()') && !spawn.includes("classList.add('gone')"),
    '仍在淘汰/淡出老坨，玩家没冲水也会看到坨消失');
  assert.ok(js.includes('var landed = [], flyers = [], PILE_MAX = 60;'), '视觉坨上限未放宽');
  assert.match(spawn, /Math\.max\(20, 46 - row \* 2\)/, '多层时尺寸未兜底，可能变负数');
  assert.match(spawn, /Math\.max\(6, ph - 24/, '高层落点未夹在便池内');
  assert.ok(js.includes("var target = Math.min(toilet, visualCap());"), 'syncPile 未读应有坨数');
  assert.ok(js.includes("pile.classList.contains('flushing')"), '冲水动画期间未阻止补坨');
  assert.ok(js.includes('syncPile();   /* 增量补坨，不再整堆清空重摆 */'),
    'applyAuto 仍在 clearLanded + restorePile 整堆重摆');
  assert.ok(html.includes('.landed-poop.landed, .landed-poop.instant { will-change: auto; }'),
    '落地后未释放合成层，静态坨多了会吃 GPU 内存');
});

test('syncPile 只增量补齐、不删除已有坨（vm 真跑）', () => {
  const src = sliceFn(js, 'syncPile', '/* 刷新后把存档里的便池坨数原样摆回去');
  const made = [];
  const ctx = {
    $: () => ({ classList: { contains: () => false } }),
    skinById: () => ({}), curSkin: 'classic', toilet: 5, visualCap: () => 5,
    landed: { length: 2 }, pileGeo: () => ({}),
    spawnLandedPoop: () => { made.push(1); }, Math, console
  };
  vm.createContext(ctx);
  vm.runInContext(src + '\nthis.__f = syncPile;', ctx);
  ctx.__f();
  assert.equal(made.length, 3, '应从已有 2 坨补到 5 坨');
  ctx.landed.length = 5; ctx.__f();
  assert.equal(made.length, 3, '已达标时不应重复创建');
  assert.ok(!src.includes('clearLanded'), 'syncPile 不应清空整堆');
});

test('落地后摘掉飞行 SVG、instant 坨不生成 SVG（常驻节点不白养）', () => {
  const spawn = sliceFn(js, 'spawnLandedPoop', 'function clearLanded');
  assert.match(spawn, /\(instant \? '' : cachedLandedMarkup\(skin\)\)/, 'instant 坨仍生成飞行 SVG');
  const loop = js.slice(js.indexOf('/* 飞行屎：JS 驱动真抛物线位移'), js.indexOf('/* 震屏 */'));
  assert.match(loop, /querySelector\('\.poop-svg'\)/, '落地时未摘除飞行 SVG');
  assert.match(loop, /removeChild\(flySvg\)/, '落地时未真正从 DOM 移除 SVG');
});

test('粒子数仍按 n 生效、几何仍只量一次（.127 回归）', () => {
  assert.ok(js.includes('if (parts.length > 160) parts.shift();'), '粒子预算未收紧到 160');
  assert.ok(js.includes('cachedLandedMarkup(skin)'), '飞行 SVG 未缓存');
});

test('粒子数量按 n 生效，连挤时整体压到四成', () => {
  const src = sliceFn(js, 'drops', 'function sparks');
  let cnt = 0;
  const ctx = { RM: false, Math, push: () => { cnt++; }, skin: { body: '#a', dark: '#b' } };
  vm.createContext(ctx);
  vm.runInContext(src + '\nthis.__f = drops;', ctx);
  ctx.__f(0, 0, ctx.skin, 16, 1.25);
  assert.equal(cnt, 16, 'n 应真正决定数量');
  cnt = 0;
  ctx.__f(0, 0, ctx.skin, 3, 4);
  assert.equal(cnt, 3, 'power 只影响速度，不应放大数量（旧 bug）');
  const burst = sliceFn(js, 'burst', 'function popNum');
  assert.ok(burst.includes('var dense = fxNow - lastBurstFxAt < 300;'), '缺连挤节流判定');
  assert.ok(burst.includes('var fxScale = dense ? 0.4 : 1;'), '缺粒子缩放');
});

test('同一渲染帧复用几何读数，氛围粒子不再每颗读两次 rect', () => {
  assert.ok(js.includes('function frameRects()'), '缺帧内 rect 缓存');
  assert.ok(js.includes('var fr = frameRects(), pr = fr.pr, sr = fr.sr;'), 'ambient 未用缓存');
  assert.ok(js.includes('var fr2 = frameRects(), br = fr2.pr, srt = fr2.sr;'), '小动作粒子未用缓存');
  assert.ok(js.includes('var frd = frameRects(), dp = frd.pr, ds = frd.sr;'), '熔岩滴落未用缓存');
});
