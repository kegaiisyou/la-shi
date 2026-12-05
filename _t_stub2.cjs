const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  pg.on('pageerror', e => console.log('PE:', e.message));
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' }); await pg.waitForTimeout(2000);
  await pg.evaluate(() => {
    CloudAuth.setMe({ user: 'me', nickname: '我' });
    const state = window.__state = { room: null, msgs: [] };
    CloudAuth.roomSelf = () => Promise.resolve({ uid: 'u:me', name: '我', logged: true });
    CloudAuth.roomCreate = (mode, floor, mem) => { state.room = { id:'r1', code:'TEST1', hostUid:'u:me', hostName:'我', mode, floor, status:'wait', members:[mem], state:null, t:Date.now() }; return Promise.resolve({ok:true,id:'r1',code:'TEST1',uid:'u:me'}); };
    CloudAuth.roomGet = () => Promise.resolve(state.room ? JSON.parse(JSON.stringify(state.room)) : null);
    CloudAuth.roomOpen = () => Promise.resolve(state.room ? [JSON.parse(JSON.stringify(state.room))] : []);
    CloudAuth.roomUpdate = (id,patch) => { if(state.room){for(const k in patch) state.room[k]=patch[k];} return Promise.resolve(true); };
    CloudAuth.chatList = () => Promise.resolve(state.msgs);
    CloudAuth.chatSend = (t,r) => { state.msgs.unshift({uid:'u:me',name:'我',body:t}); return Promise.resolve({ok:true}); };
  });
  await pg.click('#helper'); await pg.waitForTimeout(300); await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(1500);
  await pg.click('#coopNew'); await pg.waitForTimeout(1200);
  await pg.evaluate(() => { window.__state.room.members.push({uid:'u:mate',name:'队友阿屎',skin:'classic',lv:3,atk:120,hp:1100,def:50,crit:8,spd:0,skill:{n:'粪力冲撞',t:'burst',v:1.5,d:''},ready:true}); });
  await pg.waitForTimeout(1600);
  await pg.click('#coopStart'); await pg.waitForTimeout(2500);
  console.log(await pg.evaluate(() => ({
    hasChat: !!document.getElementById('coopChatIn'),
    bodyLen: document.getElementById('coopBody').innerHTML.length,
    cls: document.querySelector('.coop-chat') ? 'yes':'no',
    tail: document.getElementById('coopBody').innerHTML.slice(-400)
  })));
  await b.close();
})();
