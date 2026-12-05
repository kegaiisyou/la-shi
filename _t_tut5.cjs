const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,80)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 const step=async t=>console.log(t,await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,3).join(' | ')));
 await step('start');
 for(let i=0;i<6;i++){const box=await p.locator('#poop').boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/3);await p.mouse.down();await p.waitForTimeout(1100);await p.mouse.up();await p.waitForTimeout(450);}
 await p.evaluate(()=>document.getElementById('flush').click()); await p.waitForTimeout(800);
 await step('after flush');
 console.log('battle?',await p.evaluate(()=>document.getElementById('battle').classList.contains('show')));
 await p.evaluate(()=>document.querySelector('[data-gd-go]').click()); await p.waitForTimeout(600);
 await p.evaluate(()=>document.getElementById('menuClose').click()); await p.waitForTimeout(700);
 await step('after tech');
 await p.evaluate(()=>document.querySelector('[data-gd-go]').click()); await p.waitForTimeout(600);
 await p.evaluate(()=>document.getElementById('menuClose').click()); await p.waitForTimeout(700);
 await step('after task');
 await p.screenshot({path:'_s240_last.png'});
 await p.evaluate(()=>document.querySelector('[data-gd-end]').click()); await p.waitForTimeout(500);
 console.log('off',await p.evaluate(()=>!document.getElementById('guideCard').classList.contains('on')));
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
