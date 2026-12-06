const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsGive(200));
 await p.evaluate(()=>window.__lsOpenMenu('craft')); await p.waitForTimeout(400);
 await p.locator('[data-craft="compressed"][data-n="1"]').first().click().catch(e=>console.log('click fail',e.message));
 await p.waitForTimeout(600);
 console.log('queue',await p.locator('.cq-block').count(), await p.locator('.craft-card').count());
 await p.screenshot({path:'_s269_craftq.png'});
 console.log('errs',errs);
 await b.close();
})();
