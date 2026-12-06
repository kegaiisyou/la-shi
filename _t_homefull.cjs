const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'}); await p.waitForTimeout(1000);
 await p.evaluate(()=>window.__lsGive(50000));
 await p.evaluate(()=>{window.__lsSkin&&window.__lsSkin(2)}); await p.waitForTimeout(500);
 await p.screenshot({path:'_ui_homefull.png'});
 await b.close();
})();
