const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsGive(5000));
 await p.evaluate(()=>window.__lsOpenMenu('tech')); await p.waitForTimeout(300);
 await p.evaluate(()=>{const t=document.querySelector('.tech-group-title[data-group="queue"]'); t&&t.scrollIntoView({block:'start'});}); await p.waitForTimeout(400);
 await p.screenshot({path:'_s273_queue_tech.png'});
 await b.close();
})();
