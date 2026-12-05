const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,80)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1300);
 const step=async t=>console.log(t, await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,4).join(' | ')));
 await step('start');
 for(let i=0;i<8;i++){const box=await p.locator('#poop').boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/3);await p.mouse.down();await p.waitForTimeout(1200);await p.mouse.up();await p.waitForTimeout(500);}
 await p.evaluate(()=>document.getElementById('flush').click()); await p.waitForTimeout(900);
 await step('after flush');
 console.log('battle?',await p.evaluate(()=>document.getElementById('battle').classList.contains('show')));
 await p.evaluate(()=>document.querySelector('[data-gd-go]').click()); await p.waitForTimeout(700);
 await p.evaluate(()=>document.querySelector('[data-craft="compressed"][data-n="1"]').click()); await p.waitForTimeout(700);
 await p.evaluate(()=>document.getElementById('menuClose').click()); await p.waitForTimeout(1400);
 await step('after craft');
 await p.evaluate(()=>document.querySelector('[data-gd-go]').click()); await p.waitForTimeout(700);
 await p.evaluate(()=>document.getElementById('menuClose').click()); await p.waitForTimeout(900);
 await step('after tech');
 await p.evaluate(()=>document.querySelector('[data-gd-go]').click()); await p.waitForTimeout(700);
 await p.evaluate(()=>document.getElementById('menuClose').click()); await p.waitForTimeout(900);
 await step('after task');
 await p.screenshot({path:'_s238_last.png'});
 console.log('endBtn',await p.evaluate(()=>!!document.querySelector('[data-gd-end]')));
 if(await p.evaluate(()=>!!document.querySelector('[data-gd-end]'))){await p.evaluate(()=>document.querySelector('[data-gd-end]').click()); await p.waitForTimeout(600);}
 console.log('guide on?',await p.evaluate(()=>document.getElementById('guideCard').classList.contains('on')));
 await p.screenshot({path:'_s239_final.png'});
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
