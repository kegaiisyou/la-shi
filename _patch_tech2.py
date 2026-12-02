# -*- coding: utf-8 -*-
import io, os

p = "game.js"
s = io.open(p, encoding="utf-8-sig", newline="").read()

# ---------- 1. 新增两组科技：产屎速度 / 小屎崽数量 ----------
a = """  function squeezeRate() { return 1.15 * (1 + 0.08 * paceLv()) * (1 + comboBuffBonus()); }
  var TECH_NODES = BASE_TECH_NODES.concat(PACE_TECH_NODES, IDLE_TECH_NODES, VESSEL_TECH_NODES);"""
b = """  function squeezeRate() { return 1.15 * (1 + 0.08 * paceLv()) * (1 + comboBuffBonus()); }

  /* 挂机产屎速度：每档间隔 -12%，越往后越贵 */
  var AUTO_SPEED_COSTS = [25, 60, 150, 380, 900, 2200];
  var AUTO_SPEED_TECH_NODES = AUTO_SPEED_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'aspeed_' + lv, name: '产屎速度 · Lv.' + lv, icon: '⏱',
      desc: '每坨 ' + fmtDur(Math.round(autoIntervalMs / (1 + 0.12 * (lv - 1)))) +
            ' → ' + fmtDur(Math.round(autoIntervalMs / (1 + 0.12 * lv))),
      cost: c, group: 'auto', speedLv: lv };
  });
  function autoSpeedLv() {
    var n = 0;
    for (var i = 1; i <= AUTO_SPEED_COSTS.length; i++) if (tech['aspeed_' + i]) n = i;
    return n;
  }
  /* 实际挂机间隔（受速度科技影响）；autoIntervalMs 保留为基准值 */
  function autoStep() { return Math.max(800, autoIntervalMs / (1 + 0.12 * autoSpeedLv())); }

  /* 小屎崽数量：最多 5 只，每只都独立产，离线结算按只数乘 */
  var HELPER_CNT_COSTS = [150, 700, 2600, 9000];
  var HELPER_CNT_TECH_NODES = HELPER_CNT_COSTS.map(function (c, i) {
    var lv = i + 1;
    return { id: 'team_' + lv, name: '小屎崽 · ' + (lv + 1) + ' 只', icon: '🐣',
      desc: '同时挂机 ' + lv + ' 只 → ' + (lv + 1) + ' 只，产屎翻倍快',
      cost: c, group: 'team', teamLv: lv };
  });
  function helperCount() {
    var n = 1;
    for (var i = 1; i <= HELPER_CNT_COSTS.length; i++) if (tech['team_' + i]) n = i + 1;
    return n;
  }

  var TECH_NODES = BASE_TECH_NODES.concat(PACE_TECH_NODES, AUTO_SPEED_TECH_NODES, HELPER_CNT_TECH_NODES, IDLE_TECH_NODES, VESSEL_TECH_NODES);"""
assert a in s
s = s.replace(a, b, 1)

# ---------- 2. 科技分组 ----------
a = """    { id: 'pace', name: '⚡ 挤压节奏' },"""
b = """    { id: 'pace', name: '⚡ 挤压节奏' },
    { id: 'auto', name: '⏱ 产屎速度' },
    { id: 'team', name: '🐣 小屎崽' },"""
assert a in s
s = s.replace(a, b, 1)

# ---------- 3. 组标题进度 ----------
a = """      if (g.id === 'vessel') prog = 'Lv.' + (vesselLevel + 1);
      else if (g.id === 'idle') prog = fmtCap(autoOfflineMs);"""
b = """      if (g.id === 'vessel') prog = 'Lv.' + (vesselLevel + 1);
      else if (g.id === 'idle') prog = fmtCap(autoOfflineMs);
      else if (g.id === 'auto') prog = fmtDur(Math.round(autoStep()));
      else if (g.id === 'team') prog = '×' + helperCount();"""
