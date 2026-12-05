const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:360,height:640}});
 p.on('pageerror',e=>console.log('PE',e.message.slice(0,90)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 console.log('guide before',await p.evaluate(()=>document.getElementById('guideCard')?.classList.contains('on')));
 await p.evaluate(()=>document.querySelector('#tabbar [data-tab="skin"]').click()); await p.waitForTimeout(500);
 console.log('guide open',await p.evaluate(()=>document.getElementById('guideCard')?.classList.contains('on')));
 await p.screenshot({path:'_s224_gdpanel.png'});
 await p.evaluate(()=>document.getElementById('menuClose').click()); await p.waitForTimeout(400);
 console.log('guide after',await p.evaluate(()=>document.getElementById('guideCard')?.classList.contains('on')));
 await b.close();
})();
