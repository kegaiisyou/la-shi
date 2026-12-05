const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE',e.message.slice(0,80)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1300);
 const step=async(tag)=>console.log(tag, await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,4).join(' | ')));
 await step('s');
 // 挤到满 3 次，倒
 for(let i=0;i<8;i++){const box=await p.locator('#poop').boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/3);await p.mouse.down();await p.waitForTimeout(1500);await p.mouse.up();await p.waitForTimeout(400);}
 await step('after holds');
 await p.evaluate(()=>document.getElementById('flush').click()); await p.waitForTimeout(700);
 await step('after flush');
 await p.evaluate(()=>document.querySelector('[data-gd-go]').click()); await p.waitForTimeout(700);
 console.log('craft cards',(await p.evaluate(()=>document.getElementById('craftBody').innerText)).replace(/\n/g,' | ').slice(0,90));
 const btn=await p.$('[data-craft="compressed"][data-n="1"]') || await p.$('[data-craft="compressed"]');
 if(btn){await btn.click(); await p.waitForTimeout(1000);} else console.log('no craft btn');
 await p.evaluate(()=>document.getElementById('menuClose').click()); await p.waitForTimeout(700);
 await step('after craft');
 await p.screenshot({path:'_s232_aftercraft.png'});
 await b.close();
})();
