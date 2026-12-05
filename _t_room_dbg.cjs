const { chromium } = require('playwright');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.5.9.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('console',m=>{ if(/coop|room|error/i.test(m.text())) console.log('C:',m.text().slice(0,160)); });
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,120)));
 await p.goto(URL,{waitUntil:'load'}); await p.waitForTimeout(2200);
 await p.evaluate(async()=>{ await CloudAuth.login('cooptest1','123456'); }); await p.waitForTimeout(1000);
 await p.click('#helper'); await p.waitForTimeout(300);
 await p.click('[data-panel="coop"]'); await p.waitForTimeout(700);
 const resp=await p.evaluate(async()=>{
   const self=await CloudAuth.roomSelf();
   const r=await CloudAuth.roomCreate('tower',3,{uid:self.uid,name:self.name,skin:'lava',lv:5,atk:300,hp:2500,def:120,ready:false});
   const g=r.ok?await CloudAuth.roomGet(r.code):null;
   return {r,g:g&&{code:g.code,status:g.status,floor:g.floor,n:(g.members||[]).length}};
 });
 console.log('API:',JSON.stringify(resp));
 await b.close();
})();
