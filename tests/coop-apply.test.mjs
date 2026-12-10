import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync, existsSync } from 'node:fs';

const root = process.cwd();
const code = readFileSync(path.join(root, 'game.js'), 'utf8');
const cloud = readFileSync(path.join(root, 'cloud.v5.js'), 'utf8');
const html = readFileSync(path.join(root, 'game.html'), 'utf8');
const sql10 = readFileSync(path.join(root, 'supabase/migrations/0010_chat_system_kind.sql'), 'utf8');
const sql11 = readFileSync(path.join(root, 'supabase/migrations/0011_room_missing_columns.sql'), 'utf8');

test('入队申请：加入改为申请、轮询等待批准、满员与重复申请有拦截', () => {
  assert.ok(code.includes("var coopApplyCode = '', coopApplyTimer = null;"));
  assert.ok(code.includes('function coopApply(code)'));
  assert.ok(code.includes('function coopApplyPoll()'));
  assert.ok(code.includes('setInterval(coopApplyPoll, 2500)'));
  assert.ok(code.includes("CloudAuth.roomUpdate(r.id, { pending: pend }).then(function (ok)"));
  assert.ok(code.includes('coopApplyCode = r.code;'));
  assert.ok(code.includes("if ((r.members || []).length >= COOP_MAX) { coopBusy = false; coopErr = '房间满了'"));
  assert.ok(code.includes("if (coopInPending(r)) { coopBusy = false; coopErr = '已经申请过了"));
  assert.ok(code.includes('id="coopCodeGo">申请加入</button>'));
  assert.ok(code.includes("data-join=\"' + r.code + '\">申请加入</button>"));
  /* 队长批准后自动进房，被拒绝后停止轮询 */
  assert.ok(code.includes("toast('队长批准了你的申请')"));
  assert.ok(code.includes("toast('入队申请未通过')"));
  assert.ok(code.includes('coopApplyPollStop();'));
});

test('队长审批：批准补齐成员战斗字段、拒绝只清申请，都写系统事件', () => {
  assert.ok(code.includes('function coopApprove(uid)'));
  assert.ok(code.includes('function coopReject(uid)'));
  assert.ok(code.includes('if (!coopRoom || !coopIsHost()) return;'));
  assert.ok(code.includes("maxHp: p.maxHp || p.hp, dead: false, reviveTime: 0"));
  assert.ok(code.includes("CloudAuth.roomUpdate(r.id, { members: mem, pending: rest }).then(function (ok)"));
  assert.ok(code.includes("CloudAuth.roomUpdate(r.id, { pending: rest }).then(function (ok)"));
  assert.ok(code.includes("coopSys('队长批准了 ' + p.name + ' 的加入申请')"));
  assert.ok(code.includes("coopSys('队长拒绝了 ' + p.name + ' 的加入申请')"));
  assert.ok(code.includes('data-ok='));
  assert.ok(code.includes('data-no='));
  assert.ok(code.includes('入队申请</div>'));
});

test('队伍系统事件：由房主/操作者写入，失败不打断主流程', () => {
  assert.ok(code.includes('function coopSys(text, code)'));
  assert.ok(code.includes("CloudAuth.chatSystem(text, 'dm:coop:' + c);"));
  assert.ok(code.includes("coopSys(me.name + ' 创建了队伍')"));
  assert.ok(code.includes("coopSys(me.name + ' 申请加入队伍', r.code)"));
  assert.ok(code.includes("coopSys('队长开始了组队探索：'"));
  assert.ok(code.includes("if (coopIsHost()) coopSys('组队探索失败"));
  assert.ok(code.includes("coopSys(myName + ' 离开了队伍"));
  assert.ok(code.includes("coopSys('队长 ' + myName + ' 解散了队伍', r.code)"));
  /* 断线时 coopName 兜底不再抛 ReferenceError */
  assert.ok(code.includes('function coopMyName()'));
  assert.ok(code.includes('coopName || coopMyName()'));
});

test('系统消息在聊天里是居中提示条，不进私聊列表、不参与邀请渲染', () => {
  assert.ok(code.includes("function chatIsSystem(m) { return !!(m && m.kind === 'system'); }"));
  assert.ok(code.includes('if (chatIsSystem(m)) return;'));
  assert.ok(code.includes('<div class="cm-system"><div class="cbd">'));
  assert.ok(code.includes("list.filter(function (m) { return !chatIsSystem(m); }).map(function (m) { return m.uid; })"));
  assert.ok(html.includes('.cm-system .cbd'));
  assert.ok(html.includes('.cm-system .cnm { display: none; }'));
});

