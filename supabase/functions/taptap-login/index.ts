/* TapTap 一键登录云函数（Supabase Edge Function / Deno，零外部依赖）
 * ------------------------------------------------------------------
 * 部署：supabase functions deploy taptap-login
 * 需要设置 5 个环境变量（只在服务端，绝不进 config.v3.js 等前端文件）：
 *   TAPTAP_MINIAPP_ID        开发者中心 → 游戏服务 → MiniApp ID（appid）
 *   TAPTAP_MINIAPP_SECRET    开发者中心 → 游戏服务 → 小游戏密钥（secret）
 *   SUPABASE_URL             项目 URL
 *   SUPABASE_SERVICE_ROLE_KEY  service_role key（绕过 RLS 建/绑账号）
 *   SUPABASE_ANON_KEY        anon key（仅用于校验玩家匿名会话 JWT）
 *
 * 官方接口：GET https://cloud-miniapp.tapapis.cn/auth/v1/jscode2session
 *   ?appid=..&secret=..&js_code=..&grant_type=authorization_code
 *   → { errcode:0, openid, unionid?, session_key }
 *
 * 安全要点：
 *  1) code 一次性、5 分钟有效；session_key 只留在本函数内，绝不返回、不落库
 *  2) 前端传的是匿名会话 JWT，服务端向 Supabase Auth 校验后拿 uid，
 *     不信任前端明文 uid，防止把别人的身份绑到自己设备
 *  3) 当前 anon_uid 已绑别的账号时不抢绑，返回明确提示（沿用 .115 防丢档口径）
 *  4) 账号名由 sha256(openid) 推导，不暴露 openid，且符合 ls_users.username 规则
 *  5) salt/pass 置空 = 该账号只能用 TapTap 登录，不能撞密码登录
 */

const SB = Deno.env.get('SUPABASE_URL') || '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') || '';
const APPID = Deno.env.get('TAPTAP_MINIAPP_ID') || '';
const SECRET = Deno.env.get('TAPTAP_MINIAPP_SECRET') || '';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, authorization, apikey',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json; charset=utf-8',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: CORS });
}

async function sb(path: string, method = 'GET', body?: unknown) {
  return fetch(SB + path, {
    method,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: 'Bearer ' + SERVICE_KEY,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  if (req.method !== 'POST') return json({ ok: false, msg: '只支持 POST' }, 405);
  if (!SB || !SERVICE_KEY || !ANON_KEY || !APPID || !SECRET) {
    return json({ ok: false, msg: '服务端凭证未配置完整' }, 500);
  }

  try {
    const input = await req.json();
    const code = String(input?.code || '').trim();
    const token = String(input?.token || '').trim();
    if (!code || !token) return json({ ok: false, msg: '参数不完整' }, 400);

    /* 1. 校验玩家匿名会话 JWT，拿到可信 uid（不信任前端明文传 uid） */
    const who = await fetch(SB + '/auth/v1/user', {
      headers: { apikey: ANON_KEY, Authorization: 'Bearer ' + token },
    });
    const u = who.ok ? await who.json() : null;
    const anonUid = u && u.id ? String(u.id) : '';
    if (!anonUid) return json({ ok: false, msg: '登录态已过期，请刷新游戏重试' }, 401);

    /* 2. code 换 openid；session_key 只在本函数作用域内，绝不外泄 */
    const url = new URL('https://cloud-miniapp.tapapis.cn/auth/v1/jscode2session');
    url.searchParams.set('appid', APPID);
    url.searchParams.set('secret', SECRET);
    url.searchParams.set('js_code', code);
    url.searchParams.set('grant_type', 'authorization_code');
    const cr = await fetch(url.toString());
    const session = await cr.json();
    if (session?.errcode !== 0 || !session?.openid) {
      return json({ ok: false, msg: 'TapTap 凭证无效或已过期，请重试' }, 401);
    }
    const openid = String(session.openid);

    /* 3. 稳定账号名：sha256(openid) 前 12 位，16 字符，符合用户名规则 */
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(openid));
    const hex = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
    const username = 'tap_' + hex.slice(0, 12);
    const nickname = 'TapTap玩家' + hex.slice(0, 4).toUpperCase();

    /* 4. 冲突检测：当前匿名身份已绑别的账号 → 不抢绑，让玩家自己决定 */
    const conflictRes = await sb('/rest/v1/ls_users?anon_uid=eq.' + encodeURIComponent(anonUid) + '&select=username');
    const conflictRows = conflictRes.ok ? await conflictRes.json() : [];
    if (Array.isArray(conflictRows) && conflictRows.length && conflictRows[0].username !== username) {
      return json({ ok: false, msg: '当前设备已有账号，请先用账号密码登录，再在设置里绑定' }, 409);
    }

    /* 5. 查/建账号，并把 anon_uid 绑到当前身份（云档 RLS 只认这个绑定） */
    const existRes = await sb('/rest/v1/ls_users?username=eq.' + username + '&select=username,nickname');
    const existRows = existRes.ok ? await existRes.json() : [];
    const exists = Array.isArray(existRows) && existRows.length > 0;
    if (!exists) {
      const ins = await sb('/rest/v1/ls_users', 'POST', {
        username,
        nickname,
        salt: null,
        pass: null,
        best: 0,
        created_at: Date.now(),
        anon_uid: anonUid,
        email: null,
      });
      if (!ins.ok) return json({ ok: false, msg: '账号创建失败，请稍后重试' }, 500);
    } else {
      const upd = await sb('/rest/v1/ls_users?username=eq.' + username, 'PATCH', { anon_uid: anonUid });
      if (!upd.ok) return json({ ok: false, msg: '账号绑定失败，请稍后重试' }, 500);
    }

    /* 6. 返回现有 CloudAuth.acceptExternalLogin 需要的 me 格式 */
    return json({
      ok: true,
      me: {
        user: username,
        nickname: exists && existRows[0].nickname ? existRows[0].nickname : nickname,
        email: null,
      },
    });
  } catch (_e) {
    return json({ ok: false, msg: '服务异常，请稍后重试' }, 500);
  }
});
