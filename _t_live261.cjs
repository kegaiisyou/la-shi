const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?cb='+Date.now(),{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForTimeout(7000);
 const f=p.frameLocator('iframe');
 console.log('ver',await p.evaluate(()=>window.__LS_VER&&window.__LS_VER.v));
 await f.locator('[data-gd-skip]').click().catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.__lsGive(5000));
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.__lsOpenMenu('tech'));
 await p.waitForTimeout(600);
 console.log('console?',await f.locator('.rs-console').count(),'tree',await f.locator('.tm-node').count());
 await p.screenshot({path:'_s268_live261.png'});
 console.log('errs',errs);
 await b.close();
})();
