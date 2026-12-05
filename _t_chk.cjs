const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,90)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>{const el=document.querySelector('[data-gd-skip]');if(el)el.click();}); await p.waitForTimeout(300);
 await p.click('#tabbar [data-tab="skin"]'); await p.waitForTimeout(700);
 await p.click('[data-spd="classic"]'); await p.waitForTimeout(400);
 console.log('sunset?',await p.evaluate(()=>!!document.querySelector('[data-sunset]')));
 console.log('cond',await p.evaluate(()=>document.querySelector('.spd-cond').textContent));
 await b.close();
})();
