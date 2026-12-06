const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsGive(5000));
 await p.evaluate(()=>window.__lsTech.startExplore('sewer')); await p.waitForTimeout(200);
 await p.evaluate(()=>window.__lsTech.craft('compressed',1)); await p.waitForTimeout(100);
 await p.evaluate(()=>window.__lsTech.qstart('multi2')); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsOpenMenu('craft')); await p.waitForTimeout(400);
 await p.screenshot({path:'_s270_craftqueue.png'});
 await p.evaluate(()=>window.__lsTech.leave()); await p.waitForTimeout(500);
 await p.evaluate(()=>window.__lsOpenMenu('tech')); await p.waitForTimeout(400);
 await p.screenshot({path:'_s271_researchwait.png'});
 await b.close();
})();
