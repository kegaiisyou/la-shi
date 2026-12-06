const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}}); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?cb='+Date.now(),{waitUntil:'domcontentloaded',timeout:60000});
 await p.waitForTimeout(3000);
 const f=p.frameLocator('iframe');
 await f.locator('[data-gd-skip]').click().catch(()=>{});
 await f.locator('.side-rail button').filter({hasText:'更多'}).click().catch(()=>{});
 await p.waitForTimeout(300);
 await f.locator('.menu-rail button').filter({hasText:'科技'}).click().catch(()=>{});
 await p.waitForTimeout(600);
 const coin=await f.locator('.tech-btn .tb-cost img').first().evaluate(el=>({src:el.src,w:el.naturalWidth,h:el.naturalHeight})).catch(e=>String(e));
 console.log(JSON.stringify({ver:await p.evaluate(()=>window.__LS_VER),coin,errs}));
 await p.screenshot({path:'_s277_live267.png'});
 await b.close();
})();
