const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:360,height:640}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsGive(50000));
 for (const [name,panel] of [['home',null],['craft','craft'],['tech','tech'],['equip','equip']]) {
  if(panel){await p.evaluate(x=>window.__lsOpenMenu(x),panel); await p.waitForTimeout(400);}
  await p.screenshot({path:`_ui360_${name}.png`});
 }
 await b.close();
})();
