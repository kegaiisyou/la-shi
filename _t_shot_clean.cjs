const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox','--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 400, height: 860 } });
  await pg.goto('http://localhost:8899/_prev.html', { waitUntil:'load' });
  await pg.evaluate(() => { localStorage.setItem('ls_save_v1', JSON.stringify({bag:1000,best:1000,rawPoop:1000,items:{towerkey:5},tech:{},towerClimb:true,towerCleared:{0:true},spiritLv:{},constel:{},equipped:{},tutDone:1})); });
  await pg.reload({ waitUntil:'load' }); await pg.waitForTimeout(2000);
  await pg.evaluate(() => {
    CloudAuth.setMe({ user:'me', nickname:'我' });
    const st = window.__st = { room:null, msgs:[{uid:'u:mate',name:'队友阿屎',body:'等你开呢'},{uid:'u:me',name:'我',body:'来了来了'}] };
    CloudAuth.roomSelf=()=>Promise.resolve({uid:'u:me',name:'我',logged:true});
    CloudAuth.roomCreate=(m,f,mem)=>{st.room={id:'r1',code:'TEST1',hostUid:'u:me',hostName:'我',mode:m,floor:f,status:'wait',members:[mem],state:null,t:Date.now()};return Promise.resolve({ok:true,id:'r1',code:'TEST1'});};
    CloudAuth.roomGet=()=>Promise.resolve(st.room?JSON.parse(JSON.stringify(st.room)):null);
    CloudAuth.roomOpen=()=>Promise.resolve(st.room?[JSON.parse(JSON.stringify(st.room))]:[]);
    CloudAuth.roomUpdate=(id,p)=>{if(st.room)for(const k in p)st.room[k]=p[k];return Promise.resolve(true);};
    CloudAuth.chatList=()=>Promise.resolve(st.msgs);
    CloudAuth.chatSend=(t)=>{st.msgs.unshift({uid:'u:me',name:'我',body:t});return Promise.resolve({ok:true});};
  });
  await pg.click('#helper'); await pg.waitForTimeout(300); await pg.click('[data-panel="coop"]'); await pg.waitForTimeout(1500);
  await pg.click('#coopNew'); await pg.waitForTimeout(1000);
  await pg.evaluate(()=>window.__st.room.members.push({uid:'u:mate',name:'队友阿屎',skin:'classic',lv:3,atk:120,hp:1100,def:50,crit:8,spd:0,skill:{n:'粪力冲撞',t:'burst',v:1.5,d:''},ready:true}));
  await pg.waitForTimeout(1500);
  await pg.screenshot({ path:'_s190_room_clean.png' });
  await pg.click('#coopStart'); await pg.waitForTimeout(2200);
  await pg.screenshot({ path:'_s190_fight_clean.png' });
  await b.close();
})();
