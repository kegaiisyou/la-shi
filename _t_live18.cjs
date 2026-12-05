const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,90)));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?cb='+Date.now(),{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForTimeout(6000); const f=p.frameLocator('iframe');
 console.log('src',(await p.evaluate(()=>document.querySelector('iframe').src)).slice(-27));
 await f.locator('[data-gd-skip]').click().catch(()=>{}); await p.waitForTimeout(400);
 await f.locator('#tabbar [data-tab="wish"]').click(); await p.waitForTimeout(700);
 console.log('chip',(await f.locator('.wish-chips').innerText()).replace(/\n/g,' '));
 await f.locator('#menuClose, [data-close]').first().click().catch(()=>{});
 await p.waitForTimeout(400);
 await f.locator('#tabbar [data-tab="equip"]').click(); await p.waitForTimeout(600);
 console.log('slot',(await f.locator('.equip-slot.spirit').innerText()).replace(/\n/g,' | '));
 await p.screenshot({path:'_s223_live.png'});
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
