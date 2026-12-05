const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE',e.message.slice(0,80)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__openBattle()); await p.waitForTimeout(300);
 console.log('title',await p.evaluate(()=>document.getElementById('bTitle').textContent));
 await p.screenshot({path:'_s253_title.png'});
 await b.close();
})();
