const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 360, height: 640 } });
  const errs=[]; pg.on('pageerror', e=>errs.push(e.message));
  await pg.addInitScript(() => { localStorage.setItem('ls_save_v1', JSON.stringify({bag:1000,best:1000,rawPoop:1000,items:{},tech:{},towerClimb:true,towerCleared:{0:true},spiritLv:{},constel:{},equipped:{},tutDone:1})); });
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil:'load' }); await pg.waitForTimeout(2000);
  await pg.evaluate(() => {
    CloudAuth.setMe({ user:'me', nickname:'我' });
    const st = window.__st = { room:null, msgs: { 'dm:coop:TEST1': [], team: [{id:1,name:'路人',body:'缺人吗',uid:'u:x'}] } };
    CloudAuth.roomSelf=()=>Promise.resolve({uid:'u:me',name:'我',logged:true});
    CloudAuth.roomCreate=(m,f,mem)=>{st.room={id:'r1',code:'TEST1',hostUid:'u:me',hostName:'我',mode:m,floor:f,status:'wait',members:[mem],state:null,t:Date.now()};return Promise.resolve({ok:true,id:'r1',code:'TEST1'});};
    CloudAuth.roomGet=()=>Promise.resolve(st.room?JSON.parse(JSON.stringify(st.room)):null);
    CloudAuth.roomOpen=()=>Promise.resolve(st.room?[JSON.parse(JSON.stringify(st.room))]:[]);
    CloudAuth.roomUpdate=(id,p)=>{if(st.room)for(const k in p)st.room[k]=p[k];return Promise.resolve(true);};
    CloudAuth.chatSelf=()=>Promise.resolve({uid:'u:me',anonId:'a:me',name:'我',logged:true});
    CloudAuth.chatList=(n,room)=>Promise.resolve((st.msgs[room]||[]).slice(0,n));
    CloudAuth.chatSend=(t,room)=>{ (st.msgs[room]=st.msgs[room]||[]).push({id:(st.msgs[room]||[]).length+1,name:'我',body:t,uid:'u:me',t:new Date().toISOString()}); return Promise.resolve({ok:true,name:'我'}); };
  });
  await pg.click('#helper'); await pg.waitForTimeout(300); await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(1400);
  await pg.click('#coopNew'); await pg.waitForTimeout(1200);
  console.log('room has chat btn:', await pg.evaluate(()=>!!document.getElementById('coopChatGo')));
  await pg.screenshot({ path:'_s191_room.png' });
  await pg.click('#coopChatGo'); await pg.waitForTimeout(1200);
  console.log('TITLE:', await pg.evaluate(()=>document.getElementById('chatTitle').textContent));
  console.log('TAB ON:', await pg.evaluate(()=>document.querySelector('#chatTabs .on')?.textContent));
  console.log('LIST:', await pg.evaluate(()=>document.getElementById('chatList').innerText));
  await pg.fill('#chatInput', '队内说话测试'); await pg.click('#chatBtn'); await pg.waitForTimeout(1200);
  console.log('LIST2:', await pg.evaluate(()=>document.getElementById('chatList').innerText));
  await pg.screenshot({ path:'_s191_chat.png' });
  // 切换大厅，确认是公开频道
  await pg.click('[data-ctab="team"]'); await pg.waitForTimeout(900);
  console.log('TEAM:', await pg.evaluate(()=>document.getElementById('chatTitle').textContent+' / '+document.getElementById('chatList').innerText));
  console.log('ERRS:', errs.slice(0,4));
  await b.close();
})();
