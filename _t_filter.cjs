const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1000);
 await p.evaluate(()=>window.__lsGive(50000)); await p.evaluate(()=>window.__lsOpenMenu('craft')); await p.waitForTimeout(300);
 await p.click('[data-craft-tab="equip"]'); await p.waitForTimeout(300);
 console.log('cards',await p.locator('.craft-card').count(),'errs',errs);
 await p.screenshot({path:'_ui_craft_equip.png'});
 await b.close();
})();
