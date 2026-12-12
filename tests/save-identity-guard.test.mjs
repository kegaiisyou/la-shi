import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');
const cloud = readFileSync(path.join(root, 'cloud.v5.js'), 'utf8');

function sliceFn(src, name, next) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, '缺函数 ' + name);
  const j = next ? src.indexOf(next, i) : -1;
  return j > i ? src.slice(i, j) : src.slice(i, i + 6000);
}

/* ---------- L1：权威身份校验 ---------- */

test('identityCheck 调用现成的 ls_me_uid RPC，比对本地 ls_me 与服务端绑定', () => {
  const f = sliceFn(cloud, 'identityCheck', '/* 刷新后 Supabase');
  assert.match(f, /rpcCall\('ls_me_uid', \{\}\)/, '未调用权威身份 RPC');
  assert.match(f, /Array\.isArray\(r\) \? r\[0\] : r/, '未兼容返回数组/对象两种形态');
  assert.match(f, /matched: !!bound && !!local && bound === local/, '未做本地与服务端一致性判定');
  assert.match(f, /reason: bound \? '' : 'unbound'/, '未区分未绑定');
  assert.match(cloud, /identityCheck: identityCheck, repairIdentity: repairIdentity/, '未导出到 CloudAuth');
});

test('身份未确认时 doCloudPull 不再靠猜，读空档必走 identityCheck 分支', () => {
  const f = sliceFn(code, 'doCloudPull', '/* .115 L0/L2');
  assert.match(f, /CloudAuth\.identityCheck \? CloudAuth\.identityCheck\(\)/, '读空档未做权威校验');
  assert.ok(f.indexOf('identityBlocked(u, id, lr2)') > f.indexOf('var lr2 = localRawSave()'),
    '身份失效分支应排在写空白档之前');
  assert.ok(!/cloudSwitchTo\(u\);\s*\n\s*return 'blank';/.test(f), '旧的无确认写空白档仍在');
});

/* ---------- L0：身份未确认禁写 ---------- */

