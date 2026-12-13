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
  return j > i ? src.slice(i, j) : src.slice(i, i + 12000);
}
function sliceBlock(src, startText, endText) {
  const i = src.indexOf(startText);
  assert.ok(i >= 0, '缺代码块 ' + startText);
  const j = src.indexOf(endText, i);
  assert.ok(j > i, '缺结束标记 ' + endText);
  return src.slice(i, j);
}

/* 用真实 btoa/atob（Node 18+ 全局可用）跑编解码，验证往返与校验 */
function loadCodeModule(customBuild) {
  const src = [
    sliceBlock(code, 'var SAVE_CODE_PREFIX =', '/* ===== 公开资料'),
    'globalThis.__m = { exportSaveCode, importSaveCode, saveCodeChecksum, SAVE_CODE_PREFIX };'
  ].join('\n');
  const store = {};
  const saveObj = customBuild || { v: 4, rev: 7, updatedAt: 1700000000000, bag: 12345, rawPoop: 900,
    items: { shards: 3 }, tech: { multi2: true }, sg: { last: '2026-12-13', days: 2 },
    rg: { last: '', tier: 'r7', pending: 'r7' } };
  const ctx = {
    RES_MAX: 1e15,
    SAVE_CODE_MAX: 2000000,
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } },
    btoa: s => Buffer.from(s, 'binary').toString('base64'),
    atob: s => Buffer.from(s, 'base64').toString('binary'),
    escape: globalThis.escape, unescape: globalThis.unescape,
    encodeURIComponent, decodeURIComponent, JSON, Math, String, Number, Array, Object,
    buildSaveObj: () => JSON.parse(JSON.stringify(saveObj)),
    numOf: v => (typeof v === 'number' && isFinite(v)) ? v : 0,
    clampInt: (v, lo, hi) => Math.min(hi, Math.max(lo, Math.floor(Number(v) || 0))),
    migrateSave: d => d,
    selfHealSave: d => d
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx.__m;
}

test('导出码带 LS1. 前缀与校验段，可完整往返（含中文字段）', () => {
  const m = loadCodeModule({ v:4, rev:9, bag:88, sg:{ last:'2026-12-13', days:2 }, note:'中文存档' });
  const codeStr = m.exportSaveCode();
  assert.ok(codeStr.startsWith('LS1.'), '缺前缀');
  const parts = codeStr.slice(4).split('.');
  assert.equal(parts.length, 2, '应为 校验和.载荷 两段');
  assert.equal(parts[0], m.saveCodeChecksum(parts[1]), '校验和不对');
  const back = m.importSaveCode(codeStr);
  assert.equal(back.ok, true, '往返导入应成功');
  assert.equal(back.bag, 88);
  assert.equal(back.rev, 9);
  assert.equal(back.save.note, '中文存档', '中文未正确往返');
});

test('导入拒绝：残缺、错前缀、校验不符、空内容、超长', () => {
  const m = loadCodeModule();
  const good = m.exportSaveCode();
  assert.equal(m.importSaveCode('').ok, false, '空串应拒绝');
  assert.equal(m.importSaveCode(good.slice(0, -5)).ok, false, '截断应被校验和挡住');
  assert.equal(m.importSaveCode('XX1.' + good.slice(4)).ok, false, '错前缀应拒绝');
  assert.equal(m.importSaveCode(good.slice(0, 4) + 'wrong.' + good.split('.')[2]).ok, false, '错校验和应拒绝');
  assert.equal(m.importSaveCode('LS1.a.' + 'A'.repeat(2000001)).ok, false, '超长应拒绝');
});

test('导入拒绝：载荷不是有效存档对象', () => {
  const m = loadCodeModule();
  const mk = obj => 'LS1.' + m.saveCodeChecksum(Buffer.from(JSON.stringify(obj), 'binary').toString('base64')) + '.' + Buffer.from(JSON.stringify(obj), 'binary').toString('base64');
  assert.equal(m.importSaveCode(mk(null)).ok, false, 'null 应拒绝');
  assert.equal(m.importSaveCode(mk([])).ok, false, '数组应拒绝');
  assert.equal(m.importSaveCode(mk({ v: 4, rev: 0, bag: 0 })).ok, false, '空进度应拒绝');
});

test('导出沿用 buildSaveObj，不另造字段结构', () => {
  const src = sliceFn(code, 'exportSaveCode', 'function importSaveCode');
  assert.ok(src.includes('JSON.stringify(buildSaveObj())'), '导出未走统一存档对象');
  assert.ok(src.includes('unescape(encodeURIComponent(json))'), '中文未做 UTF-8 编码，btoa 会抛错');
});

test('导入走 migrateSave/selfHealSave 自愈，不裸信存档码', () => {
  const src = sliceFn(code, 'importSaveCode', '/* ===== 公开资料');
  assert.ok(src.includes('selfHealSave(migrateSave(d))'), '导入未走自愈管线');
  assert.ok(src.includes('SAVE_CODE_MAX'), '导入未限制长度');
});

test('设置面板提供导出/导入入口，导入用游戏内确认框而非原生 confirm', () => {
  for (const id of ['saveExport', 'saveImportOpen', 'saveImportBox', 'saveImportText', 'saveImportDo', 'saveImportCancel']) {
    assert.ok(html.includes('id="' + id + '"'), '缺 UI 元素 ' + id);
  }
  const bind = sliceBlock(code, "var se = $('saveExport')", 'renderSyncState();');
  assert.ok(bind.includes('askConfirm('), '导入未用游戏内确认框');
  assert.ok(!bind.includes('window.confirm'), '不应使用原生 confirm');
  assert.ok(bind.includes('SAVE_BACKUP_KEY'), '导入前未备份当前档');
});

test('导入成功后不主动推云，避免误覆盖云端正式档', () => {
  const bind = sliceBlock(code, "var se = $('saveExport')", 'renderSyncState();');
  assert.ok(!bind.includes('cloudSaveNow') && !bind.includes('cloudPush('), '导入后不应自动推云');
});

test('备份 key 独立，不污染正式存档', () => {
  assert.ok(code.includes("var SAVE_BACKUP_KEY = 'ls_save_backup_v1'"), '备份 key 未定义');
  assert.ok(code.includes("localStorage.setItem(SAVE_BACKUP_KEY, JSON.stringify(buildSaveObj()))"), '备份未写独立 key');
});

test('导入前备份可撤销：单独按钮 + 确认 + 用完即焚', () => {
  assert.ok(html.includes('id="saveRollback"'), '缺撤销按钮');
  const bind = sliceBlock(code, "var sr = $('saveRollback')", "var sic = $('saveImportCancel')");
  assert.ok(bind.includes('askConfirm('), '撤销未用游戏内确认框');
  assert.ok(bind.includes('applyRemoteSave(bak'), '撤销未走统一落地管线');
  assert.ok(bind.includes('removeItem(SAVE_BACKUP_KEY)'), '撤销后备份未清除，可无限反复回滚');
  const imp = sliceBlock(code, "var sd = $('saveImportDo')", "renderSyncState();");
  assert.ok(imp.includes("saveRollback').hidden = false"), '导入成功后未显示撤销入口');
});

test('版本号不低于 .120 基线', () => {
  const m = code.match(/var LS_VER = '2026\.12\.9\.(\d+)'/);
  assert.ok(m, 'game.js 缺版本号定义');
  assert.ok(Number(m[1]) >= 120, '版本号不得回退到 .120 之前');
});