assert a in s
s = s.replace(a, b, 1)

# ---------- 4. 结算按节奏与只数算 ----------
a = """    var n = Math.floor(elapsed / autoIntervalMs), made = Math.min(n, room);"""
b = """    var step = autoStep(), n = Math.floor(elapsed / step) * helperCount(), made = Math.min(n, room);"""
assert a in s
s = s.replace(a, b, 1)

a = """      lastAutoAt = made < n ? now : now - (elapsed % autoIntervalMs);"""
b = """      lastAutoAt = made < n ? now : now - (elapsed % step);"""
assert a in s
s = s.replace(a, b, 1)

a = """    } else if (clamped) {
      lastAutoAt = now - (elapsed % autoIntervalMs);
    }"""
b = """    } else if (clamped) {
      lastAutoAt = now - (elapsed % step);
    }"""
assert a in s
s = s.replace(a, b, 1)

# ---------- 5. 倒计时文案 ----------
a = """    helperTime.textContent = '下坨 ' + fmtDur(autoIntervalMs - (elapsed % autoIntervalMs));"""
b = """    var step = autoStep();
    helperTime.textContent = '下坨 ' + fmtDur(step - (elapsed % step));"""
assert a in s
s = s.replace(a, b, 1)

# ---------- 6. 主界面显示只数 ----------
a = """  function updateHelper() {
    if (!helperEl) return;"""
b = """  function updateHelper() {
    if (!helperEl) return;
    var hName = $('helperName');
    if (hName) {
      var cnt = helperCount();
      var txt = cnt > 1 ? '小屎崽 ×' + cnt : '小屎崽';
      if (hName.textContent !== txt) hName.textContent = txt;
    }"""
assert a in s
s = s.replace(a, b, 1)

# ---------- 7. 离线结算文案 ----------
a = """    return '小屎崽趁你不在挤了 ' + res.made + ' 坨' +"""
b = """    return '小屎崽' + (helperCount() > 1 ? '×' + helperCount() : '') + '趁你不在挤了 ' + res.made + ' 坨' +"""
assert a in s
s = s.replace(a, b, 1)

# ---------- 8. 登录兜底：打开聊天前先尝试恢复登录 ----------
a = """  function openChat() {
    $('chatPage').classList.add('show');
    if (chatCloudOk()) CloudAuth.chatSelf().then(function (w) {
      chatMine = w.name;
      chatAnonId = w.anonId || '';
      chatLogged = !!w.logged;
      chatSyncWho(w);
      refreshChat();
    });"""
b = """  function ensureChatIdentity(cb) {
    var m = window.CloudAuth && CloudAuth.me && CloudAuth.me();
    if (m || !window.CloudAuth) return cb();
    var cred = CloudAuth.savedCred && CloudAuth.savedCred();
    if (!cred) return cb();
    CloudAuth.login(cred.u, cred.p, true).then(function (r) {
      if (r && r.ok && typeof refreshUser === 'function') refreshUser();
      cb();
    }).catch(function () { cb(); });
  }
  function openChat() {
    $('chatPage').classList.add('show');
    ensureChatIdentity(function () {
      if (!chatCloudOk()) return;
      CloudAuth.chatSelf().then(function (w) {
        chatMine = w.name;
        chatAnonId = w.anonId || '';
        chatLogged = !!w.logged;
        chatSyncWho(w);
        refreshChat();
      });
    });"""
assert a in s
s = s.replace(a, b, 1)

io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(s)
os.replace(p + ".tmp", p)

# ---------- 9. helper-name 加 id ----------
p = "game.html"
h = io.open(p, encoding="utf-8-sig", newline="").read()
a = '<div class="helper-name">小屎崽</div>'
b = '<div class="helper-name" id="helperName">小屎崽</div>'
assert a in h
h = h.replace(a, b, 1)
io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(h)
os.replace(p + ".tmp", p)
print("ok")
