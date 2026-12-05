const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 for (const vp of [{w:400,h:860},{w:360,h:640}]) {
   const c=await b.newContext({viewport:{width:vp.w,height:vp.h}}), p=await c.newPage();
   const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,80)));
   await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
   await p.evaluate(async()=>{ await CloudAuth.login('cooptest2','123456'); }); await p.waitForTimeout(1200);
   await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='跳过'); if(b) b.click(); });
   await p.evaluate(()=>document.querySelector('#chatPeek').click()); await p.waitForTimeout(1200);
   await p.evaluate(()=>{ const t=[...document.querySelectorAll('#chatTabs [data-ctab]')].find(x=>x.getAttribute('data-ctab')==='dm'); t&&t.click(); });
   await p.waitForTimeout(2000);
   await p.evaluate(()=>{ const el=document.querySelector('.dm-item'); if(el) el.click(); });
   await p.waitForTimeout(1800);
   console.log(vp.w,'join buttons:', await p.evaluate(()=>document.querySelectorAll('[data-joinroom]').length), 'msgs:', await p.evaluate(()=>document.querySelectorAll('.cmsg,.cb-row').length||0));
   await p.screenshot({path:`_s196_dm_${vp.w}.png`});
   console.log(vp.w,'ERRS:',errs.slice(0,3));
   await p.close();
 }
 await b.close();
})();
