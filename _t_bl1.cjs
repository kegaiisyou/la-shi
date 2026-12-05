const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,100)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
 await p.click('#tabbar [data-tab="skin"]'); await p.waitForTimeout(700);
 await p.click('[data-spd="classic"]'); await p.waitForTimeout(500);
 console.log(JSON.stringify(await p.evaluate(()=>document.querySelector('.spd-back').innerText)));
 await p.screenshot({path:'_s206_bl_400.png'});
 const p2=await b.newPage({viewport:{width:360,height:640}});
 await p2.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p2.waitForTimeout(1200);
 await p2.click('#tabbar [data-tab="skin"]'); await p2.waitForTimeout(700);
 await p2.click('[data-spd="classic"]'); await p2.waitForTimeout(500);
 await p2.screenshot({path:'_s206_bl_360.png'});
 await b.close();
})();
