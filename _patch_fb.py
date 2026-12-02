# -*- coding: utf-8 -*-
import io, os

# ================= cloud.js =================
p = "cloud.js"
c = io.open(p, encoding="utf-8-sig", newline="").read()

a = "  window.CloudAuth = {"
add = """  /* ===== 玩家反馈（bug / 建议 / 其他）===== */
  function fbSend(kind, body, contact) {
    var v = String(body || '').replace(/\\s+/g, ' ').trim().slice(0, 300);
    if (v.length < 4) return Promise.resolve({ ok: false, msg: '多写几个字吧' });
    if (!cloud) return Promise.resolve({ ok: false, msg: '云端没连上，刷新后重试' });
    return self().then(function (w) {
      return send(db.from('ls_feedback').insert([{
        uid: w.uid, name: w.name, kind: String(kind || 'bug').slice(0, 8),
        body: v, contact: String(contact || '').trim().slice(0, 60)
      }]).then(function () { return { ok: true }; });
    }).catch(function (e) { return { ok: false, msg: errMsg(e) }; });
  }

  function fbList(limit) {
    if (!cloud) return Promise.resolve([]);
    return ensureAuth().then(function () {
      return send(db.from('ls_feedback').select('id,name,kind,body,contact,handled,created_at')
        .order('created_at', { ascending: false }).limit(limit || 40));
    }).then(function (res) {
      return (res.data || []).map(function (r) {
        return { id: r.id, name: r.name || '路人', kind: r.kind || 'bug', body: r.body || '',
                 contact: r.contact || '', handled: !!r.handled, t: r.created_at };
      });
    }).catch(function () { return []; });
  }

  function fbHandle(id, on) {
    return ensureAuth().then(function () {
      return send(db.from('ls_feedback').update({ handled: !!on }).eq('id', id));
    }).then(function () { return true; }).catch(function () { return false; });
  }

"""
assert a in c
c = c.replace(a, add + a, 1)

a = "    chatList: chatList, chatSend: chatSend, chatSelf: self"
b = "    chatList: chatList, chatSend: chatSend, chatSelf: self,\n    fbSend: fbSend, fbList: fbList, fbHandle: fbHandle"
assert a in c
c = c.replace(a, b, 1)
io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(c)
os.replace(p + ".tmp", p)

# ================= HTML =================
p = "game.html"
h = io.open(p, encoding="utf-8-sig", newline="").read()

a = """          <div class="set-row danger"><span>重置账号</span><button id="reset" class="ghost sm">重置</button></div>"""
b = """          <div class="set-row"><span>遇到卡住 / 有想法</span><button id="fbOpen" class="ghost sm">🐞 反馈</button></div>
          <p class="panel-note">按钮不好按、卡顿、想加玩法，都可以写给我们。</p>
          <div id="fbInbox" style="display:none">
            <div class="set-row"><span>📮 反馈收件箱</span><button id="fbRefresh" class="ghost sm">刷新</button></div>
            <div id="fbList" class="fb-list"></div>
          </div>
          <div class="set-row danger"><span>重置账号</span><button id="reset" class="ghost sm">重置</button></div>"""
assert a in h
h = h.replace(a, b, 1)

a = """<!-- 支持作者 -->"""
b = """<!-- 反馈 -->
<div class="overlay" id="fbOverlay">
  <div class="card fb-card">
    <h2>🐞 反馈 / 建议</h2>
    <div class="fb-kinds">
      <button type="button" class="fb-kind on" data-kind="bug">卡住了</button>
      <button type="button" class="fb-kind" data-kind="idea">有想法</button>
      <button type="button" class="fb-kind" data-kind="other">其他</button>
    </div>
    <textarea id="fbBody" maxlength="300" placeholder="具体说说：哪一步卡住、哪个按钮不好按、想要什么功能…"></textarea>
    <input id="fbContact" maxlength="60" placeholder="联系方式（可选，想收到回复再填）">
    <div class="fb-acts">
      <button type="button" id="fbCancel" class="ghost">取消</button>
      <button type="button" id="fbSend" class="primary">提交</button>
    </div>
  </div>
</div>

<!-- 支持作者 -->"""
assert a in h
h = h.replace(a, b, 1)

a = """  .tech-fold {"""
b = """  .fb-card { width: min(340px, 88vw); text-align: left; }
  .fb-card h2 { text-align: center; }
  .fb-kinds { display: flex; gap: 8px; margin: 4px 0 12px; }
  .fb-kind {
    flex: 1; padding: 9px 0; border-radius: 14px; font: inherit; font-size: 11.5px;
    color: #8A6A46; background: #FFF8EA; border: 1px solid rgba(203,169,126,.5);
    cursor: pointer;
  }
  .fb-kind.on { background: linear-gradient(180deg,#FADCA6,#F3C67C); color: #6B3E16; border-color: #DDA85E; font-weight: 800; }
  .fb-card textarea, .fb-card input {
    width: 100%; box-sizing: border-box; margin-bottom: 9px; padding: 11px 13px;
    border-radius: 15px; border: 1px solid rgba(203,169,126,.5); background: #fff;
    font: inherit; font-size: 12.5px; color: #5C3A1A; outline: none; resize: none;
  }
  .fb-card textarea { height: 108px; line-height: 1.5; }
  .fb-acts { display: flex; gap: 9px; justify-content: flex-end; margin-top: 2px; }
  .fb-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }
  .fb-item { padding: 9px 12px; border-radius: 13px; background: rgba(255,255,255,.86);
    border: 1px solid rgba(203,169,126,.3); font-size: 11.5px; color: #5C3A1A; line-height: 1.5; }
  .fb-item .fb-h { display: flex; justify-content: space-between; gap: 8px; font-size: 10px; color: #A8845E; margin-bottom: 4px; }
  .fb-item .fb-tag { padding: 1px 6px; border-radius: 8px; background: #F3DFC2; color: #8A5A22; }
  .fb-item.handled { opacity: .55; }
  .tech-fold {"""