test('L0 禁写：推送、公开资料、切号删档、加载页文案均受 identityBroken 保护', () => {
  assert.match(sliceFn(code, 'cloudPush', 'function onSaveConflict'),
    /if \(identityBroken\) \{ saveDirty = true; renderSyncState\(\); return Promise\.resolve\(false\); \}/,
    'cloudPush 未在身份失效时拒写');
  assert.match(sliceFn(code, 'profileSoon', 'function persist'),
    /if \(identityBroken\) return;/, '公开资料仍会推初始模板值');
  const sync = sliceFn(code, 'syncAccount', 'function watchAccount');
  assert.match(sync, /if \(!identityBroken\) \{/, '身份失效时 syncAccount 仍会删本地档');
  assert.match(sync, /localStorage\.setItem\('ls_save_backup', bak\)/, '删档前未留备份');
  assert.match(sliceFn(code, 'hideBoot', '  hideBoot\(\);'),
    /identityBroken \? '账号需要验证…' : '正在同步云端存档…'/, '加载页未给可见状态');
});

test('identityBlocked 只给可见提示，写空白档必须玩家明确确认', () => {
  const f = sliceFn(code, 'identityBlocked', 'function retryIdentity');
  assert.match(f, /identityBroken = true; lastSyncErr = ''; renderSyncState\(\)/);
  assert.match(f, /bootGateResolve\(\)/, '确认框未开闸会被加载页盖住');
  assert.match(f, /saveBrief\(lr, '本机'\)/, '未展示本机档内容');
  assert.match(f, /'重新验证', '开新号 · 清空'/, '未给重试/确认两个选择');
  assert.match(f, /if \(!retry\) \{\s*\n\s*cloudSwitchTo\(u\);/, 'cloudSwitchTo 未放在确认之后');
  assert.match(f, /if \(identityRetrying\) \{/, '重试后再失败未避免反复弹框');
});

/* ---------- L2：有限重试与显式恢复 ---------- */

test('repairIdentity 有上限的退避重试，savePull 改用它', () => {
  const f = sliceFn(cloud, 'repairIdentity', 'function savePull');
  assert.match(f, /Math\.max\(1, Math\.min\(3, tries \|\| 3\)\)/, '重试次数未夹取');
  assert.match(f, /if \(ok \|\| k <= 1\) return ok/, '未在上限处收敛');
  assert.match(f, /setTimeout\(r, 500 \* \(n - k \+ 1\)\)/, '未做退避');
  assert.match(sliceFn(cloud, 'savePull', '/* ===== 联机组队房间'),
    /return repairIdentity\(3\)/, 'savePull 未使用有限重试');
});

test('tryAutoLogin 有限次重试且硬错误不重试', () => {
  const f = sliceFn(code, 'tryAutoLogin', 'function pullCloudBest');
  assert.match(f, /attempt\(3\)/, '未启用 3 次重试');
  assert.match(f, /res\.msg === '密码错误' \|\| res\.msg === '用户不存在'/, '硬错误未直接收敛');
  assert.match(f, /return hard \? res : again\(k, res\)/, '软错误未重试');
});

test('retryIdentity 提供显式恢复入口并清理状态', () => {
  const f = sliceFn(code, 'retryIdentity', '/* 换账号');
  assert.match(f, /CloudAuth\.repairIdentity\(3\)/, '未复用云层重试');
  assert.match(f, /identityRetrying = true/, '未标记重试中');
  assert.match(f, /function finish\(\) \{ syncBusy = false; identityRetrying = false; renderSyncState\(\); \}/);
  assert.match(f, /identityBroken = false; renderSyncState\(\)/, '成功后未解除身份锁');
});

/* ---------- 第 1 条：Force Save + 同步状态 + 云档刷新 ---------- */

test('设置面板提供同步状态、立即同步、刷新云端三个可见控件', () => {
  for (const id of ['syncState', 'syncNote', 'forceSave', 'cloudRefresh', 'cloudRestore']) {
    assert.ok(html.includes(`id="${id}"`), `缺控件 ${id}`);
  }
  assert.match(sliceFn(code, 'renderSyncState', 'setInterval'),
    /if \(fs\) fs\.disabled = syncBusy \|\| !cloudUser\(\)/, '未禁用同步按钮');
  assert.match(sliceFn(code, 'syncStateText', 'function renderSyncState'),
    /if \(identityBroken\) return '账号需要验证'/, '身份失效未在同步状态显示');
  assert.match(code, /setInterval\(function \(\) \{ try \{ renderSyncState\(\); \}/, '同步状态未定时刷新');
});

test('立即同步与刷新云端绑定到真实逻辑，身份失效时先修身份', () => {
  const f = code.slice(code.indexOf("var fs = $('forceSave')"), code.indexOf('function isAdmin()'));
  assert.match(f, /cloudSaveNow\(true\)/, '立即同步未强制推送');
  assert.match(f, /if \(identityBroken\) \{ retryIdentity\(cloudUser\(\)\); return; \}/, '身份失效未先修身份');
  assert.match(f, /Promise\.resolve\(doCloudPull\(u, false\)\)/, '刷新云端未走完整拉档判定');
  assert.match(f, /renderSyncState\(\);/, '绑定处未刷新状态');
});

test('cloudPush 成功后记录同步时间并解除身份锁', () => {
  const f = sliceFn(code, 'cloudPush', 'function onSaveConflict');
  assert.match(f, /lastSyncAt = Date\.now\(\); lastSyncErr = ''; identityBroken = false;/);
  assert.match(f, /function done\(ok, err\)/, '未统一收尾同步状态');
  assert.match(f, /renderSyncState\(\);/);
});

/* ---------- 第 2 条：覆盖前写明哪份档 ---------- */

test('saveBrief 展示累计/容器/科技/塔/rev/时间，四处确认都带上', () => {
  const f = sliceFn(code, 'saveBrief', 'function localTechCount');
  ['：累计 ', ' · 容器 ', ' · 科技 ', ' · 塔 ', ' · rev '].forEach(s =>
    assert.ok(f.includes(s), 'saveBrief 缺字段 ' + s));
  assert.match(f, /saveTimeOf\(o\)/, '未用存档时间算"多久前"');
  const conflict = sliceFn(code, 'onSaveConflict', 'function cloudSaveNow');
  assert.match(conflict, /saveBrief\(now, '本机'\) \+ '<br>' \+ saveBrief\(remote, '云端'\)/);
  const pull = sliceFn(code, 'doCloudPull', '/* .115 L0/L2');
  assert.match(pull, /saveBrief\(d, '云端'\) \+ '<br>' \+ saveBrief\(lr, '本机'\)/);
  assert.match(pull, /saveBrief\(lr2, '本机'\)/, '真新账号确认未展示本机档');
  assert.match(sliceFn(code, 'identityBlocked', 'function retryIdentity'), /saveBrief\(lr, '本机'\)/);
});

/* ---------- 第 4 条：rev 优先判定（含行为验证） ---------- */

test('chooseNewerSave 优先比较单调 rev，墙钟只在无 rev 时兜底', () => {
  const f = sliceFn(code, 'chooseNewerSave', '/* .115 第 2 条');
  assert.match(f, /var lr = numOf\(local && local\.rev\), rr = numOf\(remote && remote\.rev\)/);
  assert.match(f, /if \(lr > rr\) return 'local'/);
  assert.match(f, /if \(rr > lr\) return 'remote'/);
  assert.match(f, /var lt = saveTimeOf\(local\), rt = saveTimeOf\(remote\)/, '墙钟兜底缺失');
  /* 真实执行：云端 rev 更大但本机墙钟更新，仍应判 remote */
  const fn = new Function('numOf', 'saveTimeOf', 'SAVE_TIME_TOLERANCE',
    f + '; return chooseNewerSave;')(
    v => (typeof v === 'number' && isFinite(v) ? v : (Number(v) || 0)),
    o => Math.max(Number(o && o.updatedAt) || 0, Number(o && o._at) || 0),
    2000);
  assert.equal(fn({ rev: 10, updatedAt: 9999999999999 }, { rev: 11, updatedAt: 1000 }), 'remote',
    'rev 未优先于漂移的墙钟');
  assert.equal(fn({ rev: 12, updatedAt: 1000 }, { rev: 11, updatedAt: 9999999999999 }), 'local');
  assert.equal(fn({ rev: 11 }, { rev: 11 }), 'close');
  assert.equal(fn({ updatedAt: 5000 }, { updatedAt: 1000 }), 'local', '无 rev 时墙钟兜底应生效');
});

test('拉档传入本地 rev，保证 rev 优先判定能生效', () => {
  const f = sliceFn(code, 'doCloudPull', '/* .115 L0/L2');
  assert.match(f, /var localTime = \{ rev: numOf\(lr && lr\.rev\), updatedAt: bootSaveAt \|\| saveTimeOf\(lr\) \}/);
  assert.match(sliceFn(code, 'onSaveConflict', 'function cloudSaveNow'),
    /var now = localRawSave\(\) \|\| \{ updatedAt: saveAt, bag: bag, rev: saveRev \}/);
});
