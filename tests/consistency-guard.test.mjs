import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const s = readFileSync(path.join(process.cwd(), 'scripts/check-consistency.sh'), 'utf8');

test('一致性脚本会比对工作区源码与版本化文件，消除「已报 PASS 但线上不是最新代码」盲区', () => {
  assert.ok(s.includes('== 工作区源码 vs 版本化文件 =='), '缺源码比对段');
  for (const pair of ['game.js:game.$VER.js', 'cloud.v5.js:cloud.$VER.js',
                      'config.v3.js:config.$VER.js', 'game.html:main.$VER.html']) {
    assert.ok(s.includes(pair), '缺比对对 ' + pair);
  }
});

test('未发版改动只提示不算失败，不破坏三方一致判定', () => {
  assert.ok(/PENDING=\$\(\(PENDING\+1\)\)/.test(s), '缺未发版计数');
  assert.ok(s.includes('INFO 工作区有 $PENDING 个源码文件尚未发版'), '缺 INFO 提示');
  const failBlock = s.slice(s.indexOf('if [ "$FAIL" -eq 0 ]'), s.indexOf('else', s.indexOf('if [ "$FAIL" -eq 0 ]')));
  assert.ok(failBlock.includes('PASS 本地 / 线上 / 数据库三方一致'), '正常 PASS 不应被撤销');
  assert.ok(!failBlock.includes('FAIL=1'), '未发版改动不应置 FAIL');
});
