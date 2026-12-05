const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,80)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1300);
 for(let i=0;i<8;i++){const box=await p.locator('#poop').boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/3);await p.mouse.down();await p.waitForTimeout(1200);await p.mouse.up();await p.waitForTimeout(600);}
 await p.evaluate(()=>document.getElementById('flush').click()); await p.waitForTimeout(800);
 console.log('s3',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,4).join(' | ')));
 await p.evaluate(()=>document.querySelector('[data-gd-go]').click()); await p.waitForTimeout(700);
 await p.screenshot({path:'_s234_craft.png'});
 const can=await p.evaluate(()=>{const b=document.querySelector('[data-craft="compressed"][data-n="1"]');return b?{dis:b.disabled,txt:b.innerText}:null;});
 console.log('craft btn',can);
 await p.evaluate(()=>document.querySelector('[data-craft="compressed"][data-n="1"]').click()); await p.waitForTimeout(1000);
 await p.screenshot({path:'_s235_queued.png'});
 await p.evaluate(()=>document.getElementById('menuClose').click()); await p.waitForTimeout(1500);
 console.log('s4',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,4).join(' | ')));
 await p.screenshot({path:'_s236_s4.png'});
 if(await p.evaluate(()=>!!document.querySelector('[data-gd-go]'))){ await p.evaluate(()=>document.querySelector('[data-gd-go]').click()); await p.waitForTimeout(700); console.log('tech opened',await p.evaluate(()=>document.querySelector('.panel-pane.on')?.id)); await p.evaluate(()=>document.getElementById('menuClose').click()); await p.waitForTimeout(600);}
 console.log('s4b',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,4).join(' | ')));
 // 点“知道了”推进两屏信息页
 for(let k=0;k<2;k++){ if(await p.evaluate(()=>!!document.querySelector('[data-gd-next]'))){ await p.evaluate(()=>document.querySelector('[data-gd-next]').click()); await p.waitForTimeout(500);} console.log('next',k,await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,3).join(' | ')));}
 await p.evaluate(()=>{const e=document.querySelector('[data-gd-end]');if(e)e.click();}); await p.waitForTimeout(500);
 console.log('done?',await p.evaluate(()=>document.getElementById('guideCard').classList.contains('on')));
 await p.screenshot({path:'_s237_end.png'});
 console.log('errs',JSON.stringify(errs));
 await b.close();
})();
