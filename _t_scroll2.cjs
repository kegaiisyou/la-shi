const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:360,height:640}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1000);
 await p.evaluate(async()=>{ await CloudAuth.login('cooptest2','123456'); }); await p.waitForTimeout(900);
 await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='跳过'); if(b) b.click(); });
 await p.evaluate(()=>document.querySelector('#chatPeek').click()); await p.waitForTimeout(700);
 await p.evaluate(()=>{ const t=[...document.querySelectorAll('#chatTabs [data-ctab]')].find(x=>x.getAttribute('data-ctab')==='dm'); t&&t.click(); });
 await p.waitForTimeout(1500);
 await p.evaluate(()=>{ document.querySelector('.dm-item').click(); });
 await p.waitForTimeout(1800);
 console.log(await p.evaluate(()=>{
   const box=document.getElementById('chatList');
   const kids=[...box.children].map(k=>({c:k.className.slice(0,24),h:k.offsetHeight}));
   return {n:kids.length,kids,total:kids.reduce((a,b)=>a+b.h,0),sh:box.scrollHeight,ch:box.clientHeight,st:box.scrollTop,cs:getComputedStyle(box).flex};
 }));
 await b.close();
})();
