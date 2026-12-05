const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,120)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
 await p.evaluate(async()=>{ await CloudAuth.login('cooptest1','123456'); }); await p.waitForTimeout(1200);
 await p.evaluate(()=>{ const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='跳过'); if(b) b.click(); });
 await p.click('#helper'); await p.waitForTimeout(300);
 await p.click('[data-panel="coop"]'); await p.waitForTimeout(700);
 await p.click('#coopNew');
 for (const t of [800,1600,3000,5000]) {
   await p.waitForTimeout(t===800?800:t-([800,1600,3000,5000][[800,1600,3000,5000].indexOf(t)-1]));
   console.log(t, (await p.evaluate(()=>document.getElementById('coopBody').innerText)).replace(/\n/g,' | ').slice(0,110));
 }
 await p.screenshot({path:'_s195_create.png'});
 await b.close();
})();
