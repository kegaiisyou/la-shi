import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');

test('存档包含结构化运行记录与离线纪事字段', () => {
  assert.match(code, /var EVENT_LOG_MAX = 200, OFFLINE_REPORT_MAX = 20, OFFLINE_GROUP_MAX = 50;/);
  assert.match(code, /eventLog: eventLog\.slice\(-EVENT_LOG_MAX\), offlineReports: offlineReports\.slice\(-OFFLINE_REPORT_MAX\)/);
  assert.match(code, /'craftPlan','eventLog','offlineReports'\]/);
  assert.match(code, /d\.eventLog = el0/);
  assert.match(code, /d\.offlineReports = or0/);
});

test('老档加载与云档覆盖都保留事件记录', () => {
  assert.match(code, /eventLog = normalizeEventLog\(o\.eventLog\);/);
  assert.match(code, /offlineReports = normalizeOfflineReports\(o\.offlineReports\);/);
  assert.match(code, /eventLog = mergeRecordLists\(eventLog, normalizeEventLog\(d\.eventLog\), EVENT_LOG_MAX\);/);
  assert.match(code, /offlineReports = mergeRecordLists\(offlineReports, normalizeOfflineReports\(d\.offlineReports\), OFFLINE_REPORT_MAX\);/);
  assert.match(code, /out\.eventLog = normalizeEventLog\(mergeRecordLists\(local\.eventLog, remote\.eventLog, EVENT_LOG_MAX\)\);/);
});

test('自动产出与离线探索都写入纪事并受容量裁剪', () => {
  assert.match(code, /eventPush\('auto', '离线自动产出'/);
  assert.match(code, /eventPush\('explore', '离线探索'/);
  assert.match(code, /offlineReportFinish\(res\);/);
  assert.match(code, /if \(eventLog\.length > EVENT_LOG_MAX\) eventLog\.splice/);
  assert.match(code, /if \(offlineReports\.length > OFFLINE_REPORT_MAX\) offlineReports\.splice/);
});

test('自动制作与组队奖励有可追溯事件', () => {
  assert.match(code, /eventPush\('craft', '自动制作完成'/);
  assert.match(code, /eventPush\('coop', '组队探索奖励'/);
  assert.match(code, /eventPush\('coop', '组队探索失败'/);
});

test('离线弹窗与收益面板都能打开纪事', () => {
  assert.match(html, /id="offChronicle"/);
  assert.match(html, /id="chronicleOverlay"/);
  assert.match(html, /id="chronicleList"/);
  assert.match(html, /id="offRecord"/);
  assert.match(code, /\$\('offChronicle'\)\.onclick = function \(\) \{ openChronicle\(\); \}/);
  assert.match(code, /chronicleBtn\.onclick = openChronicle/);
  assert.match(code, /function renderChronicle\(\)/);
});
