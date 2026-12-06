const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:360,height:640}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{}); await p.waitForTimeout(400);
 await p.evaluate(()=>window.__lsGive(50000));
 await p.evaluate(()=>window.__lsOpenMenu('tech')); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsTech.start('multi2')); await p.waitForTimeout(400);
 await p.screenshot({path:'_s263_tech_360.png'});
 await p.waitForTimeout(26500);
 console.log('after',await p.evaluate(()=>JSON.stringify(window.__lsTech.state())));
 await p.screenshot({path:'_s264_tech_done.png'});
 console.log('errs',errs);
 await b.close();
})();
