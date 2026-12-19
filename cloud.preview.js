/* Supabase 账号层（2026.12 起替代 CloudBase PG；CloudBase 静态托管仍保留）
 * 使用 @supabase/supabase-js（vendor/supabase.min.js UMD）+ 匿名登录 + 自建账号表 ls_users
 * 暴露 window.CloudAuth
 * 注意：username 才是字段名（user 是 PG 保留字）；本地登录态仍用 me.user
 * db 接口形状与原 CloudBase rdb() 一致：from().select().eq()... / rpc()，
 * 所以业务函数（register、login、room*、save* 等）全部不变。
 */
(function () {
  var CFG = window.LS_CONFIG || {};
  var app = null, db = null, cloud = false;

  function enabled() {
    var sb = CFG.SUPABASE;
    return !!(sb && sb.URL && sb.ANON_KEY && typeof window.supabase !== 'undefined');
  }

  function init() {
    if (!enabled()) return false;
    try {
      var sb = CFG.SUPABASE;
      app = window.supabase.createClient(sb.URL, sb.ANON_KEY, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          storage: localStorage,
          storageKey: 'ls_sb_auth'
        }
      });
      db = app;
      cloud = true;
      return true;
    } catch (e) {
      console.warn('[Supabase] init failed', e);
      cloud = false;
      return false;
    }
  }

  function ensureAuth() {
    if (!cloud) return Promise.resolve(false);
    return app.auth.getSession().then(function (res) {
      if (res.data && res.data.session) return true;
      return app.auth.signInAnonymously().then(function () { return true; });
    });
  }

  /* 当前匿名登录的 uid（JWT sub = auth.users.id），用于把账号绑定到一个匿名身份，防止脚本批量注册 */
  function anonUid() {
    if (!cloud) return Promise.resolve('');
    return app.auth.getSession().then(function (res) {
      var u = res.data && res.data.session && res.data.session.user;
      return u ? String(u.id) : '';
    }).catch(function () { return ''; });
  }
  /* TapTap 一键登录用：把当前匿名会话的 JWT 交给开发者服务端验证，
     服务端由此拿到可信 uid，不信任前端明文传 uid（防止把别人身份绑到自己设备）。 */
  function anonToken() {
    if (!cloud) return Promise.resolve('');
    return app.auth.getSession().then(function (res) {
      var s = res.data && res.data.session;
      return (s && s.access_token) ? String(s.access_token) : '';
    }).catch(function () { return ''; });
  }

  function errMsg(e) { return (e && (e.message || e.msg)) || String(e); }

  function hash(pass, salt) {
    var bytes = new TextEncoder().encode(salt + '|' + pass);
    return crypto.subtle.digest('SHA-256', bytes).then(function (buf) {
      var hex = '';
      new Uint8Array(buf).forEach(function (b) { hex += ('0' + b.toString(16)).slice(-2); });
      return hex;
    });
  }

  function sanitize(u) {
    return String(u || '').trim().toLowerCase().replace(/[^a-z0-9_\u4e00-\u9fa5]/g, '').slice(0, 20);
  }

  function passCheck(p) {
    p = String(p || '');
    if (p.length < 6) return '密码至少 6 位';
    if (p.length > 32) return '密码最多 32 位';
    return null;
  }

  function send(q) {
    return Promise.resolve(q).then(function (res) {
      if (res && res.error) {
        /* Supabase 触发器异常（EMPTY/SLOW_DOWN 等）放在 details，CloudBase 放在 message */
        var msg = res.error.message || res.error.details || String(res.error);
        throw new Error(msg);
      }
      return res || {};
    });
  }

  function rpcCall(name, args) {
    return send(db.rpc(name, args)).then(function (res) { return res.data; });
  }

  function rpcMissing(e) {
    return /Could not find the function|function .* does not exist|PGRST202|does not exist/i.test(errMsg(e));
  }

  function normalizeEmail(v) {
    var e = String(v || '').trim().toLowerCase();
    return e && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) ? e : '';
  }

  /* 旧库兼容：0002 迁移执行前仍走原来的直连逻辑；执行后新客户端走 RPC */
  function legacyRegister(u, password) {
    return ensureAuth().then(function () {
      return anonUid();
    }).then(function (uid) {
      if (!uid) return { ok: false, msg: '无法获取设备身份，请稍后重试' };
      return send(db.from(CFG.TABLE).select('id').eq('anon_uid', uid)).then(function (bound) {
        if (bound.data && bound.data.length) return { ok: false, msg: '当前设备已注册过账号，请勿重复注册' };
        return send(db.from(CFG.TABLE).select('id').eq('username', u)).then(function (res) {
          if (res.data && res.data.length) return { ok: false, msg: '用户名已被占用' };
          var salt = Math.random().toString(36).slice(2) + Date.now().toString(36);
          return hash(password, salt).then(function (h) {
            return send(db.from(CFG.TABLE).insert({
              username: u, nickname: u, salt: salt, pass: h,
              best: 0, created_at: Date.now(), anon_uid: uid
            })).then(function () { return { ok: true, msg: '注册成功，请登录' }; });
          });
        });
      });
    }).catch(function (e) { return { ok: false, msg: errMsg(e) }; });
  }

  function register(username, password, email) {
    var u = sanitize(username);
    var e = normalizeEmail(email);
    if (u.length < 2) return Promise.resolve({ ok: false, msg: '用户名至少 2 个字符' });
    var pe = passCheck(password);
    if (pe) return Promise.resolve({ ok: false, msg: pe });
    if (email && !e) return Promise.resolve({ ok: false, msg: '邮箱格式不正确' });
    if (!cloud) return Promise.resolve({ ok: false, msg: '未启用云端模式' });

    return ensureAuth().then(function () {
      return rpcCall('ls_register', { p_username: u, p_password: String(password), p_email: e || null });
    }).then(function (r) {
      if (r && r.ok === false) return r;
      if (!r || r.ok !== true) return { ok: false, msg: '注册失败，请稍后重试' };
      if (!e) return { ok: true, msg: '注册成功，请登录' };
      return bindEmail(e, password).then(function (b) {
        return {
          ok: true, email: e, emailBound: !!(b && b.ok),
          msg: (b && b.ok) ? '注册成功，请查收邮箱验证' : '注册成功；邮箱验证未完成，可稍后在设置里重试'
        };
      });
    }).catch(function (err) {
      if (!rpcMissing(err)) return { ok: false, msg: errMsg(err) };
      return legacyRegister(u, password);
    });
  }

  function finishLogin(me, identifier, password, remember, bound) {
    if (!me.email && identifier && String(identifier).indexOf('@') >= 0) me.email = identifier;
    setMe(me);
    try { localStorage.removeItem('ls_logout'); } catch (e) {}
    if (remember === false) clearCred(); else saveCred(identifier, password);
    return { ok: true, msg: '登录成功', me: me, bound: bound !== false };
  }

  function emailLogin(email, password, remember) {
    var e = normalizeEmail(email);
    if (!e) return Promise.resolve({ ok: false, msg: '邮箱格式不正确' });
    return ensureAuth().then(function () {
      return app.auth.signInWithPassword({ email: e, password: String(password) });
    }).then(function (res) {
      if (res && res.error) throw new Error(res.error.message || res.error);
      return rpcCall('ls_email_login', { p_email: e });
    }).then(function (r) {
      if (!r || r.ok !== true) return { ok: false, msg: (r && r.msg) || '邮箱登录失败' };
      return finishLogin({ user: r.user, nickname: r.nickname || r.user, email: r.email || e }, e, password, remember, true);
    }).catch(function (err) { return { ok: false, msg: errMsg(err) }; });
  }

  function legacyLogin(u, password, remember) {
    return ensureAuth().then(function () {
      return send(db.from(CFG.TABLE).select('id,username,nickname,salt,pass,best').eq('username', u));
    }).then(function (res) {
      var rec = res.data && res.data[0];
      if (!rec) return { ok: false, msg: '用户不存在' };
      return hash(password, rec.salt).then(function (h) {
        if (h !== rec.pass) return { ok: false, msg: '密码错误' };
        var me = { user: u, nickname: rec.nickname || u };
        setMe(me);
        try { localStorage.removeItem('ls_logout'); } catch (e) {}
        if (remember === false) clearCred(); else saveCred(u, password);
        return claimDevice(u, password).then(function (bound) {
          return { ok: true, msg: '登录成功', me: me, bound: bound };
        });
      });
    }).catch(function (e) { return { ok: false, msg: errMsg(e) }; });
  }

  function login(identifier, password, remember) {
    var raw = String(identifier || '').trim();
    if (raw.indexOf('@') >= 0) return emailLogin(raw, password, remember);
    var u = sanitize(raw);
    if (!cloud) return Promise.resolve({ ok: false, msg: '未启用云端模式' });
    return ensureAuth().then(function () {
      return rpcCall('ls_login', { p_username: u, p_password: String(password) });
    }).then(function (r) {
      if (!r || r.ok !== true) return { ok: false, msg: (r && r.msg) || '登录失败' };
      return finishLogin({ user: r.user, nickname: r.nickname || r.user, email: r.email || null }, u, password, remember, true);
    }).catch(function (err) {
      if (!rpcMissing(err)) return { ok: false, msg: errMsg(err) };
      return legacyLogin(u, password, remember);
    });
  }

  /* 给已登录账号绑定/更换邮箱；Supabase 会先发验证邮件 */
  function bindEmail(email, password) {
    var e = normalizeEmail(email);
    if (!e) return Promise.resolve({ ok: false, msg: '邮箱格式不正确' });
    if (!cloud) return Promise.resolve({ ok: false, msg: '未启用云端模式' });
    return ensureAuth().then(function () {
      return app.auth.updateUser({ email: e, password: password ? String(password) : undefined });
    }).then(function (res) {
      if (res && res.error) throw new Error(res.error.message || res.error);
      return app.auth.refreshSession().then(function () { return true; }).catch(function () { return true; });
    }).then(function () {
      return rpcCall('ls_bind_email', { p_email: e });
    }).then(function (ok) {
      return { ok: !!ok, msg: ok ? '邮箱已绑定' : '验证邮件已发送，完成验证后邮箱才生效' };
    }).catch(function (err) { return { ok: false, msg: errMsg(err) }; });
  }

  /* 记住账号密码：编码后同步到短地址顶层，避免 iframe 被浏览器隔离后丢失；不是加密，公共设备请勿勾选 */
  var CRED_KEY = 'ls_cred';
  var CLEAR_KEY = 'ls_cred_cleared';
  var PAGES_ORIGIN = 'https://kegaiisyou.github.io';
  var bridgeFrame = null;

  function encodeCred(c) { return btoa(encodeURIComponent(JSON.stringify({ u: c.u, p: c.p }))); }
  function decodeCred(s) {
    try {
      if (!s) return null;
      var o = JSON.parse(decodeURIComponent(atob(s)));
      return (o && o.u && o.p) ? { u: o.u, p: o.p } : null;
    } catch (e) { return null; }
  }
  var memCred = '';
  function localCredString() {
    try { var v = localStorage.getItem(CRED_KEY); if (v) { memCred = v; return v; } } catch (e) {}
    return memCred || '';
  }
  function isCleared() { try { return localStorage.getItem(CLEAR_KEY) === '1'; } catch (e) { return false; } }
  function markCleared(on) {
    try { if (on) localStorage.setItem(CLEAR_KEY, '1'); else localStorage.removeItem(CLEAR_KEY); } catch (e) {}
  }
  function allowedBridgeOrigin(origin) {
    var o = String(origin || '');
    return o === PAGES_ORIGIN || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  }
  function parentOrigin() {
    try {
      if (location.ancestorOrigins && location.ancestorOrigins.length)
        return location.ancestorOrigins[location.ancestorOrigins.length - 1] || PAGES_ORIGIN;
    } catch (e) {}
    return PAGES_ORIGIN;
  }
  function broadcastCred(value) {
    var msg = { __lsBridge: 1, type: 'cred', value: String(value || ''), from: 'game' };
    try { if (window.parent !== window) window.parent.postMessage(msg, parentOrigin()); } catch (e) {}
    try { if (bridgeFrame && bridgeFrame.contentWindow) bridgeFrame.contentWindow.postMessage(msg, PAGES_ORIGIN); } catch (e) {}
  }
  function applyExternalCred(value, cleared, source) {
    var v = String(value || ''), prevStr = localCredString(), prev = decodeCred(prevStr);
    if (!v && !cleared) return; /* 顶层没有记忆不代表用户点过“忘记”，不要误清本机凭据 */
    if (v === prevStr && !cleared) return;
    memCred = v;   /* 存储不可用也要留住，本次会话内仍可登录 */
    try {
      if (v) localStorage.setItem(CRED_KEY, v); else localStorage.removeItem(CRED_KEY);
      markCleared(!!cleared || !v);
    } catch (e) {}
    try {
      window.dispatchEvent(new CustomEvent('ls-cred-changed', {
        detail: { cred: decodeCred(v), prev: prev, cleared: !!cleared, source: source }
      }));
    } catch (e) {}
    broadcastCred(v);
  }
  function saveCred(u, p) {
    var s;
    s = encodeCred({ u: u, p: p });
    memCred = s;
    try { localStorage.setItem(CRED_KEY, s); markCleared(false); } catch (e) {}
    broadcastCred(s);
  }
  function savedCred() { return decodeCred(localCredString()); }
  function clearCred() {
    memCred = '';
    try { localStorage.removeItem(CRED_KEY); markCleared(true); } catch (e) {}
    broadcastCred('');
  }

  /* 退出不再阻止自动登录：只有“忘记账号”才清除凭据 */
  function logout() {
    setMe(null);
    try { localStorage.removeItem('ls_logout'); } catch (e) {}
  }
  function autoLoginAllowed() { return true; }

  /* 短地址顶层 → iframe：首帧用 hash 注入凭据，避免 postMessage 晚于游戏启动 */
  function readHashCred() {
    var h = String(location.hash || '').replace(/^#/, '');
    var m = /(?:^|&)lscred=([^&]*)/.exec(h);
    if (!m) return;
    var v = '';
    try { v = decodeURIComponent(m[1]); } catch (e) { v = m[1]; }
    applyExternalCred(v, false, 'hash');
    try { history.replaceState(null, '', location.href.split('#')[0]); } catch (e) {}
  }

  /* 直接打开 CloudBase 域名时，用隐藏的短地址桥页按需拉取顶层凭据 */
  function ensureBridge() {
    if (bridgeFrame || window.parent !== window) return;
    try {
      var f = document.createElement('iframe');
      f.setAttribute('aria-hidden', 'true');
      f.style.cssText = 'position:absolute;width:0;height:0;border:0;left:-9999px;top:-9999px;';
      f.src = PAGES_ORIGIN + '/la-shi/?bridge=1';
      f.onload = function () {
        if (!f.contentWindow) return;
        var s = localCredString();
        if (s) broadcastCred(s);
        else if (isCleared()) broadcastCred('');
        else f.contentWindow.postMessage({ __lsBridge: 1, type: 'request', from: 'game' }, PAGES_ORIGIN);
      };
      (document.body || document.documentElement).appendChild(f);
      bridgeFrame = f;
    } catch (e) {}
  }

  function installBridge() {
    window.addEventListener('message', function (e) {
      var d = e.data;
      if (!d || d.__lsBridge !== 1 || d.type !== 'cred' || d.from !== 'wrapper') return;
      var ok = false;
      try {
        if (e.source === window.parent && allowedBridgeOrigin(e.origin)) ok = true;
        if (bridgeFrame && e.source === bridgeFrame.contentWindow && e.origin === PAGES_ORIGIN) ok = true;
      } catch (err) {}
      if (!ok) return;
      applyExternalCred(d.value || '', !!d.cleared, e.source === window.parent ? 'parent' : 'bridge');
    });
    readHashCred();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureBridge);
    else ensureBridge();
  }
  installBridge();

  /* 内存兜底：iframe 的 localStorage 在 iOS / App 内嵌浏览器里可能被清空或隔离，
     只要本次会话拿到过登录态，就继续认它，不因为存储读不到而显示“未登录” */
  var memMe = null, memMeLoaded = false;
  function me() {
    if (memMeLoaded) return memMe;
    memMeLoaded = true;
    try { var s = localStorage.getItem('ls_me'); memMe = s ? JSON.parse(s) : null; }
    catch (e) { memMe = null; }
    return memMe;
  }
  function setMe(m) {
    memMe = m; memMeLoaded = true;
    try { if (m) localStorage.setItem('ls_me', JSON.stringify(m)); else localStorage.removeItem('ls_me'); } catch (e) {}
  }
  function storageOk() {
    try {
      localStorage.setItem('ls_probe', '1');
      var ok = localStorage.getItem('ls_probe') === '1';
      localStorage.removeItem('ls_probe');
      return ok;
    } catch (e) { return false; }
  }

  function pullBest(username) {
    var u = sanitize(username);
    if (!cloud || !u) return Promise.resolve(0);
    return ensureAuth().then(function () {
      return rpcCall('ls_get_best', { p_username: u });
    }).then(function (v) { return numOf(v); }).catch(function () {
      return send(db.from(CFG.TABLE).select('best').eq('username', u)).then(function (res) {
        return (res.data && res.data[0] && res.data[0].best) || 0;
      }).catch(function () { return 0; });
    });
  }

  /* 把云端分数对齐到本地值（可升可降）；RLS 只允许改自己那行 */
  function setBest(username, value) {
    var v = Math.max(0, Math.floor(Number(value) || 0)), u = sanitize(username);
    if (!cloud || !u) return Promise.resolve(false);
    /* 走服务端函数：RLS 的更新策略是「只能改自己绑定的那行」，
       一旦设备匿名身份变了（iframe 存储被隔离）就会整片失败，所以交给 SECURITY DEFINER 的 RPC 处理 */
    function write() {
      return ensureAuth().then(function () {
        return send(db.rpc('ls_set_best', { p_username: u, p_best: v }));
      }).then(function (res) {
        if (res && res.data === true) return true;
        return send(db.from(CFG.TABLE).select('best').eq('username', u)).then(function (check) {
          return !!(check.data && check.data[0] && Number(check.data[0].best) === v);
        });
      }).catch(function () { return false; });
    }
    return write().then(function (ok) {
      if (ok) return true;
      /* RPC 失败最常见原因：当前设备的匿名身份已变，旧账号行不再属于自己。
         有记住的账号密码时先静默重绑，再重写一次；没有凭据就交给上层提示重新登录。 */
      var cred = savedCred && savedCred();
      if (!cred || !cred.u || !cred.p || sanitize(cred.u) !== u) return false;
      return claimDevice(u, cred.p).then(function (bound) {
        if (!bound) return false;
        return write();
      });
    });
  }
  function pushBest(username, best) { return setBest(username, best); }

  /* 换设备后登录：服务端用密码校验身份，把账号重新绑到当前匿名 uid */
  function claimDevice(username, password) {
    var u = sanitize(username);
    if (!cloud || !u) return Promise.resolve(false);
    return ensureAuth().then(function () {
      return send(db.rpc('ls_claim_device', { p_username: u, p_password: String(password || '') }));
    }).then(function (res) { return !!(res && res.data === true); })
      .catch(function () { return false; });
  }

  /* 重置账号分数：排行榜按 best 排序，清成 0 即从榜上消失 */
  function resetBest(username) { return setBest(username, 0); }

  /* 版本信息走数据库：静态托管的 version.json 受 CDN 路径缓存，最多滞后 5–10 分钟 */
  function metaGet(key) {
    if (!cloud) return Promise.resolve(null);
    return ensureAuth().then(function () {
      return send(db.from('ls_meta').select('value').eq('key', String(key || 'version')).limit(1));
    }).then(function (res) {
      var r = (res.data || [])[0];
      if (!r || !r.value) return null;
      try { return JSON.parse(r.value); } catch (e) { return null; }
    }).catch(function () { return null; });
  }

  function ranking(limit) {
    limit = limit || 10;
    if (!cloud) return Promise.resolve([]);
    function mapRows(res) {
      return (res.data || []).map(function (r) {
        return { nickname: r.nickname || r.username, best: r.best || 0, user: r.username };
      });
    }
    return ensureAuth().then(function () {
      return send(db.from('ls_rank').select('username,nickname,best').order('best', { ascending: false }).limit(limit));
    }).then(mapRows).catch(function () {
      return send(db.from(CFG.TABLE).select('username,nickname,best').order('best', { ascending: false }).limit(limit))
        .then(mapRows).catch(function () { return []; });
    });
  }

  /* ===== 世界频道 =====
     写入走 ls_chat 表；服务端触发器再拦一道 12 秒间隔，前端冷却只是体验层 */
  function self() {
    var m = me();
    return ensureAuth().then(function () { return anonUid(); }).then(function (uid) {
      var anonId = 'a:' + (uid || 'x');
      if (m && m.user) return { uid: 'u:' + m.user, anonId: anonId, name: m.nickname || m.user, logged: true };
      var tag = String(uid || '').replace(/[^a-z0-9]/gi, '').slice(-4).toUpperCase() || '0000';
      return { uid: anonId, anonId: anonId, name: '路人' + tag, logged: false };
    });
  }

  function chatList(limit, room) {
    limit = limit || 30;
    room = room || 'world';
    if (!cloud) return Promise.resolve([]);
    return ensureAuth().then(function () {
      return send(db.from('ls_chat').select('id,name,body,created_at,uid,kind')
        .eq('room', room).order('created_at', { ascending: false }).limit(limit));
    }).then(function (res) {
      return (res.data || []).slice().reverse().map(function (r) {
        /* 老消息没有 kind 列时按 chat 处理，渲染层不会因此崩 */
        return { id: r.id, name: r.name || '路人', body: r.body || '', uid: r.uid || '',
                 kind: r.kind === 'system' ? 'system' : 'chat', t: r.created_at };
      });
    }).catch(function () { return []; });
  }

  function chatSend(text, room) {
    var v = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!v) return Promise.resolve({ ok: false, msg: '先说点什么' });
    if (!cloud) return Promise.resolve({ ok: false, msg: '云端没连上，刷新一下' });
    return self().then(function (w) {
      return send(db.from('ls_chat').insert([{ room: (room || 'world'), uid: w.uid, name: w.name, body: v,
          kind: 'chat', created_at: new Date().toISOString() }]))
        .then(function () { return { ok: true, name: w.name }; });
    }).catch(function (e) {
      var m2 = errMsg(e);
      if (/SLOW_DOWN/.test(m2)) return { ok: false, msg: '上一条还没到 12 秒，喘口气' };
      if (/EMPTY/.test(m2)) return { ok: false, msg: '空消息发不出去' };
      return { ok: false, msg: m2 };
    });
  }

  /* 队伍系统事件：申请加入 / 批准 / 拒绝 / 退出 / 移交 / 解散 / 战斗结果。
     身份由服务端触发器固定为「系统」，这里只管把文本写进队伍频道；
     不占玩家 12 秒额度，失败也不打断主流程。 */
  function chatSystem(text, room) {
    var v = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!v) return Promise.resolve({ ok: false, msg: '空事件' });
    if (!cloud) return Promise.resolve({ ok: false, msg: '云端没连上' });
    return ensureAuth().then(function () {
      return send(db.from('ls_chat').insert([{ room: String(room || ''), uid: 'system', name: '系统',
          body: v, kind: 'system', created_at: new Date().toISOString() }]));
    }).then(function () { return { ok: true }; }).catch(function (e) {
      return { ok: false, msg: errMsg(e) };
    });
  }

  /* ===== 玩家反馈（bug / 建议 / 其他）===== */
  function fbSend(kind, body, contact) {
    var v = String(body || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (v.length < 4) return Promise.resolve({ ok: false, msg: '多写几个字吧' });
    if (!cloud) return Promise.resolve({ ok: false, msg: '云端没连上，刷新后重试' });
    return self().then(function (w) {
      return send(db.from('ls_feedback').insert([{
        uid: w.uid, name: w.name, kind: String(kind || 'bug').slice(0, 8),
        body: v, contact: String(contact || '').trim().slice(0, 60)
      }])).then(function () { return { ok: true }; });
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

  /* ===== 云存档：云端是唯一真相 =====
     规则：整档覆盖，不做字段合并；rev 由服务端单调生成；写入用 baseRev 做乐观锁（CAS）；
     同一账号同一时刻只允许一台设备写（设备锁，放在 ls_meta，TTL 5 分钟）。 */
  var LOCK_TTL = 300000;

  /* 这台浏览器/设备的稳定标识 */
  function deviceId() {
    try {
      var k = 'ls_device_id', v = localStorage.getItem(k);
      if (!v) {
        v = 'd' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36);
        localStorage.setItem(k, v);
      }
      return v;
    } catch (e) { return 'dev'; }
  }
  function deviceName() {
    var n = '';
    try { n = (navigator.userAgent || '').slice(0, 60); } catch (e) {}
    var mobile = /Mobile|Android|iPhone|iPad/i.test(n);
    return mobile ? '手机' : '电脑';
  }
  /* 历史快照：存在 ls_save 的 hist:<uid> 行，每 10 分钟最多一份，留 3 份 */
  var lastHistAt = 0;
  function pushHist(uid, data) {
    if (!data) return Promise.resolve(true);
    if (Date.now() - lastHistAt < 600000) return Promise.resolve(true);
    lastHistAt = Date.now();
    var key = 'hist:' + uid;
    return send(db.from('ls_save').select('data').eq('uid', key).limit(1)).then(function (res) {
      var row = (res.data || [])[0];
      var arr = (row && row.data && Array.isArray(row.data.__hist)) ? row.data.__hist : [];
      arr.unshift({ t: Date.now(), rev: data.rev, data: data });
      var payload = { uid: key, data: { __hist: arr.slice(0, 3) }, updated_at: new Date().toISOString() };
      return send(db.from('ls_save').update({ data: payload.data, updated_at: payload.updated_at })
        .eq('uid', key).select('uid')).then(function (r2) {
        if (((r2.data || []).length) > 0) return true;
        return send(db.from('ls_save').insert([payload]).select('uid')).then(function () { return true; });
      });
    }).catch(function () { return false; });
  }

  function savePush(data, opt) {
    opt = opt || {};
    if (!cloud) return Promise.resolve({ ok: false, code: 'nocloud' });
    return self().then(function (w) {
      if (!w || !w.logged) return { ok: false, code: 'nologin' };
      return send(db.from('ls_save').select('data').eq('uid', w.uid).limit(1)).then(function (pre) {
        var remote = (pre.data || [])[0];
        var rd = remote && remote.data;
        var rRev = rd && typeof rd.rev === 'number' ? rd.rev : -1;
        var baseRev = typeof opt.baseRev === 'number' ? opt.baseRev : null;
        /* 云端 rev 比我这边的基线大 → 别的设备写过，交给玩家决定，不静默覆盖 */
        /* 没带基线（旧版客户端）时退回用本地 rev 比较，绝不让旧档盖掉新档 */
        var ahead = rd && (baseRev !== null ? rRev > baseRev : rRev > (data && typeof data.rev === 'number' ? data.rev : 0));
        /* 修订号落后但云端写入时间更新，也按“云端更新”处理，交给客户端按时间选新档 */
        var rTime = rd ? Math.max(Number(rd.updatedAt) || 0, Number(rd._at) || 0) : 0;
        var dTime = Math.max(Number(data && data.updatedAt) || 0, Number(data && data._at) || 0);
        var timeAhead = !!rd && rTime > dTime + 2000;
        if ((ahead || timeAhead) && !opt.force) {
          return { ok: false, code: 'conflict', remote: rd, rev: rRev };
        }
        var rev = (rRev < 0 ? 0 : rRev) + 1;
        var rowData = {};
        for (var k in (data || {})) rowData[k] = data[k];
        /* 云端原有、本次没带上的字段原样保留：旧逻辑推上来也不会抹掉新系统字段。
           重置/清档时传 replace:true，禁止回填旧字段，确保整档真的清空。 */
        if (rd && !opt.replace) for (var k2 in rd) {
          if (!(k2 in rowData) && k2 !== '_dev' && k2 !== '_at') rowData[k2] = rd[k2];
        }
        rowData.rev = rev;
        rowData._dev = deviceId();
        rowData._at = Date.now();
        var row = { uid: w.uid, data: rowData, updated_at: new Date().toISOString() };
        return pushHist(w.uid, rd || null).then(function () {
          return send(db.from('ls_save').update({ data: row.data, updated_at: row.updated_at })
            .eq('uid', w.uid).select('uid')).then(function (res) {
            if (((res.data || []).length) > 0) return { ok: true, rev: rev };
            return send(db.from('ls_save').insert([row]).select('uid'))
              .then(function () { return { ok: true, rev: rev }; });
          });
        });
      });
    }).catch(function (e) { return { ok: false, code: 'error', msg: errMsg(e) }; });
  }

  function saveClear() {
    if (!cloud) return Promise.resolve(false);
    return self().then(function (w) {
      if (!w || !w.logged) return false;
      return send(db.from('ls_save').delete().eq('uid', w.uid)).then(function () { return true; });
    }).catch(function () { return false; });
  }

  function pullSaveRaw() {
    return self().then(function (w) {
      if (!w || !w.logged) return null;
      return send(db.from('ls_save').select('data').eq('uid', w.uid).limit(1));
    }).then(function (res) {
      var r = (res.data || [])[0];
      return (r && r.data) ? r.data : null;
    }).catch(function () { return null; });
  }

  /* .115 L1：权威身份校验。本地 ls_me 只是缓存，真正能读云档的是
     ls_users.anon_uid = auth.uid()（0002 的 ls_save_own RLS）。
     这个已存在的 RPC 之前前端从未调用过，导致"看着已登录、实际无权读档"。 */
  function identityCheck() {
    if (!cloud) return Promise.resolve({ ok: false, reason: 'nocloud' });
    return ensureAuth().then(function () { return rpcCall('ls_me_uid', {}); })
      .then(function (r) {
        var row = Array.isArray(r) ? r[0] : r;
        var m = me();
        var bound = row && row.user ? String(row.user) : '';
        var local = m && m.user ? String(m.user) : '';
        return {
          ok: !!bound, user: bound || local, bound: bound, local: local,
          matched: !!bound && !!local && bound === local,
          reason: bound ? '' : 'unbound'
        };
      }).catch(function (e) { return { ok: false, reason: 'error', msg: errMsg(e) }; });
  }

  /* 刷新后 Supabase 匿名会话可能换了一个 uid，而 ls_me 仍记着旧账号；
     旧存档的 RLS 只认“当前匿名 uid”，于是读回空档、玩家看起来被重置。
     这里用本机记住的用户名/密码静默重登一次，把账号重新绑到当前匿名 uid，再重读一次。 */
  var saveRepairing = false;
  function repairSaveOwnership() {
    if (saveRepairing) return Promise.resolve(false);
    var cred = savedCred(), m = me();
    if (!cred || !m || !m.user) return Promise.resolve(false);
    saveRepairing = true;
    return login(cred.u, cred.p, true).then(function (r) {
      return !!(r && r.ok);
    }, function () { return false; }).then(function (ok) {
      saveRepairing = false;
      return ok;
    });
  }
  /* .115 L2：网络抖动导致的单次重登失败不该直接判定"云端没档"。
     有限次退避重试（默认 3 次），全部失败才交给上层做显式恢复。 */
  function repairIdentity(tries) {
    var n = Math.max(1, Math.min(3, tries || 3));
    function attempt(k) {
      return repairSaveOwnership().then(function (ok) {
        if (ok || k <= 1) return ok;
        return new Promise(function (r) { setTimeout(r, 500 * (n - k + 1)); })
          .then(function () { return attempt(k - 1); });
      });
    }
    return attempt(n);
  }
  function savePull() {
    if (!cloud) return Promise.resolve(null);
    return pullSaveRaw().then(function (d) {
      if (d) return d;
      /* 刚启动时匿名会话可能还没写进 JWT：稍等再重登，避免 ls_login 拿到 null uid */
      return new Promise(function (r) { setTimeout(r, 450); }).then(function () {
        return repairIdentity(3);
      }).then(function (ok) {
        return ok ? pullSaveRaw() : null;
      });
    }).catch(function () { return null; });
  }

  /* ===== 联机组队房间（ls_room，房主权威，成员轮询同步）===== */
  function roomCode() {
    var S = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', v = '';
    for (var i = 0; i < 5; i++) v += S.charAt(Math.floor(Math.random() * S.length));
    return v;
  }
  function roomRow(r) {
    return {
      id: r.id, code: r.code, hostUid: r.host_uid, hostName: r.host_name || '房主',
      mode: r.mode || 'tower', floor: r.floor || 0, status: r.status || 'wait',
      members: r.members || [], state: r.state || null,
      /* 老房间没有 pending 列时按空列表处理 */
      pending: Array.isArray(r.pending) ? r.pending : [],
      /* 0011 补的列：前端一直在写，缺列时整批 patch 会 400 落空 */
      fightState: r.fightState || null,
      lastTick: numOr(r.lastTick, 0),
      turn: numOr(r.turn, 0),
      startAt: numOr(r.startAt, 0),
      reward: r.reward || null,
      t: r.updated_at ? new Date(r.updated_at).getTime() : 0
    };
  }
  function numOr(v, d) { var n = Number(v); return isFinite(n) ? n : d; }
  function roomCreate(mode, floor, member) {
    if (!cloud) return Promise.resolve({ ok: false, msg: '云端没连上，刷新后重试' });
    return self().then(function (w) {
      var row = {
        code: roomCode(), host_uid: w.uid, host_name: w.name,
        mode: mode || 'tower', floor: floor || 0, status: 'wait',
        members: member ? [member] : [], state: null,
        updated_at: new Date().toISOString()
      };
      return send(db.from('ls_room').insert([row]).select('id')).then(function (res) {
        var id = (res.data || [])[0] && (res.data || [])[0].id;
        return { ok: true, id: id, code: row.code, uid: w.uid };
      });
    }).catch(function (e) { return { ok: false, msg: errMsg(e) }; });
  }
  var roomMem = {};
  function roomGet(code) {
    if (!cloud) return Promise.resolve(null);
    code = String(code || '').trim().toUpperCase();
    if (!code) return Promise.resolve(null);
    var cached = roomMem[code];
    return ensureAuth().then(function () {
      return send(db.from('ls_room').select('*').eq('code', code).limit(1));
    }).then(function (res) {
      var r = (res.data || [])[0];
      if (!r) return null;
      roomMem[code] = r.id;
      return roomRow(r);
    }).catch(function () { return null; });
  }
  function roomOpen() {
    if (!cloud) return Promise.resolve([]);
    var since = new Date(Date.now() - 8 * 60 * 1000).toISOString();
    return ensureAuth().then(function () {
      return send(db.from('ls_room').select('*').eq('status', 'wait')
        .gte('updated_at', since).order('updated_at', { ascending: false }).limit(20));
    }).then(function (res) {
      return (res.data || []).map(roomRow).filter(function (r) { return r.members.length < 4; });
    }).catch(function () { return []; });
  }
  function roomUpdate(id, patch) {
    if (!cloud || !id) return Promise.resolve(false);
    patch = patch || {};
    patch.updated_at = new Date().toISOString();
    return ensureAuth().then(function () {
      return send(db.from('ls_room').update(patch).eq('id', id));
    }).then(function () { return true; }).catch(function () { return false; });
  }

  /* 私聊收件箱：把 room like dm:%<uid>% 的最新消息拉回来，用于“收到别人私聊”时自动出现在私聊列表 */
  function chatInbox(uid) {
    if (!cloud || !uid) return Promise.resolve([]);
    return ensureAuth().then(function () {
      return send(db.from('ls_chat').select('id,room,uid,name,body,created_at,kind')
        .like('room', 'dm:%' + String(uid).replace(/[%_]/g, '') + '%')
        .order('id', { ascending: false }).limit(20));
    }).then(function (res) { return res.data || []; }).catch(function () { return []; });
  }

  /* ===== 公开资料（ls_profile：只读他人，只写自己）===== */
  function profileGet(uid) {
    if (!cloud || !uid) return Promise.resolve(null);
    return ensureAuth().then(function () {
      return send(db.from('ls_profile').select('uid,name,skin,lv,atk,hp,def,best,tower,updated_at').eq('uid', uid).limit(1));
    }).then(function (res) { return (res.data || [])[0] || null; }).catch(function () { return null; });
  }
  function profilePush(data) {
    if (!cloud || !data) return Promise.resolve(false);
    return self().then(function (w) {
      if (!w || !w.logged) return false;
      var row = {
        uid: w.uid, name: data.name || w.name, skin: String(data.skin || 'classic').slice(0, 20),
        lv: Math.max(0, parseInt(data.lv, 10) || 0), atk: Math.max(0, parseInt(data.atk, 10) || 0),
        hp: Math.max(0, parseInt(data.hp, 10) || 0), def: Math.max(0, parseInt(data.def, 10) || 0),
        best: Math.max(0, parseInt(data.best, 10) || 0), tower: Math.max(0, parseInt(data.tower, 10) || 0),
        updated_at: new Date().toISOString()
      };
      return send(db.from('ls_profile').update(row).eq('uid', w.uid).select('uid')).then(function (res) {
        if (((res.data || []).length) > 0) return true;
        return send(db.from('ls_profile').insert([row]).select('uid')).then(function () { return true; });
      });
    }).catch(function () { return false; });
  }

  /* ===== 好友系统（ls_friend）=====
     身份沿用全站 uid 口径：登录 'u:'+用户名，游客 'a:'+anonid；好友只服务登录账号。
     一行 = 一对关系：uid 发起 / fid 目标 / status pending→accepted，双方读同一行。
     读：拉 uid=我 或 fid=我 的行，前端拆成好友 / 收到的申请 / 发出的申请。 */
  /* 把 Supabase 的英文原始错误翻成玩家看得懂的话。典型：ls_friend 迁移未执行时
     查询抛 PGRST205 "Could not find the table ..."，直接弹给用户就是"点击报错"。 */
  function friendErrText(e) {
    var m = errMsg(e) || '';
    if (/ls_friend|schema cache|PGRST205|relation .*does not exist|undefined_table/i.test(m))
      return '好友功能还没开通，需要管理员先建好数据表';
    if (/duplicate|unique|23505/i.test(m)) return '已存在好友关系或申请';
    if (/permission|42501|denied|unauthorized/i.test(m)) return '没有操作权限，请重新登录后再试';
    if (/timeout|network|fetch/i.test(m)) return '网络不通，稍后再试';
    return m.length && m.length <= 60 ? m : '操作失败，稍后重试';
  }
  function friendList() {
    if (!cloud) return Promise.resolve({ friends: [], incoming: [], outgoing: [] });
    return self().then(function (w) {
      if (!w || !w.logged) return { friends: [], incoming: [], outgoing: [] };
      var meUid = w.uid;
      return send(db.from('ls_friend').select('id,uid,fid,uname,name,status,created_at')
        .or('uid.eq.' + meUid + ',fid.eq.' + meUid).order('id', { ascending: false }).limit(200))
        .then(function (res) {
          var friends = [], incoming = [], outgoing = [];
          (res.data || []).forEach(function (r) {
            var mine = r.uid === meUid;
            var other = mine ? r.fid : r.uid;
            var otherName = (mine ? r.name : r.uname) || other.slice(2);
            var row = { id: r.id, uid: other, name: otherName, t: r.created_at };
            if (r.status === 'accepted') friends.push(row);
            else if (mine) outgoing.push(row);
            else incoming.push(row);
          });
          return { friends: friends, incoming: incoming, outgoing: outgoing, me: meUid };
        });
    }).catch(function (e) {
      return { friends: [], incoming: [], outgoing: [], err: friendErrText(e) };
    });
  }

  /* 按用户名发起申请：目标必须是已注册账号，不能加自己，一对关系全表唯一。 */
  function friendAdd(username) {
    if (!cloud) return Promise.resolve({ ok: false, msg: '云端没连上，刷新后重试' });
    var target = sanitize(username);
    if (!target) return Promise.resolve({ ok: false, msg: '请输入对方用户名' });
    return self().then(function (w) {
      if (!w || !w.logged) return { ok: false, msg: '登录后才能加好友' };
      var meUid = w.uid, toUid = 'u:' + target;
      if (toUid === meUid) return { ok: false, msg: '不能加自己为好友' };
      return send(db.from('ls_users').select('username,nickname').eq('username', target).limit(1))
        .then(function (res) {
          var row = (res.data || [])[0];
          if (!row) return { ok: false, msg: '找不到这个用户名，确认对方已注册过账号' };
          var toName = row.nickname || row.username;
          return send(db.from('ls_friend').select('id,uid,fid,status')
            .or('and(uid.eq.' + meUid + ',fid.eq.' + toUid + '),and(uid.eq.' + toUid + ',fid.eq.' + meUid + ')')
            .limit(1)).then(function (ex) {
            var old = (ex.data || [])[0];
            if (old) {
              if (old.status === 'accepted') return { ok: false, msg: '你们已经是好友了' };
              return { ok: false, msg: old.uid === meUid ? '申请已发出，等对方同意' : '对方已申请加你，去「收到的申请」处理' };
            }
            return send(db.from('ls_friend').insert([{
              uid: meUid, fid: toUid, uname: w.name, name: toName, status: 'pending'
            }])).then(function () { return { ok: true, msg: '申请已发给 ' + toName }; });
          });
        });
    }).catch(function (e) { return { ok: false, msg: friendErrText(e) }; });
  }

  /* 同意申请：只允许 fid=自己 的 pending 行，一步改成 accepted；对方随后读到即成为好友。 */
  function friendAccept(id) {
    if (!cloud || !id) return Promise.resolve({ ok: false, msg: '申请不存在' });
    return self().then(function (w) {
      if (!w || !w.logged) return { ok: false, msg: '登录后才能处理' };
      return send(db.from('ls_friend').select('uid,fid,name,status').eq('id', id).limit(1)).then(function (res) {
        var r = (res.data || [])[0];
        if (!r) return { ok: false, msg: '申请不存在或已被处理' };
        if (r.fid !== w.uid) return { ok: false, msg: '只能处理发给自己的申请' };
        if (r.status === 'accepted') return { ok: true, msg: '已经是好友了' };
        return send(db.from('ls_friend').update({ status: 'accepted' }).eq('id', id))
          .then(function () { return { ok: true, msg: '已添加好友 ' + (r.name || r.uid.slice(2)) }; });
      });
    }).catch(function (e) { return { ok: false, msg: friendErrText(e) }; });
  }

  /* 删除好友 / 撤回 / 拒绝：删掉这一对之间的那一行（不限方向，但要求自己是其中一方）。 */
  function friendRemove(uid) {
    if (!cloud || !uid) return Promise.resolve({ ok: false, msg: '参数错误' });
    return self().then(function (w) {
      if (!w || !w.logged) return { ok: false, msg: '登录后才能操作' };
      return send(db.from('ls_friend').delete()
        .or('and(uid.eq.' + w.uid + ',fid.eq.' + uid + '),and(uid.eq.' + uid + ',fid.eq.' + w.uid + ')'))
        .then(function () { return { ok: true, msg: '已删除' }; });
    }).catch(function (e) { return { ok: false, msg: friendErrText(e) }; });
  }

  window.CloudAuth = {
    init: init, isCloud: function () { return cloud; },
    register: register, login: login, emailLogin: emailLogin, bindEmail: bindEmail, logout: logout, me: me, setMe: setMe, storageOk: storageOk,
    /* 第三方登录接入点：服务端已建/绑好账号后，把 me 交给现有 finishLogin 口径落地。
       remember=false → 不写 ls_cred（没有密码可存），其余与账号密码登录完全一致。 */
    acceptExternalLogin: function (m) {
      if (!m || !m.user) return { ok: false, msg: '登录态无效' };
      return finishLogin({ user: m.user, nickname: m.nickname || m.user, email: m.email || null }, null, null, false, true);
    },
    anonUid: anonUid, anonToken: anonToken,
    savedCred: savedCred, clearCred: clearCred, autoLoginAllowed: autoLoginAllowed,
    pullBest: pullBest, pushBest: pushBest, setBest: setBest, resetBest: resetBest,
    claimDevice: claimDevice, ranking: ranking, metaGet: metaGet,
    chatList: chatList, chatSend: chatSend, chatSystem: chatSystem, chatSelf: self,
    fbSend: fbSend, fbList: fbList, fbHandle: fbHandle,
    savePush: savePush, savePull: savePull, saveClear: saveClear, deviceId: deviceId,
    identityCheck: identityCheck, repairIdentity: repairIdentity,
    roomCreate: roomCreate, roomGet: roomGet, roomOpen: roomOpen, roomUpdate: roomUpdate, roomSelf: self,
    profileGet: profileGet, profilePush: profilePush, chatInbox: chatInbox,
    friendList: friendList, friendAdd: friendAdd, friendAccept: friendAccept, friendRemove: friendRemove
  };
})();
