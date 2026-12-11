import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const code = fs.readFileSync(new URL('../game.js', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../game.html', import.meta.url), 'utf8');

function sliceFn(src, start, end) {
  const a = src.indexOf(start);
  assert.ok(a >= 0, '未找到起点: ' + start);
  const b = src.indexOf(end, a);
  assert.ok(b > a, '未找到终点: ' + end);
  return src.slice(a, b);
}

test('toast/banner 兜底剥离 HTML，图标不会变成源码乱码', () => {
  const src = sliceFn(code, 'function plainNotifyText(v)', 'function paintToasts()');
  const plainNotifyText = new Function(src + '\nreturn plainNotifyText;')();
  assert.equal(
    plainNotifyText('领取 · <svg viewBox="0 0 24 24"><path d="M1 2"/></svg> ×2 · <b>门票</b> ×1'),
    '领取 · ×2 · 门票 ×1'
  );
  assert.equal(plainNotifyText('普通文本 < 没闭合'), '普通文本 < 没闭合');
  const banner = sliceFn(code, 'function banner(text)', 'var bannerTimer = null;');
  assert.ok(banner.includes('bannerEl.textContent = plainNotifyText(text)'), 'banner 未走纯文本清洗');
});

test('任务奖励提示用纯文本标签，面板仍保留图标版', () => {
  const textFn = sliceFn(code, 'function taskRewardText(t)', 'function achReadyCount()');
  const taskRewardText = new Function('charName', 'fmt', 'bagItemDef', textFn + '\nreturn taskRewardText;')(
    (id) => '便灵' + id,
    (n) => String(n),
    (id) => ({ name: id === 'towerkey' ? '挑战塔门票' : '流光矿' })
  );
  const label = taskRewardText({ reward: { brilliant: 2, raw: 150, items: { towerkey: 1, ore: 3 } } });
  assert.equal(label, '璀璨便便 ×2 · 便便币 ×150 · 挑战塔门票 ×1 · 流光矿 ×3');
  assert.doesNotMatch(label, /<svg|Icon|icon/);

  const claim = sliceFn(code, 'function claimDailyTask(id)', 'function claimDailyBonus()');
  assert.ok(claim.includes("toast('领取 · ' + taskRewardText(t))"), '领取任务仍用错标签');
  assert.ok(!claim.includes('taskRewardLabel(t)'), 'toast 里仍有图标 HTML 版奖励');
  assert.ok(code.includes('function taskRewardLabel(t)'), '面板图标版不应被删掉');
});

test('统一发奖合并为一条，避免连续 toast 互相覆盖', () => {
  const apply = sliceFn(code, 'function applyReward(r)', '/* .110 激励视频发奖');
  assert.ok(apply.includes("toast('获得 · ' + parts.join(' · '))"), '发奖提示未合并');
  assert.equal((apply.match(/toast\(/g) || []).length, 1, '发奖仍有多条 toast');
});

test('toast 改成分行队列：3.4 秒、最多 3 行、同文案合并', () => {
  const impl = sliceFn(code, 'var TOAST_TTL =', 'function banner(text)');
  assert.ok(impl.includes('TOAST_TTL = 3400'), '提示时长不足');
  assert.ok(impl.includes('TOAST_MAX = 3'), '提示行数上限缺失');
  assert.ok(impl.includes('toastLines.push('), '未使用队列');
  assert.ok(impl.includes('last.until = now + TOAST_TTL'), '同文案未续时');
  assert.ok(impl.includes('paintToasts()'), '未重绘分行');
  assert.ok(!impl.includes('toastEl.innerHTML'), 'toast 不应写 HTML');
});

test('制作完成的 banner 用材料名，不再把 icon SVG 塞进文本', () => {
  assert.ok(
    code.includes("banner('制作完成 · ' + (outDef ? outDef.name : outItem) + ' ×' + fmt(r.out * j.n))"),
    '制作完成 banner 仍是 icon HTML'
  );
});

test('提示样式支持多行堆叠且横幅不闪退', () => {
  assert.ok(html.includes('.toast-line + .toast-line'), '缺少多行提示分隔样式');
  assert.ok(html.includes('bannerPop 2.2s'), '横幅动画时长未同步延长');
});
