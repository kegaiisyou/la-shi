import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const code = fs.readFileSync(new URL('../game.js', import.meta.url), 'utf8');

function sliceFn(src, start, end) {
  const a = src.indexOf(start);
  assert.ok(a >= 0, '未找到起点: ' + start);
  const b = src.indexOf(end, a);
  assert.ok(b > a, '未找到终点: ' + end);
  return src.slice(a, b);
}

test('取证：精英倍率 1.4 与倍率连乘确实会产生长小数', () => {
  /* 22 是 TOWER_FLOORS 里真实存在的 rr；22*1.4 在 IEEE754 下不是整数 */
  assert.equal(String(22 * 1.4), '30.799999999999997');
  assert.equal(Math.round(22 * 1.4), 31);
  /* 挂机倍率连乘同样可能带小数 */
  const chain = 3 * (1 + 0.15) * 1.05 * 1.2;
  assert.ok(!Number.isInteger(chain), '倍率连乘应产生小数，才需要源头取整');
  assert.equal(Math.floor(chain), Math.floor(Math.min(chain, 999)));
});

test('fmt 统一把浮点压成整数文案，且大额走万/亿', () => {
  const src = sliceFn(code, 'function trimZeros(s)', 'var landed = []');
  const fmt = new Function(src + '\nreturn fmt;')();
  assert.equal(fmt(30.799999999999997), '30');
  assert.equal(fmt(12345), '1.2万');
  assert.equal(fmt(1000), '1,000');
});

test('精英战斗奖励在构造时取整，入账与显示同源', () => {
  assert.ok(
    code.includes('rr: Math.round(fl.rr * (opts.elite ? 1.4 : 1))'),
    '探索精英战 rr 未取整，仍会出现 30.799999999999997'
  );
  const win = sliceFn(code, 'function battleWin()', 'function towerEndTimerClear()');
  assert.ok(win.includes("b.log.push('胜利！获得 ' + fmt(b.rr)"), '战斗日志仍裸拼 b.rr');
  assert.ok(win.includes("toast('打赢了！+' + fmt(b.rr)"), '胜利 toast 仍裸拼 b.rr');
  assert.ok(!win.includes("+ b.rr +"), '战斗结算中仍有裸 b.rr 拼接');
});

test('组队奖励 4 处显示统一走 fmt', () => {
  assert.ok(code.includes("' 每人 +' + fmt(s.reward.rr) + ' 便便'"), '组队结算卡未格式化');
  assert.ok(code.includes("s.log.push('通关！每人 +' + fmt(s.reward.rr)"), '组队日志未格式化');
  assert.ok(code.includes("var rDetail = '组队奖励：+' + fmt(s.reward.rr)"), '组队事件未格式化');
  assert.ok(code.includes("toast('组队奖励：+' + fmt(s.reward.rr)"), '组队 toast 未格式化');
  assert.doesNotMatch(code, /' \+ s\.reward\.rr \+ ' 便便'/, '仍有裸拼的组队奖励数字');
});

test('挂机产出的 made 从源头取整，提示不再显示长小数', () => {
  assert.ok(
    code.includes('made = Math.floor(Math.min(n, room))'),
    '挂机产出 made 未取整，addToilet 用 clampInt 截断会造成账实不符'
  );
  const autoMsg = sliceFn(code, 'function autoMsg(res)', 'function applyAuto(res, quiet)');
  assert.ok(autoMsg.includes('fmt(res.made)'), '离线提示未走 fmt');
  assert.ok(code.includes("banner('后勤便灵代班 · +' + fmt(res.made))"), '代班横幅未走 fmt');
  assert.doesNotMatch(code, /\+ res\.made \+?/, '仍有裸拼的 res.made');
});
