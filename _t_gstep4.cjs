const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE',e.message.slice(0,80)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1400);
 // 快进到第 3 步：按住两轮 + 冲水
 for(let i=0;i<2;i++){const box=await p.locator('#poop').boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/3);await p.mouse.down();await p.waitForTimeout(1600);await p.mouse.up();await p.waitForTimeout(400);}
 await p.evaluate(()=>document.getElementById('flush').click()); await p.waitForTimeout(700);
 console.log('step',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,3).join(' | ')));
 await p.evaluate(()=>document.querySelector('[data-gd-go]').click()); await p.waitForTimeout(700);
 console.log('step after go',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,3).join(' | ')));
 console.log('panel',await p.evaluate(()=>document.querySelector('.panel-pane.on')?.id));
 console.log('guide hidden',await p.evaluate(()=>!document.getElementById('guideCard').classList.contains('on')));
 // 制作一次压缩
 const craftBtn=await p.$('[data-recipe="compressed"] [data-n="1"]');
 if(craftBtn){await craftBtn.click(); await p.waitForTimeout(800);}
 console.log('step after craft',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,3).join(' | ')));
 await p.evaluate(()=>document.getElementById('menuClose').click()); await p.waitForTimeout(600);
 console.log('step after close',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,3).join(' | ')));
 await p.screenshot({path:'_s230_s3.png'});
 await b.close();
})();
