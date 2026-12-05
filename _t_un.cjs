const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,100)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
 await p.evaluate(()=>{const el=document.querySelector('[data-gd-skip]');if(el)el.click();}); await p.waitForTimeout(400);
 await p.click('#tabbar [data-tab="skin"]'); await p.waitForTimeout(700);
 await p.click('[data-spd="classic"]'); await p.waitForTimeout(400);
 console.log('A',await p.evaluate(()=>document.querySelector('[data-sunset]')&&document.querySelector('[data-sunset]').textContent));
 await p.click('[data-sunset]'); await p.waitForTimeout(500);
 console.log('B',await p.evaluate(()=>[document.querySelector('[data-sunset]').textContent, document.querySelector('.spd-cond').textContent, localStorage.getItem('ls_skin_on')]));
 await p.screenshot({path:'_s211_off.png'});
 await p.evaluate(()=>{window.CloudAuth={me:()=>({uid:'x'})};});
 await p.click('[data-sunset]'); await p.waitForTimeout(400);
 console.log('C',await p.evaluate(()=>[document.querySelector('[data-sunset]').textContent, localStorage.getItem('ls_skin_on')]));
 await b.close();
})();
