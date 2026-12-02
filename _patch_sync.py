# -*- coding: utf-8 -*-
import io, os

# ---------- cloud.js：删除云端存档 ----------
p = "cloud.js"
c = io.open(p, encoding="utf-8-sig", newline="").read()

a = """  function savePull() {"""
b = """  function saveClear() {
    if (!cloud) return Promise.resolve(false);
    return self().then(function (w) {
      if (!w || !w.logged) return false;
      return send(db.from('ls_save').delete().eq('uid', w.uid)).then(function () { return true; });
    }).catch(function () { return false; });
  }

  function savePull() {"""
assert a in c
c = c.replace(a, b, 1)

a = "    savePush: savePush, savePull: savePull"
b = "    savePush: savePush, savePull: savePull, saveClear: saveClear"
assert a in c
c = c.replace(a, b, 1)
io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(c)
os.replace(p + ".tmp", p)

# ---------- game.js ----------
p = "game.js"
s = io.open(p, encoding="utf-8-sig", newline="").read()

start = "  /* ===================== 云存档（防丢档） ===================== */"
end = """  setTimeout(cloudRestore, 2200);
  window.addEventListener('cloudbase-ready', function () { setTimeout(cloudRestore, 300); });"""
i0 = s.index(start)
i1 = s.index(end) + len(end)
new = """  /* ===================== 云存档（防丢档 + 账号隔离） ===================== */
  var cloudSaveTimer = 0, curSyncUser = '', accWatchTimer = 0;
  var SAVE_OWNER_KEY = 'ls_save_owner';     /* 本地这份档属于哪个账号 */

  function cloudUser() {
    var m = window.CloudAuth && CloudAuth.me && CloudAuth.me();
    return (m && m.user) ? m.user : '';
  }
  function ownerGet() { try { return localStorage.getItem(SAVE_OWNER_KEY) || ''; } catch (e) { return ''; } }
  function ownerSet(u) { try { localStorage.setItem(SAVE_OWNER_KEY, u || ''); } catch (e) {} }
  function localTechCount() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
    return (o && o.tech) ? Object.keys(o.tech).length : 0;
  }
  /* 立刻把本地档推到云端（不等节流） */
  function cloudSaveNow() {
    if (!window.CloudAuth || !CloudAuth.isCloud || !CloudAuth.isCloud()) return;
    var u = cloudUser();
    if (!u) return;
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
    if (!raw) return;
    ownerSet(u);
    CloudAuth.savePush(raw);
  }
  function cloudSaveSoon() {
    if (!window.CloudAuth || !CloudAuth.isCloud || !CloudAuth.isCloud() || !cloudUser()) return;
    if (cloudSaveTimer) return;
    cloudSaveTimer = setTimeout(function () {
      cloudSaveTimer = 0;
      cloudSaveNow();
    }, 2500);
  }
  function reloadSoon(msg) {
    if (msg) toast(msg);
    setTimeout(function () { location.reload(); }, 1100);
  }
  /* 换账号：本地是上一个账号的档，不能带过去 */
  function cloudSwitchTo(u) {
    CloudAuth.savePull().then(function (d) {
      var n = (d && d.tech) ? Object.keys(d.tech).length : 0;
      ownerSet(u);
      if (n > 0) {
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) {}
        reloadSoon('已切换到该账号的存档');
      } else {
        /* 这个账号云端还没有档：开新档，别把上个账号的进度算到它头上 */
        try {
          localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 4, bag: 0, toilet: 0, vesselLevel: 0,
            autoOn: true, lastAutoAt: Date.now(), autoOfflineMs: 600000, holdSince: 0,
            items: {}, equipped: {}, rawPoop: 0, tech: {}, daily: null }));
        } catch (e) {}
        reloadSoon('新账号 · 从头开始');
      }
    });
  }
  /* 账号监听：登录 / 登出 / 换号 / 刷新后回填，每 2.5 秒核对一次 */
  function watchAccount() {
    var u = cloudUser();
    if (u === curSyncUser) return;
    var prev = curSyncUser;
    curSyncUser = u;
    if (!u) {                          /* 登出：本地档留着，记下它属于谁 */
      if (prev) ownerSet(prev);
      return;
    }
    var owner = ownerGet();
    if (owner && owner !== u) {        /* 换账号 */
      cloudSwitchTo(u);
      return;
    }
    ownerSet(u);                       /* 同账号或首次登录：本地有进度就以本地为准 */
    if (localTechCount() > 0) { cloudSaveNow(); return; }
    CloudAuth.savePull().then(function (d) {
      if (d && d.tech && Object.keys(d.tech).length > 0) {
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) {}
        reloadSoon('已从云端恢复存档');
      }
    });
  }
  setTimeout(watchAccount, 1600);
  accWatchTimer = setInterval(watchAccount, 2500);
  /* 页面被隐藏 / 关闭前，把还没推上去的那几秒进度补上 */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') cloudSaveNow();
  });
  window.addEventListener('pagehide', cloudSaveNow);"""

s = s[:i0] + new + s[i1:]

# doReset：一并清掉归属标记与云端存档，避免刷新后被旧档回灌
a = """    ['ls_save_v1', 'ls_best', 'ls_combo_best', 'ls_skin', TECH_COLLAPSE_KEY].forEach(function (k) {
      try { localStorage.removeItem(k); } catch (e) {}
    });"""
b = """    ['ls_save_v1', 'ls_best', 'ls_combo_best', 'ls_skin', TECH_COLLAPSE_KEY, 'ls_save_owner'].forEach(function (k) {
      try { localStorage.removeItem(k); } catch (e) {}
    });
    /* 云端档也删掉，否则刷新时会被"空档自动恢复"拉回旧进度 */
    if (window.CloudAuth && CloudAuth.saveClear) CloudAuth.saveClear();"""
assert a in s
s = s.replace(a, b, 1)

io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(s)
os.replace(p + ".tmp", p)
print("ok")
