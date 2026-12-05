const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE',e.message.slice(0,80)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1300);
 // 挤两次 + 冲
 for(let i=0;i<2;i++){const box=await p.locator('#poop').boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/3);await p.mouse.down();await p.waitForTimeout(1600);await p.mouse.up();await p.waitForTimeout(400);}
 await p.evaluate(()=>document.getElementById('flush').click()); await p.waitForTimeout(700);
 console.log('bag',await p.evaluate(()=>document.getElementById('topCount')?.textContent));
 await p.evaluate(()=>document.querySelector('[data-panel="craft"]').click()); await p.waitForTimeout(600);
 console.log((await p.evaluate(()=>document.getElementById('craftBody').innerText)).replace(/\n/g,' | ').slice(0,300));
 await b.close();
})();
