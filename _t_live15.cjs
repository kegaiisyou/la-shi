const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,100)));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?cb='+Date.now(),{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForTimeout(6000);
 const f=p.frameLocator('iframe');
 console.log('src',await p.evaluate(()=>document.querySelector('iframe').src));
 await f.locator('[data-gd-skip]').click().catch(()=>{});
 await p.waitForTimeout(500);
 await f.locator('#tabbar [data-tab="skin"]').click(); await p.waitForTimeout(800);
 await f.locator('[data-spd="mecha"]').click().catch(async()=>{ console.log('mecha锁定'); });
 await p.waitForTimeout(600);
 console.log(JSON.stringify(await f.locator('.spd-back').innerText().catch(()=>'none')).slice(0,300));
 await b.close();
})();
