const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs = [];
  pg.on('pageerror', e => errs.push('PE:' + e.message));
  pg.on('console', m => { if (m.type()==='error' && !/404/.test(m.text())) errs.push('CE:' + m.text()); });
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
  await pg.waitForTimeout(2000);
  await pg.evaluate(() => {
    CloudAuth.setMe({ user: 'me', nickname: '我' });
    const state = window.__state = { room: null, msgs: [] };
    CloudAuth.roomSelf = () => Promise.resolve({ uid: 'u:me', name: '我', logged: true });
    CloudAuth.roomCreate = (mode, floor, mem) => {
      state.room = { id: 'r1', code: 'TEST1', hostUid: 'u:me', hostName: '我', mode, floor, status: 'wait', members: [mem], state: null, t: Date.now() };
      return Promise.resolve({ ok: true, id: 'r1', code: 'TEST1', uid: 'u:me' });
    };
    CloudAuth.roomGet = () => Promise.resolve(state.room ? JSON.parse(JSON.stringify(state.room)) : null);
    CloudAuth.roomOpen = () => Promise.resolve(state.room ? [JSON.parse(JSON.stringify(state.room))] : []);
    CloudAuth.roomUpdate = (id, patch) => {
      if (state.room) { for (const k in patch) state.room[k] = patch[k]; state.room.t = Date.now(); }
      return Promise.resolve(true);
    };
    CloudAuth.chatList = (n, room) => Promise.resolve(state.msgs.slice(0, 10));
    CloudAuth.chatSend = (text, room) => { state.msgs.unshift({ uid: 'u:me', name: '我', body: text, created_at: new Date().toISOString() }); return Promise.resolve({ ok: true, name: '我' }); };
  });
  await pg.click('#helper'); await pg.waitForTimeout(300);
  await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(1500);
  await pg.screenshot({ path: '_s190_home.png' });
  await pg.click('#coopNew'); await pg.waitForTimeout(1200);
  console.log('ROOM:', (await pg.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,200));
  // 加一个假队友
  await pg.evaluate(() => { window.__state.room.members.push({ uid:'u:mate', name:'队友阿屎', skin:'classic', lv:3, atk:120, hp:1100, def:50, crit:8, spd:0, skill:{n:'粪力冲撞',t:'burst',v:1.5,d:''}, ready:true }); });
  await pg.waitForTimeout(1600);
  console.log('START disabled:', await pg.evaluate(()=>document.getElementById('coopStart')?.disabled));
  await pg.click('#coopStart'); await pg.waitForTimeout(3000);
  console.log('FIGHT:', (await pg.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,180));
  // 聊天：输入并发送
  await pg.fill('#coopChatIn', '一起冲这层');
  await pg.click('#coopChatSend');
  await pg.waitForTimeout(1200);
  console.log('CHAT:', await pg.evaluate(()=>document.querySelector('.cc-list')?.innerText));
  // 打字时轮询不应清空输入
  await pg.fill('#coopChatIn', '打字不掉');
  await pg.waitForTimeout(2600);
  console.log('INPUT KEPT:', await pg.evaluate(()=>document.getElementById('coopChatIn')?.value));
  await pg.screenshot({ path: '_s190_fight.png' });
  console.log('ERRS:', errs.slice(0,5));
  await b.close();
})();
