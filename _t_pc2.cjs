const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  for (const vp of [{w:400,h:860},{w:360,h:640}]) {
    const pg = await b.newPage({ viewport: { width: vp.w, height: vp.h } });
    const errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto('http://localhost:8899/_prev.html', { waitUntil: 'load' });
    await pg.waitForTimeout(800);
    await pg.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='跳过'); if(b) b.click();});
    await pg.evaluate(() => {
      CloudAuth.setMe({ user: 'me', nickname: '我' });
      const S = window.__S = { room: null, msgs: [{ id: 3, uid: 'u:foo', name: '阿屎王', body: '邀请你组队，房间码 TEST1', created_at: new Date().toISOString(), room: 'world' }] };
      CloudAuth.chatSelf = () => Promise.resolve({ uid: 'u:me', name: '我', logged: true });
      CloudAuth.chatList = () => Promise.resolve(S.msgs);
      CloudAuth.profileGet = () => Promise.resolve({ uid:'u:foo', name:'阿屎王', skin:'lava', lv:7, atk:420, hp:3600, def:180, best:128000, tower:12 });
      CloudAuth.roomSelf = () => Promise.resolve({ uid:'u:me', name:'我', logged:true });
      CloudAuth.roomJoin = (code, mem) => { S.joinCode = code; S.room = { id:'r9', code, hostUid:'u:foo', hostName:'阿屎王', members:[mem], status:'wait' }; return Promise.resolve({ ok:true, id:'r9', code, uid: mem.uid }); };
      CloudAuth.roomGet = (code) => { if (!S.room && code === 'TEST1') S.room = { id:'r9', code, hostUid:'u:foo', hostName:'阿屎王', members:[{uid:'u:foo',name:'阿屎王',skin:'classic',lv:3,atk:100,hp:900,def:40,ready:true}], status:'wait' }; return Promise.resolve(S.room); };
      CloudAuth.roomUpdate = (id, patch) => { if (S.room) { Object.assign(S.room, patch); S.joined = patch.members; } return Promise.resolve(true); };
    });
    await pg.evaluate(()=>document.querySelector('#chatPeek').click());
    await pg.waitForTimeout(700);
    await pg.evaluate(()=>{ [...document.querySelectorAll('.cnm-btn')].find(b=>b.textContent.includes('阿屎王')).click(); });
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: `_s192_card_${vp.w}.png` });
    console.log(vp.w, 'CARD:', (await pg.evaluate(()=>document.getElementById('pcBody').innerText)).replace(/\n/g,' | '));
    await pg.evaluate(()=>document.querySelector('#pcClose').click());
    await pg.evaluate(()=>{ [...document.querySelectorAll('[data-joinroom]')][0].click(); });
    await pg.waitForTimeout(1200);
    console.log(vp.w, 'JOIN:', await pg.evaluate(()=>({ code: window.__S.joinCode, coop: document.getElementById('coopBody')?.innerText.slice(0,60) })));
    console.log(vp.w, 'ERRS:', errs.slice(0,4));
    await pg.close();
  }
  await b.close();
})();
