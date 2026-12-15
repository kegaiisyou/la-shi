// 深度实测发现的 3 个问题的回归锁定
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';
const root = process.cwd();
const js = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

test('warmup 文案与实际时长一致：不再声称固定 2 秒（实际受 5 秒下限约束）', () => {
  assert.ok(!js.includes('2 秒完成'), '节点描述不应再写死 2 秒');
  assert.ok(!js.includes('先做个 2 秒的小研究'), '引导标题不应再写死 2 秒');
  assert.ok(!js.includes('1 便便币、2 秒就完成'), '引导正文不应再写死 2 秒');
  assert.ok(js.includes('几秒就完成') || js.includes('几秒'), '应改为模糊但准确的「几秒」');
  assert.ok(js.includes("dur: 2"), 'warmup 的 dur 配置保留（时长逻辑不动）');
});

test('重置警告文字有醒目样式，避免玩家没看清就点不可逆操作', () => {
  assert.ok(html.includes('class="panel-note danger-note"'), '重置警告应带 danger-note 类');
  assert.match(html, /\.set-pane \.panel-note\.danger-note[\s\S]{0,200}#A3341C/, '应有加深的红色警告样式');
  assert.match(html, /danger-note[\s\S]{0,220}background: #FFF1EA/, '应有底色块突出显示');
});

test('任务来源角标放左上，与右上角总数角标错开，不再压住「任务」文字', () => {
  assert.match(html, /\.menu-rail \.rail-src \{[\s\S]{0,120}top: 2px; left: 2px/, '来源角标应在左上角');
  assert.match(html, /\.menu-rail \.rail-count \{[\s\S]{0,80}right: 5px/, '总数角标保持在右上角');
  assert.match(html, /@media \(max-width: 340px\)[\s\S]{0,200}\.menu-rail \.rail-src \{ left: 0; \}/, '窄屏覆盖也应保持左上');
});
