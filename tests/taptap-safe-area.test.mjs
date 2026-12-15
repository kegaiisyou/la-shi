import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

/* 把启动期那段环境检测抽出来，用真假 tap 各跑一遍，验证只在 TapTap 容器加 class */
function detectSnippet() {
  const m = code.match(/(\/\* TapTap 小游戏容器右上角[\s\S]*?catch \(e\) \{\})/);
  assert.ok(m, '缺 TapTap 环境检测片段');
  return m[1];
}
function runDetect(withTap) {
  const added = [];
  const doc = { documentElement: { classList: { add: (c) => added.push(c) } } };
  const ctx = { document: doc, console };
  if (withTap) ctx.tap = { login() {}, createRewardedVideoAd() {} };
  vm.createContext(ctx);
  vm.runInContext(detectSnippet(), ctx);
  return added;
}

test('TapTap 容器检测到 tap 对象时给 html 加 taptap-env 标记', () => {
  assert.deepEqual(runDetect(true), ['taptap-env']);
});

test('普通浏览器（无 tap）不加标记，零影响', () => {
  assert.deepEqual(runDetect(false), []);
});

test('CSS 为 TapTap 环境给顶部 HUD 留胶囊安全区', () => {
  assert.match(html, /\.taptap-env \.hud\s*\{[^}]*padding-top:\s*calc\(46px/);
  assert.match(html, /env\(safe-area-inset-top/);
});
