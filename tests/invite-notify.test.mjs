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
  return j > i ? src.slice(i, j) : src.slice(i, i + 2600);
}

test('组队邀请轮询：识别私聊房间码、排除自己/系统/过期', () => {
  const f = sliceFn(code, 'pollInvites', 'function updateChatPill');
  assert.ok(f.includes('CloudAuth.chatInbox(chatMyUid)'), '未轮询私聊收件箱');
  assert.ok(f.includes('/房间码\\s*([A-Z0-9]{5})/'), '未用房间码正则识别邀请');
  assert.ok(f.includes("if (chatIsSystem(m)) return;"), '未排除系统事件');
  assert.ok(f.includes("if (m.uid && String(m.uid) === chatMyUid) return;"), '未排除自己发的消息');
  assert.ok(f.includes('inviteFresh(m.created_at)'), '未做时效过滤');
  assert.ok(f.includes('invitePollBusy'), '缺并发守卫');
});

test('邀请去重与已读水位：三个本地 key 持久化，刷新不重复弹', () => {
  assert.ok(code.includes("INVITE_SEEN_KEY = 'ls_invite_seen'"), '缺提示去重 key');
  assert.ok(code.includes("INVITE_READ_KEY = 'ls_invite_read'"), '缺已读水位 key');
  assert.ok(code.includes('inviteSeenInit = (_sv !== null)'), '未记录首次初始化，会对历史邀请误弹');
  assert.ok(code.includes('Date.now() - ms < 5 * 60000'), '首次装机应对 5 分钟内实时邀请弹 toast');
  assert.ok(code.includes('if (inviteSeenInit || freshNow) toast('), '首次装机对陈旧邀请仍须防打扰');
  const f = sliceFn(code, 'pollInvites', 'function updateChatPill');
  assert.ok(f.includes('best.id > inviteSeen'), '未按提示水位去重');
  assert.ok(f.includes('best.id > inviteRead && !pendingInvite'), '刷新未读 invite 未继续亮胶囊');
});

test('胶囊邀请态优先：常驻文案+红点，点开后清空，不被世界频道覆盖', () => {
  const f = sliceFn(code, 'updateChatPill', 'setInterval(updateChatPill');
  assert.ok(f.includes('function updateChatPill(list, force)'), 'updateChatPill 未加 force 参数');
  assert.ok(f.includes("if (pendingInvite && !open) {"), '未在聊天关闭时优先显示邀请');
  assert.ok(f.includes("pill0.classList.add('unread', 'invited')"), '未加邀请态 class');
  assert.ok(f.includes('邀请你组队 · 点开加入'), '缺邀请胶囊文案');
  assert.ok(f.includes('idot.classList.add(\'on\')'), '邀请未点亮红点');
  assert.ok(f.indexOf("pill0.classList.add('unread', 'invited')") < f.indexOf('var m = list[list.length - 1]'), '邀请分支未在世界频道逻辑之前 return');
});

test('点胶囊直达私聊会话：标记已读、切 dm、startDm，红点清除', () => {
  const f = sliceFn(code, 'openChat', 'function closeChat');
  assert.ok(f.includes("if (pendingInvite) {" ), 'openChat 未处理邀请');
  assert.ok(f.includes('inviteReadSet(iv.id)'), '未标记已读');
  assert.ok(f.includes("chatTab = 'dm';"), '未切到私聊 tab');
  assert.ok(f.includes('startDm(iv.uid, iv.name)'), '未直达邀请人会话');
  assert.ok(f.includes("remove('unread', 'invited')"), '点开后未清邀请态');
});

test('轮询启动链路：页面加载即拿 uid 并触发，无需先打开聊天', () => {
  assert.ok(code.includes('chatMyUid = w.uid ||'), 'chatSelf 初始化未设 chatMyUid，轮询永远不触发');
  const boot = sliceFn(code, 'pollInvites', 'function updateChatPill');
  assert.ok(boot.includes('pollInvites();'), '缺自举调用片段');
  assert.ok(code.includes('setInterval(pollInvites, 15000)'), '缺定时轮询');
  assert.ok(code.includes('setTimeout(pollInvites, 2600)'), '缺首轮快速触发');
});

test('胶囊样式：邀请态橙红脉冲强提醒，宽窄屏都有覆盖', () => {
  assert.ok(html.includes('.chat-pill.invited {'), '缺邀请态样式');
  assert.ok(html.includes('@keyframes ivPulse'), '缺脉冲动画');
  assert.ok(html.includes('.chat-pill.invited .cp-txt'), '缺邀请文案配色');
  const narrow = html.slice(html.indexOf('.chat-pill.invited {', html.indexOf('@media')));
  assert.ok(narrow.includes('.chat-pill.invited {'), '窄屏媒体查询缺邀请态覆盖');
});

test('零侵入：不新增云端接口、不改邀请发送文案', () => {
  assert.ok(cloud.includes('chatInbox: chatInbox'), 'chatInbox 云端接口应保持可用');
  assert.ok(code.includes("var txt = '邀请你组队，房间码 ' + coopRoom.code;"), '邀请发送文案不应被改动');
  assert.ok(code.includes('/房间码\\s*([A-Z0-9]{5})/.exec(m.body'), '识别正则应与聊天内「加入队伍」按钮一致');
});
