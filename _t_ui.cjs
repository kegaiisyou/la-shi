const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsGive(50000));
 await p.evaluate(()=>window.__lsToilet('classic',5));
 for (const [name,panel] of [['home',null],['bag','bag'],['equip','equip'],['skin','skin'],['task','task'],['craft','craft'],['tech','tech'],['tower','tower']]) {
   if(panel){ await p.evaluate(x=>window.__lsOpenMenu(x),panel); await p.waitForTimeout(500); }
   await p.screenshot({path:`_ui_${name}.png`});
 }
 console.log('errs',errs);
 await b.close();
})();
