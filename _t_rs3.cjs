const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsGive(50000));
 await p.evaluate(()=>window.__lsOpenMenu('tech')); await p.waitForTimeout(300);
 await p.evaluate(()=>{const e=document.querySelector('#techBody').parentElement; e.scrollTop=e.scrollHeight;}); await p.waitForTimeout(400);
 await p.screenshot({path:'_s266_tech_bottom.png'});
 console.log('map nodes',await p.evaluate(()=>document.querySelectorAll('.tm-node').length));
 console.log('errs',errs);
 await b.close();
})();