test('cloud 层：chatSystem 导出、kind 读写、房间新列映射', () => {
  assert.ok(cloud.includes('function chatSystem(text, room)'));
  assert.ok(cloud.includes("chatList: chatList, chatSend: chatSend, chatSystem: chatSystem"));
  assert.ok(cloud.includes("select('id,name,body,created_at,uid,kind')"));
  assert.ok(cloud.includes("select('id,room,uid,name,body,created_at,kind')"));
  assert.ok(cloud.includes("kind: r.kind === 'system' ? 'system' : 'chat'"));
  assert.ok(cloud.includes("kind: 'chat', created_at: new Date().toISOString()"));
  assert.ok(cloud.includes("body: v, kind: 'system', created_at: new Date().toISOString()"));
  assert.ok(cloud.includes('pending: Array.isArray(r.pending) ? r.pending : []'));
  assert.ok(cloud.includes('fightState: r.fightState || null'));
  assert.ok(cloud.includes('lastTick: numOr(r.lastTick, 0)'));
  assert.ok(cloud.includes('function numOr(v, d)'));
});

test('数据库迁移：0010 系统事件与 pending，0011 补齐前端一直在写的房间列', () => {
  assert.ok(existsSync(path.join(root, 'supabase/migrations/0010_chat_system_kind.sql')));
  assert.ok(existsSync(path.join(root, 'supabase/migrations/0011_room_missing_columns.sql')));
  assert.ok(sql10.includes('alter table public.ls_chat add column if not exists kind text'));
  assert.ok(sql10.includes('alter table public.ls_room add column if not exists pending jsonb'));
  assert.ok(sql10.includes("new.uid := 'system'"));
  assert.ok(sql10.includes("new.name := '系统'"));
  assert.ok(sql10.includes("^dm:coop:[A-Z0-9]{4,8}$"));
  assert.ok(sql10.includes("interval '10 seconds'"));
  for (const col of ['fightState', 'lastTick', 'turn', 'startAt', 'reward']) {
    assert.ok(sql11.includes(`"${col}"`), `0011 缺列 ${col}`);
  }
});

test('邀请加入也改为申请流程，并去掉原生 confirm', () => {
  assert.ok(code.includes("askConfirm('先离开当前队伍'"));
  assert.ok(code.includes('setTimeout(function () { coopApply(code); }, 260);'));
  assert.ok(code.includes('function coopPending(room)'));
  assert.ok(code.includes('function coopInPending(room)'));
});

test('窄屏队列浮窗不常驻：便灵独占右侧，队列状态走侧栏角标', () => {
  /* 常驻 show 由屏宽决定：<1100 不显示，避免 fixed z10001 压住 stage 内 z3 的便灵 */
  assert.ok(code.includes("dock.classList.toggle('show', window.innerWidth >= 1100);"));
  assert.doesNotMatch(code, /dock\.classList\.add\('show'\);/);
  /* 入队脉冲窄屏不再操作隐藏浮窗，反馈交给侧栏闪烁 + toast */
  assert.ok(code.includes('if (dock && window.innerWidth >= 1100) {'));
  assert.ok(code.includes("btn.classList.remove('tb-hit');"));
  assert.ok(code.includes("toast('已加入队列 · '"));
  /* 侧栏/菜单轨仍常驻带角标与进度环：队列状态出口不丢 */
  assert.ok(code.includes("var list = ['#tabbar [data-tab=\"queue\"]', '#menuRail [data-panel=\"queue\"]'];"));
  assert.ok(code.includes("badge.className = 'q-badge';"));
  assert.ok(code.includes("btn.style.setProperty('--qp'"));
  /* 窄屏浮窗默认 display:none，只有 .show 才 flex；宽屏也不再常驻 */
  assert.ok(html.includes('display: none; width: 48px; height: 56px'));
  assert.ok(html.includes('.queue-dock.show { display: flex; }'));
  /* 层级：浮窗仍高于侧栏，但侧栏/便灵本身层级不变 */
  assert.ok(html.includes('.queue-dock { z-index: 10001; }'));
});
