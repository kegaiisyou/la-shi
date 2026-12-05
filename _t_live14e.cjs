const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,120)));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?cb='+Date.now(),{waitUntil:'domcontentloaded',timeout:45000});
 await p.waitForTimeout(4000);
 console.log('ver',await p.evaluate(()=>window.__LS_VER&&window.__LS_VER.v));
 await p.evaluate(()=>{ const el=document.querySelector('[data-gd-skip]'); if(el) el.click(); });
 await p.waitForTimeout(500);
 await p.click('#tabbar [data-tab="skin"]'); await p.waitForTimeout(900);
 console.log('cards',await p.evaluate(()=>document.querySelectorAll('[data-spd]').length));
 await p.click('[data-spd="classic"]'); await p.waitForTimeout(600);
 console.log(JSON.stringify(await p.evaluate(()=>document.querySelector('.spd-back').innerText)).slice(0,240));
 await p.screenshot({path:'_s209_live.png'});
 await b.close();
})();
