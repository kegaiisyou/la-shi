const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,90)));
 await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html',{waitUntil:'load'}); await p.waitForTimeout(1500);
 console.log(await p.evaluate(()=>window.__LS_VER&&window.__LS_VER.v));
 await p.evaluate(()=>{ const el=document.querySelector('[data-gd-skip]'); if(el) el.click(); });
 await p.waitForTimeout(400);
 await p.click('#tabbar [data-tab="skin"]'); await p.waitForTimeout(700);
 await p.click('[data-spd="classic"]'); await p.waitForTimeout(500);
 console.log(JSON.stringify(await p.evaluate(()=>document.querySelector('.spd-back').innerText)).slice(0,240));
 await p.screenshot({path:'_s208_live.png'});
 await b.close();
})();
