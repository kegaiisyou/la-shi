const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 for(const vp of [{w:400,h:860},{w:360,h:640}]){
  const p=await b.newPage({viewport:{width:vp.w,height:vp.h}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,60)));
  await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1000);
  await p.evaluate(async()=>{ await CloudAuth.login('cooptest2','123456'); }); await p.waitForTimeout(1000);
  await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='跳过'); if(b) b.click(); });
  await p.evaluate(async()=>{
    const self=await CloudAuth.roomSelf();
    const r=await CloudAuth.roomCreate('tower',1,{uid:self.uid,name:self.name,skin:'classic',lv:3,atk:120,hp:900,def:40,ready:false});
    window.__c=r.code;
  });
  await p.waitForTimeout(300);
  await p.click('#helper'); await p.waitForTimeout(250);
  await p.click('[data-panel="coop"]'); await p.waitForTimeout(600);
  await p.evaluate(async(code)=>{ const self=await CloudAuth.roomSelf(); const r=await CloudAuth.roomGet(code);
    const mem=(r.members||[]); mem.push({uid:self.uid,name:self.name,skin:'classic',lv:3,atk:120,hp:900,def:40,ready:true});
    await CloudAuth.roomUpdate(r.id,{members:mem}); }, await p.evaluate(()=>window.__c));
  await p.fill('#coopCodeIn', await p.evaluate(()=>window.__c)); await p.click('#coopCodeGo'); await p.waitForTimeout(2200);
  console.log(vp.w, (await p.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,90), errs.slice(0,2));
  await p.screenshot({path:`_s197_room_${vp.w}.png`});
  await p.close();
 }
 await b.close();
})();
