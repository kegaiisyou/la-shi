const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,100)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>{const el=document.querySelector('[data-gd-skip]');if(el)el.click();}); await p.waitForTimeout(400);
 await p.click('#tabbar [data-tab="equip"]'); await p.waitForTimeout(700);
 console.log('slot',await p.evaluate(()=>document.querySelector('.equip-slot.spirit').innerText.replace(/\n/g,' | ')));
 await p.click('.equip-slot.spirit'); await p.waitForTimeout(500);
 console.log('picker',await p.evaluate(()=>document.querySelector('#equipBody').innerText.replace(/\n/g,' | ').slice(0,200)));
 await p.click('[data-spirit-off]'); await p.waitForTimeout(500);
 console.log('after',await p.evaluate(()=>document.querySelector('#equipBody').innerText.replace(/\n/g,' | ').slice(0,200)));
 await p.evaluate(()=>{const b=document.querySelector('[data-back]'); if(b) b.click();}); await p.waitForTimeout(400);
 console.log('slot2',await p.evaluate(()=>document.querySelector('.equip-slot.spirit').innerText.replace(/\n/g,' | ')));
 await p.screenshot({path:'_s212_off.png'});
 await b.close();
})();
