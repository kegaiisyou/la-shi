# -*- coding: utf-8 -*-
import io, os

# ================= cloud.js：云存档 =================
p = "cloud.js"
c = io.open(p, encoding="utf-8-sig", newline="").read()

a = "  window.CloudAuth = {"
add = """  /* ===== 云存档：登录用户的完整进度备份，防止清缓存/换设备丢档 ===== */
  function savePush(data) {
    if (!cloud) return Promise.resolve(false);
    return self().then(function (w) {
      if (!w || !w.logged) return false;
      var row = { uid: w.uid, data: data || {}, updated_at: new Date().toISOString() };
      return send(db.from('ls_save').select('uid').eq('uid', w.uid).limit(1)).then(function (res) {
        var has = (res.data || []).length > 0;
        var q = has
          ? db.from('ls_save').update({ data: row.data, updated_at: row.updated_at }).eq('uid', w.uid)
          : db.from('ls_save').insert([row]);
        return send(q).then(function () { return true; });
      });
    }).catch(function () { return false; });
  }

  function savePull() {
    if (!cloud) return Promise.resolve(null);
    return self().then(function (w) {
      if (!w || !w.logged) return null;
      return send(db.from('ls_save').select('data').eq('uid', w.uid).limit(1));
    }).then(function (res) {
      var r = (res.data || [])[0];
      return (r && r.data) ? r.data : null;
    }).catch(function () { return null; });
  }

"""
assert a in c
c = c.replace(a, add + a, 1)

a = "    fbSend: fbSend, fbList: fbList, fbHandle: fbHandle"
b = "    fbSend: fbSend, fbList: fbList, fbHandle: fbHandle,\n    savePush: savePush, savePull: savePull"
assert a in c
c = c.replace(a, b, 1)
io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(c)
os.replace(p + ".tmp", p)

# ================= game.html：CSS =================
p = "game.html"
h = io.open(p, encoding="utf-8-sig", newline="").read()

a = "  .tech-fold {"
b = """  /* 连击增益时的表情状态：害羞 / 上火 / 火力全开 */
  .mood { opacity: 0; transition: opacity .22s ease; pointer-events: none; }
  .poop.mood-shy .mood-shy,
  .poop.mood-angry .mood-angry,
  .poop.mood-fire .mood-fire { opacity: 1; }
  .poop.mood-shy .eyes, .poop.mood-angry .eyes, .poop.mood-fire .eyes,
  .poop.mood-shy .mouth-smile, .poop.mood-angry .mouth-smile, .poop.mood-fire .mouth-smile,
  .poop.mood-shy .mouth-open, .poop.mood-angry .mouth-open, .poop.mood-fire .mouth-open { opacity: 0; }
  .poop.mood-shy .poop-svg { filter: drop-shadow(0 0 9px rgba(245,140,175,.55)); }
  .poop.mood-angry .poop-svg { filter: drop-shadow(0 0 9px rgba(222,84,54,.55)); }
  .poop.mood-fire .poop-svg { filter: drop-shadow(0 0 12px rgba(255,150,52,.8)); }
  #menuBtn { position: relative; }
  #menuBtn.dot::after {
    content: ''; position: absolute; top: 7px; right: 7px; width: 8px; height: 8px;
    border-radius: 50%; background: #E4703E; box-shadow: 0 0 0 2px rgba(255,248,232,.92);
  }
  .tech-fold {"""
assert a in h
h = h.replace(a, b, 1)
io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(h)
os.replace(p + ".tmp", p)

# ================= game.js =================
p = "game.js"
s = io.open(p, encoding="utf-8-sig", newline="").read()

# 1) 表情图层：face() 里追加
a = """      '<g class="mouth-open">' +
        '<ellipse cx="105" cy="146" rx="9" ry="10.5" fill="#3B2213"/>' +
        '<ellipse cx="105" cy="151.5" rx="5.2" ry="4.2" fill="#E2797A" opacity=".9"/>' +
      '</g>' +
    '</g>';"""
