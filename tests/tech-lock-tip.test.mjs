import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

test('锁定原因有统一渲染入口 techLockTip，用 🔒 明确标示', () => {
  assert.match(code, /function techLockTip\(reason\) \{/);
  assert.match(code, /return reason \? '<span class="tech-need lock-tip">🔒 ' \+ esc\(reason\) \+ '<\/span>' : '';/);
});

test('三处科技卡片正文都插入 techLockTip(reason)，不再只靠灰按钮', () => {
  // renderVesselChainCard / renderChainCard / techCardHtml 三处
  const occurrences = code.match(/techLockTip\(reason\)/g) || [];
  assert.ok(occurrences.length >= 3, '三处科技卡片都应显示锁定原因，实际 ' + occurrences.length);
});

test('灰按钮 title 前置锁定原因，鼠标悬停可看到缺前置还是缺币', () => {
  const withReason = code.match(/\(reason \? esc\(reason\) \+ ' · ' : ''\) \+ '消耗 '/g) || [];
  assert.ok(withReason.length >= 3, '三处按钮 title 都应带原因，实际 ' + withReason.length);
});

test('techLockTip 对无原因返回空，不制造多余提示', () => {
  assert.match(code, /: '';\s*\}\s*function clogChance/);
});

test('lock-tip CSS 不截断、红色醒目，覆盖 .tech-info > span 的省略号', () => {
  assert.match(html, /\.tech-info \.tech-need\.lock-tip \{[^}]*white-space: normal[^}]*text-overflow: clip/s);
  assert.match(html, /\.tech-info \.tech-need\.lock-tip \{[^}]*#C62828/s);
});

test('techLockReason 的两种原因文案保持原文（前置/便便不足）', () => {
  assert.match(code, /return '需先研究「' \+ \(rq \? rq\.name : t\.req\) \+ '」';/);
  assert.match(code, /rawPoop < \(t\.cost \|\| 0\) \? '可用便便不足' : ''/);
});
