const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 async function shot(tag, vp, setup){
   const c=await b.newContext({viewport:{width:vp.w,height:vp.h}}); const p=await c.newPage();
   const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,70)));
   await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1000);
   if(setup) await setup(p);
   await p.waitForTimeout(1200);
   const info=await p.evaluate(()=>{
     const h=document.getElementById('helper');
     return { hide: h.classList.contains('hide'), shown: !!(h.offsetParent), guide: document.getElementById('guideCard')?.innerText.slice(0,80) };
   });
   console.log(tag, JSON.stringify(info), errs.slice(0,2));
   await p.screenshot({path:`_s198_${tag}.png`});
   await c.close();
 }
 await shot('fresh_400',{w:400,h:860},null);
 await shot('fresh_360',{w:360,h:640},null);
 // 跳过引导但仍未登录
 await shot('skip_anon',{w:400,h:860},async p=>{
   await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='跳过'); if(b) b.click(); });
 });
 // 跳过并登录
 await shot('skip_login',{w:400,h:860},async p=>{
   await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='跳过'); if(b) b.click(); });
   await p.evaluate(async()=>{ await CloudAuth.login('cooptest2','123456'); }); await p.waitForTimeout(900);
   await p.evaluate(()=>{ if(window.refreshUser) refreshUser(); });
 });
 await b.close();
})();