assert a in h
h = h.replace(a, b, 1)
io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(h)
os.replace(p + ".tmp", p)

# ================= JS =================
p = "game.js"
s = io.open(p, encoding="utf-8-sig", newline="").read()

a = """  $('menuBtn').onclick = function () { openMenu(); };"""
b = """  $('menuBtn').onclick = function () { openMenu(); };

  /* ===================== 玩家反馈 ===================== */
  var FB_ADMIN = '管理猿', fbKind = 'bug', fbCache = [];

  function fbWho() {
    var m = window.CloudAuth && CloudAuth.me && CloudAuth.me();
    return m && m.user ? m.user : '';
  }
  function fbOpenPanel() {
    fbKind = 'bug';
    Array.prototype.forEach.call(document.querySelectorAll('.fb-kind'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-kind') === 'bug');
    });
    $('fbBody').value = '';
    $('fbContact').value = '';
    $('fbOverlay').classList.add('show');
    setTimeout(function () { try { $('fbBody').focus(); } catch (e) {} }, 260);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.fb-kind'), function (b) {
    b.addEventListener('click', function () {
      fbKind = b.getAttribute('data-kind');
      Array.prototype.forEach.call(document.querySelectorAll('.fb-kind'), function (x) {
        x.classList.toggle('on', x === b);
      });
    });
  });
  $('fbOpen').addEventListener('click', fbOpenPanel);
  $('fbCancel').addEventListener('click', function () { $('fbOverlay').classList.remove('show'); });
  $('fbOverlay').addEventListener('click', function (e) {
    if (e.target === this) this.classList.remove('show');
  });
  $('fbSend').addEventListener('click', function () {
    var btn = $('fbSend');
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = '……';
    CloudAuth.fbSend(fbKind, $('fbBody').value, $('fbContact').value).then(function (r) {
      btn.disabled = false;
      btn.textContent = '提交';
      if (r.ok) {
        $('fbOverlay').classList.remove('show');
        toast('收到了，谢谢你');
        if (fbWho() === FB_ADMIN) loadFeedback();
      } else {
        toast(r.msg || '提交失败');
      }
    });
  });

  function fbKindName(k) { return k === 'idea' ? '💡 想法' : (k === 'other' ? '💬 其他' : '🐞 卡住'); }
  function loadFeedback() {
    var box = $('fbList');
    if (!box) return;
    box.innerHTML = '<div class="fb-item">加载中…</div>';
    CloudAuth.fbList(40).then(function (list) {
      fbCache = list;
      if (!list.length) { box.innerHTML = '<div class="fb-item">还没有人反馈</div>'; return; }
      box.innerHTML = list.map(function (f) {
        return '<div class="fb-item' + (f.handled ? ' handled' : '') + '" data-fb="' + f.id + '">' +
          '<div class="fb-h"><span><span class="fb-tag">' + fbKindName(f.kind) + '</span> ' +
            (f.name || '路人') + '</span><span>' + chatTime(f.t) + '</span></div>' +
          f.body.replace(/[<>]/g, '') +
          (f.contact ? '<div class="fb-h" style="margin-top:5px">联系：' + f.contact.replace(/[<>]/g, '') + '</div>' : '') +
          '<div class="fb-h" style="margin-top:6px"><span>' + (f.handled ? '已处理' : '点击标记已处理') + '</span></div>' +
          '</div>';
      }).join('');
      Array.prototype.forEach.call(box.children, function (el) {
        el.addEventListener('click', function () {
          var id = +el.getAttribute('data-fb');
          var cur = fbCache.filter(function (x) { return x.id === id; })[0];
          if (!cur) return;
          CloudAuth.fbHandle(id, !cur.handled).then(function (ok) { if (ok) loadFeedback(); });
        });
      });
    });
  }
  function syncFeedbackAdmin() {
    var box = $('fbInbox');
    if (!box) return;
    var isAdmin = fbWho() === FB_ADMIN;
    box.style.display = isAdmin ? '' : 'none';
    if (isAdmin) loadFeedback();
  }
  $('fbRefresh').addEventListener('click', loadFeedback);"""
assert a in s
s = s.replace(a, b, 1)

a = """    $('panelScroll').scrollTop = 0;
    p.render();"""
b = """    $('panelScroll').scrollTop = 0;
    p.render();
    if (p.id === 'set') syncFeedbackAdmin();"""
assert a in s
s = s.replace(a, b, 1)

io.open(p + ".tmp", "w", encoding="utf-8", newline="").write(s)
os.replace(p + ".tmp", p)
print("ok")
