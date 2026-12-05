const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:360,height:640}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
 await p.evaluate(async()=>{ await CloudAuth.login('cooptest2','123456'); }); await p.waitForTimeout(1000);
 await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='跳过'); if(b) b.click(); });
 await p.evaluate(()=>document.querySelector('#chatPeek').click()); await p.waitForTimeout(800);
 await p.evaluate(()=>{ const t=[...document.querySelectorAll('#chatTabs [data-ctab]')].find(x=>x.getAttribute('data-ctab')==='dm'); t&&t.click(); });
 await p.waitForTimeout(1800);
 await p.evaluate(()=>{ const el=document.querySelector('.dm-item'); if(el) el.click(); });
 await p.waitForTimeout(2000);
 console.log(await p.evaluate(()=>{
   const box=document.getElementById('chatList');
   const chain=[]; let e=box;
   for(let i=0;i<4&&e;i++){ const cs=getComputedStyle(e); chain.push({id:e.id||e.className,sh:e.scrollHeight,ch:e.clientHeight,st:e.scrollTop,ov:cs.overflowY,h:cs.height}); e=e.parentElement; }
   return chain;
 }));
 await b.close();
})();
