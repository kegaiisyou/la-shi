const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE:',e.message.slice(0,120)));
 p.on('console',m=>{ if(m.type()==='error') console.log('CE:',m.text().slice(0,120)); });
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
 await p.click('#tabbar [data-tab="skin"]'); await p.waitForTimeout(900);
 console.log('BODY:', (await p.evaluate(()=>document.getElementById('spiritBody').innerText)).replace(/\n/g,' | ').slice(0,120));
 await p.screenshot({path:'_s205_err.png'});
 await b.close();
})();
