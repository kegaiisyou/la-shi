const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,80)));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?cb='+Date.now(),{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForTimeout(6000); const f=p.frameLocator('iframe');
 console.log('src',(await p.evaluate(()=>document.querySelector('iframe').src)).slice(-26));
 await f.locator('[data-gd-skip]').click().catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>document.querySelector('iframe').contentWindow.__openBattle()); await p.waitForTimeout(300);
 console.log('title',await f.locator('#bTitle').innerText());
 await p.screenshot({path:'_s254_live25.png'});
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
