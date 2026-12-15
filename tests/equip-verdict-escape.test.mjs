import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

test('装备对比结论走原生 HTML 渲染，不再露出 span.eq 代码', () => {
  // verdict 本身返回带 class 的标签，靠 CSS 上色
  assert.match(code, /class="eq-better"/, 'verdict 应有 eq-better 标签');
  assert.match(code, /class="eq-worse"/, 'verdict 应有 eq-worse 标签');

  // 关键点：bag-pop-cmp 里不得再 esc(equipVerdict(...))
  const cmpCall = code.match(/cmp\s*=\s*'<div class="bag-pop-cmp">[^\n]*/);
  assert.ok(cmpCall, '未找到 bag-pop-cmp 渲染');
  assert.ok(!/esc\(\s*equipVerdict/.test(cmpCall[0]),
    'equipVerdict 不能再被 esc 转义，否则标签变成可见代码');
  assert.match(cmpCall[0], /equipVerdict\(d\.id\)/, 'verdict 应直接拼接渲染');

  // CSS 必须有对应样式，保证有颜色而非裸标签
  assert.match(html, /\.eq-better\s*\{/, '缺 eq-better 样式');
  assert.match(html, /\.eq-worse\s*\{/, '缺 eq-worse 样式');
});

test('statText 仍是纯文本属性串，不含 HTML 标签', () => {
  const m = code.match(/function statText\(it\)\s*\{\s*return equipStatText\([^}]*\}/);
  assert.ok(m, 'statText 应为纯文本包装');
  assert.ok(!/<|esc\(/.test(m[0]), '属性文字不得含 HTML 标签');
});
