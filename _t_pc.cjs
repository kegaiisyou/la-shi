const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs = [];
  pg.on('pageerror', e => errs.push('PE:' + e.message));
  pg.on('console', m => { if (m.type()==='error' && !/404|Failed to load/.test(m.text())) errs.push('CE:' + m.text()); });
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => {
    localStorage.setItem('ls_tut_done', '1');
    CloudAuth.setMe({ user: 'me', nickname: '我' });
  });
  await pg.evaluate(() => {
    const S = window.__S = {
      room: null,
      sent: [],
      msgs: [
        { id: 2, uid: 'u:foo', name: '阿屎王', body: '有人一起打第 5 层吗', created_at: new Date().toISOString(), room: 'world' },
        { id: 1, uid: 'u:bar', name: '便灵控', body: '刚抽到熔岩屎', created_at: new Date(Date.now()-3600e3).toISOString(), room: 'world' }
      ]
    };
    CloudAuth.chatSelf = () => Promise.resolve({ uid: 'u:me', name: '我', logged: true, anonId: '' });
    CloudAuth.chatList = (n, room) => Promise.resolve(S.msgs.filter(m => m.room === room));
    CloudAuth.chatSend = (t, room) => { S.sent.push([room, t]); S.msgs.unshift({ id: Date.now(), uid: 'u:me', name: '我', body: t, created_at: new Date().toISOString(), room }); return Promise.resolve({ ok: true, name: '我' }); };
    CloudAuth.roomSelf = () => Promise.resolve({ uid: 'u:me', name: '我', logged: true });
    CloudAuth.roomCreate = (mode, floor, mem) => { S.room = { id: 'r1', code: 'TEST1', hostUid: 'u:me', hostName: '我', mode, floor, status: 'wait', members: [mem], state: null, t: Date.now() }; return Promise.resolve({ ok: true, id: 'r1', code: 'TEST1', uid: 'u:me' }); };
    CloudAuth.roomGet = () => Promise.resolve(S.room ? JSON.parse(JSON.stringify(S.room)) : null);
    CloudAuth.roomOpen = () => Promise.resolve(S.room ? [JSON.parse(JSON.stringify(S.room))] : []);
    CloudAuth.roomJoin = (code, mem) => { if (!S.room || S.room.code !== code) return Promise.resolve({ ok: false, msg: '房间不存在' }); S.room.members.push(mem); S.joined = true; return Promise.resolve({ ok: true, id: S.room.id, code, uid: mem.uid }); };
    CloudAuth.roomUpdate = (id, patch) => { if (S.room) { Object.assign(S.room, patch); S.room.t = Date.now(); } return Promise.resolve(true); };
    CloudAuth.profileGet = (uid) => uid === 'u:foo'
      ? Promise.resolve({ uid, name: '阿屎王', skin: 'lava', lv: 7, atk: 420, hp: 3600, def: 180, best: 128000, tower: 12 })
      : Promise.resolve(null);
    CloudAuth.profilePush = () => Promise.resolve(true);
  });
  await pg.click('#chatPeek');
  await pg.waitForTimeout(1200);
  console.log('CHAT:', (await pg.evaluate(()=>document.querySelector('#chatList')?.innerText || document.querySelector('.chat-body')?.innerText || '')).replace(/\n/g,' | ').slice(0,160));
  console.log('NAMES:', await pg.evaluate(()=>[...document.querySelectorAll('.cnm-btn')].map(b=>b.textContent)));
  await pg.evaluate(()=>{ [...document.querySelectorAll('.cnm-btn')].find(b=>b.textContent.includes('阿屎王')).click(); });
  await pg.waitForTimeout(900);
  console.log('CARD:', (await pg.evaluate(()=>document.getElementById('pcBody').innerText)).replace(/\n/g,' | '));
  await pg.screenshot({ path: '_s192_card.png' });
  // 无队伍时点邀请
  await pg.click('#pcInvite');
  await pg.waitForTimeout(500);
  console.log('TOAST0:', await pg.evaluate(()=>document.getElementById('toast')?.textContent));
  // 建房后邀请
  await pg.click('#pcClose');
  await pg.evaluate(()=>document.querySelector('#chatClose').click());
  await pg.click('#helper'); await pg.waitForTimeout(200);
  await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(600);
  await pg.click('#coopNew'); await pg.waitForTimeout(1200);
  await pg.mouse.click(6, 6); await pg.waitForTimeout(500);
  await pg.evaluate(()=>document.querySelector('#chatPeek').click()); await pg.waitForTimeout(900);
  await pg.evaluate(()=>{ [...document.querySelectorAll('.cnm-btn')].find(b=>b.textContent.includes('阿屎王')).click(); });
  await pg.waitForTimeout(700);
  await pg.click('#pcInvite'); await pg.waitForTimeout(800);
  console.log('INV:', await pg.evaluate(()=>({sent: window.__S.sent, toast: document.getElementById('toast')?.textContent})));
  console.log('ERRS:', errs.slice(0,6));
  await b.close();
})();
