const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?cb='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000});
 await p.waitForTimeout(3500);
 const info=await p.evaluate(()=>{const f=document.querySelector('iframe'); const w=f&&f.contentWindow; return {ver:w&&w.__LS_VER, rail:w?[...w.document.querySelectorAll('.side-rail .lb')].map(x=>x.textContent):[]};});
 const f=p.frameLocator('iframe');
 await f.locator('[data-gd-skip]').click().catch(()=>{});
 await f.locator('.side-rail button').filter({hasText:'制作'}).click().catch(()=>{});
 await p.waitForTimeout(600);
 const tabs=await f.locator('.craft-tab').count();
 console.log(JSON.stringify({info,tabs,errs}));
 await p.screenshot({path:'_s275_live265.png'});
 await b.close();
})();
