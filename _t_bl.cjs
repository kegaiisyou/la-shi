const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 for (const [w,h] of [[400,860],[360,640]]) {
  const p=await b.newPage({viewport:{width:w,height:h}});
  p.on('pageerror',e=>console.log('PE:',e.message.slice(0,100)));
  await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
  await p.click('#tabbar [data-tab="skin"]'); await p.waitForTimeout(700);
  const cards=await p.$$('[data-spd]');
  await cards[0].click(); await p.waitForTimeout(500);
  console.log(w, (await p.evaluate(()=>document.getElementById('spiritBody').innerText)).replace(/\n/g,' | ').slice(0,600));
  await p.screenshot({path:`_s206_bl_${w}.png`,fullPage:false});
  await p.close();
 }
 await b.close();
})();