b = """      '<g class="mouth-open">' +
        '<ellipse cx="105" cy="146" rx="9" ry="10.5" fill="#3B2213"/>' +
        '<ellipse cx="105" cy="151.5" rx="5.2" ry="4.2" fill="#E2797A" opacity=".9"/>' +
      '</g>' +
      '<g class="mood mood-shy">' +
        '<path d="M82 121 Q89 112 96 121" fill="none" stroke="#2E1C0F" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M114 121 Q121 112 128 121" fill="none" stroke="#2E1C0F" stroke-width="3.4" stroke-linecap="round"/>' +
        '<ellipse cx="71" cy="136" rx="11" ry="6" fill="#F2808C" opacity=".6"/>' +
        '<ellipse cx="139" cy="136" rx="11" ry="6" fill="#F2808C" opacity=".6"/>' +
        '<path d="M148 92 c2.4-5.6 9.6-5.6 9.6 .6 0 4.4-5.2 8.8-9.6 12.2-4.4-3.4-9.6-7.8-9.6-12.2 0-6.2 7.2-6.2 9.6-.6z" fill="#F07A9A" opacity=".92"/>' +
      '</g>' +
      '<g class="mood mood-angry">' +
        '<path d="M80 108 L97 115" stroke="#5C2A16" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M130 108 L113 115" stroke="#5C2A16" stroke-width="3.6" stroke-linecap="round"/>' +
        '<ellipse cx="89" cy="123" rx="4.6" ry="5.4" fill="#C2392E"/>' +
        '<ellipse cx="121" cy="123" rx="4.6" ry="5.4" fill="#C2392E"/>' +
        '<path d="M96 147 Q105 139 114 147" fill="none" stroke="#2E1C0F" stroke-width="3.4" stroke-linecap="round"/>' +
        '<path d="M95 103 q7 -11 14 -4" fill="none" stroke="#FFF6E6" stroke-width="3" opacity=".8"/>' +
        '<path d="M125 103 q-7 -11 -14 -4" fill="none" stroke="#FFF6E6" stroke-width="3" opacity=".8"/>' +
      '</g>' +
      '<g class="mood mood-fire">' +
        '<path d="M100 62 c4-12 12-16 16-9 3-8 12-9 14 0 1 6-3 11-8 14z" fill="#FF9A3C" opacity=".92"/>' +
        '<path d="M104 64 c3-7 8-9 10-4 2-5 7-5 8 1 -1 4-5 7-9 8z" fill="#FFD46B" opacity=".95"/>' +
        '<ellipse cx="89" cy="121" rx="5.2" ry="6.2" fill="#FF8A3C"/>' +
        '<ellipse cx="121" cy="121" rx="5.2" ry="6.2" fill="#FF8A3C"/>' +
        '<ellipse cx="89" cy="120" rx="1.8" ry="2.2" fill="#FFF3D0"/>' +
        '<ellipse cx="121" cy="120" rx="1.8" ry="2.2" fill="#FFF3D0"/>' +
        '<ellipse cx="105" cy="146" rx="9" ry="10.5" fill="#3B2213"/>' +
        '<ellipse cx="105" cy="151.5" rx="5.2" ry="4.2" fill="#E2797A" opacity=".9"/>' +
      '</g>' +
    '</g>';"""
assert a in s
s = s.replace(a, b, 1)

# 2) setMood + buff HUD
a = """  function updateComboBuffHud() {
    if (!comboBuffEl) return;
    var left = comboBuffUntil - Date.now();
    if (left > 0) {
      comboEl.classList.add('boost');
      comboBuffEl.textContent = '⚡' + (left / 1000).toFixed(1) + 's';
    } else {
      comboEl.classList.remove('boost');
      if (comboBuffEl.textContent) comboBuffEl.textContent = '';
    }
  }"""
b = """  /* 增益期间的心情：3 害羞、8 上火、18 火力全开，只在持续时间内出现 */
  function setMood(lv) {
    var el = $('poop');
    if (!el) return;
    el.classList.remove('mood-shy', 'mood-angry', 'mood-fire');
    if (lv >= 3) el.classList.add('mood-fire');
    else if (lv === 2) el.classList.add('mood-angry');
    else if (lv === 1) el.classList.add('mood-shy');
  }
  function moodLv() {
    if (comboBuffLv >= 18) return 3;
    if (comboBuffLv >= 8) return 2;
    if (comboBuffLv >= 3) return 1;
    return 0;
  }
  function updateComboBuffHud() {
    if (!comboBuffEl) return;
    var left = comboBuffUntil - Date.now();
    if (left > 0) {
      var lv = moodLv();
      comboEl.classList.add('boost');
      comboBuffEl.textContent = (lv === 3 ? '🔥' : lv === 2 ? '😤' : '😊') + (left / 1000).toFixed(1) + 's';
      setMood(lv);
    } else {
      comboEl.classList.remove('boost');
      if (comboBuffEl.textContent) comboBuffEl.textContent = '';
      setMood(0);
    }
  }"""
