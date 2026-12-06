const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1000);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsGive(50000));
 await p.evaluate(()=>window.__lsToilet('classic',3));
 await p.evaluate(()=>window.__lsTech.start('multi2')); await p.waitForTimeout(3000);
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1200);
 console.log('reload state',await p.evaluate(()=>JSON.stringify(window.__lsTech.state())));
 console.log('mix',await p.evaluate(()=>JSON.stringify(window.__lsMix())));
 await p.waitForTimeout(24000);
 console.log('final',await p.evaluate(()=>JSON.stringify(window.__lsTech.state())));
 console.log('errs',errs);
 await b.close();
})();
