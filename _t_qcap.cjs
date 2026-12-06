const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsGive(5000));
 await p.evaluate(()=>window.__lsTech.startExplore('sewer')); await p.waitForTimeout(150);
 await p.evaluate(()=>window.__lsTech.craft('compressed',1)); await p.waitForTimeout(150);
 await p.evaluate(()=>window.__lsTech.qstart('multi2')); await p.waitForTimeout(200);
 console.log('base queue',await p.evaluate(()=>JSON.stringify(window.__lsTech.queue())));
 // force unlock wq2 via debug? no; inspect cap via UI not exposed. add later
 await p.evaluate(()=>window.__lsOpenMenu('craft')); await p.waitForTimeout(300);
 await p.screenshot({path:'_s272_qcap.png'});
 console.log('errs',errs);
 await b.close();
})();
