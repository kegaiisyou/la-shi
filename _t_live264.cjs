const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?cb='+Date.now(),{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForTimeout(7000); console.log('ver',await p.evaluate(()=>window.__LS_VER.v));
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.__lsGive(5000));
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.__lsTech.startExplore('sewer')); await p.waitForTimeout(200);
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.__lsTech.craft('compressed',1)); await p.waitForTimeout(200);
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.__lsTech.qstart('multi2')); await p.waitForTimeout(200);
 console.log('state',await p.evaluate(()=>JSON.stringify(document.querySelector('iframe').contentWindow.__lsTech.queue())));
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.__lsOpenMenu('craft')); await p.waitForTimeout(400);
 const f=p.frameLocator('iframe'); console.log('head',await f.locator('.cq-head span').innerText());
 await p.screenshot({path:'_s274_live264.png'});
 console.log('errs',errs);
 await b.close();
})();
