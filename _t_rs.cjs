const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{});
 await p.waitForTimeout(400);
 await p.evaluate(()=>window.__lsGive(50000));
 await p.evaluate(()=>window.__lsOpenMenu('tech')); await p.waitForTimeout(500);
 await p.screenshot({path:'_s260_tech_idle.png'});
 await p.evaluate(()=>window.__lsTech.start('multi2')); await p.waitForTimeout(500);
 console.log('state',await p.evaluate(()=>JSON.stringify(window.__lsTech.state())));
 await p.screenshot({path:'_s261_tech_run.png'});
 // queue another while running
 await p.evaluate(()=>window.__lsTech.start('multi3')); await p.waitForTimeout(300);
 console.log('queue',await p.evaluate(()=>JSON.stringify(window.__lsTech.state())));
 await p.screenshot({path:'_s262_tech_queue.png'});
 console.log('errs',errs.slice(0,5));
 await b.close();
})();
