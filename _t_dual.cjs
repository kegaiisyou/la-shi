const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const ctx = await b.newContext({ viewport: { width: 400, height: 860 } });
  const setup = async (pg, uid, name) => {
    pg.on('pageerror', e=>console.log(uid,'PE:',e.message));
    await pg.goto('http://localhost:8899/_prev.html', { waitUntil:'load' }); await pg.waitForTimeout(1800);
    await pg.evaluate(({uid,name}) => {
      CloudAuth.setMe({ user: uid, nickname: name });
      const LS = { get:()=>JSON.parse(localStorage.getItem('__room')||'null'), set:(o)=>localStorage.setItem('__room',JSON.stringify(o)) };
      const CH = { get:()=>JSON.parse(localStorage.getItem('__chat')||'[]'), set:(o)=>localStorage.setItem('__chat',JSON.stringify(o)) };
      CloudAuth.roomSelf = () => Promise.resolve({ uid:'u:'+uid, name, logged:true });
      CloudAuth.roomCreate = (mode,floor,mem) => { const r={id:'r1',code:'TEST1',hostUid:'u:'+uid,hostName:name,mode,floor,status:'wait',members:[mem],state:null,t:Date.now()}; LS.set(r); return Promise.resolve({ok:true,id:'r1',code:'TEST1',uid:'u:'+uid}); };
      CloudAuth.roomGet = (c) => Promise.resolve(JSON.parse(JSON.stringify(LS.get()||null)));
      CloudAuth.roomOpen = () => Promise.resolve([LS.get()].filter(Boolean));
      CloudAuth.roomUpdate = (id,p) => { const r=LS.get()||{}; for(const k in p) r[k]=p[k]; r.t=Date.now(); LS.set(r); return Promise.resolve(true); };
      CloudAuth.chatList = (n,room) => Promise.resolve(CH.get());
      CloudAuth.chatSend = (t,room) => { const a=CH.get(); a.unshift({uid:'u:'+uid,name,body:t}); CH.set(a); return Promise.resolve({ok:true}); };
    }, { uid, name });
    await pg.click('#helper'); await pg.waitForTimeout(300); await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(1500);
    return pg;
  };
  const p1 = await setup(await ctx.newPage(), 'me', '我');
  const p2 = await setup(await ctx.newPage(), 'mate', '队友阿屎');
  await p1.click('#coopNew'); await p1.waitForTimeout(900);
  // B 加入
  await p2.fill('#coopCodeIn', 'TEST1'); await p2.click('#coopCodeGo'); await p2.waitForTimeout(1200);
  console.log('P2 room:', (await p2.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,120));
  await p2.click('#coopReady'); await p2.waitForTimeout(1500);
  await p1.click('#coopStart'); await p1.waitForTimeout(2600);
  console.log('P2 fight:', (await p2.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,160));
  // 聊天 A -> B
  await p1.fill('#coopChatIn', '冲啊兄弟们'); await p1.click('#coopChatSend');
  await p2.waitForTimeout(3500);
  console.log('B chat:', await p2.evaluate(()=>document.querySelector('.cc-list')?.innerText));
  // B 回复
  await p2.fill('#coopChatIn', '收到！'); await p2.click('#coopChatSend');
  await p1.waitForTimeout(3500);
  console.log('A chat:', await p1.evaluate(()=>document.querySelector('.cc-list')?.innerText));
  console.log('A body:', (await p1.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,120));
  await b.close();
})();