assert a in s
s = s.replace(a, b, 1)

# buff 触发后立刻刷新一次
a = """        banner('蓄力加速 +' + Math.round(comboBuffBonus() * 100) + '%');"""
b = """        updateComboBuffHud();
        banner('蓄力加速 +' + Math.round(comboBuffBonus() * 100) + '%');"""
assert a in s
s = s.replace(a, b, 1)

# 3) 云存档：persist 末尾 push
a = """    setLocalBest(bag);
  }

  /* ============================================================
     3. 画布与粒子"""
b = """    setLocalBest(bag);
    cloudSaveSoon();
  }

  /* ============================================================
     3. 画布与粒子"""
assert a in s
s = s.replace(a, b, 1)

# 4) 云存档函数 + 反馈红点，挂在 menuBtn 之后
a = """  $('menuBtn').onclick = function () { openMenu(); };"""
b = """  $('menuBtn').onclick = function () { openMenu(); };

  /* ===================== 云存档（防丢档） ===================== */
  var cloudSaveTimer = 0, cloudRestoreDone = false;
  function cloudUser() {
    var m = window.CloudAuth && CloudAuth.me && CloudAuth.me();
    return (m && m.user) ? m.user : '';
  }
  function cloudSaveSoon() {
    if (!window.CloudAuth || !CloudAuth.isCloud || !CloudAuth.isCloud() || !cloudUser()) return;
    if (cloudSaveTimer) return;
    cloudSaveTimer = setTimeout(function () {
      cloudSaveTimer = 0;
      var raw = null;
      try { raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
      if (raw) CloudAuth.savePush(raw);
    }, 5000);
  }
  function cloudRestore() {
    if (cloudRestoreDone) return;
    if (!window.CloudAuth || !CloudAuth.isCloud || !CloudAuth.isCloud() || !cloudUser()) return;
    cloudRestoreDone = true;
    var o = null;
    try { o = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) {}
    var localTech = (o && o.tech) ? Object.keys(o.tech).length : 0;
    if (localTech > 0) { cloudSaveSoon(); return; }   /* 本地有进度，直接备份上去 */
    CloudAuth.savePull().then(function (d) {
      if (!d) return;
      var n = (d.tech && typeof d.tech === 'object') ? Object.keys(d.tech).length : 0;
      if (n <= 0) return;
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(d));
        toast('已从云端恢复存档');
        setTimeout(function () { location.reload(); }, 1100);
      } catch (e) {}
    });
  }
  setTimeout(cloudRestore, 2200);
  window.addEventListener('cloudbase-ready', function () { setTimeout(cloudRestore, 300); });"""
assert a in s
s = s.replace(a, b, 1)

# 5) 红点：管理员 + 未处理反馈
a = """  function syncFeedbackAdmin() {
    var box = $('fbInbox');
    if (!box) return;
    var isAdmin = fbWho() === FB_ADMIN;
    box.style.display = isAdmin ? '' : 'none';
    if (isAdmin) loadFeedback();
  }"""
b = """  function syncFeedbackAdmin() {
    var box = $('fbInbox');
    if (!box) return;
    var isAdmin = fbWho() === FB_ADMIN;
    box.style.display = isAdmin ? '' : 'none';
    if (isAdmin) loadFeedback();
    fbBadge();
  }
  function fbBadge() {
    var btn = $('menuBtn');
    if (!btn) return;
    if (fbWho() !== FB_ADMIN) { btn.classList.remove('dot'); return; }
    CloudAuth.fbList(40).then(function (list) {
      var n = list.filter(function (f) { return !f.handled; }).length;
      btn.classList.toggle('dot', n > 0);
    });
  }
  setTimeout(fbBadge, 3200);"""
assert a in s
s = s.replace(a, b, 1)

io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(s)
os.replace(p + ".tmp", p)
print("ok")
