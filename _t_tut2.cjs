const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE',e.message.slice(0,80)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1300);
 for(let i=0;i<8;i++){const box=await p.locator('#poop').boundingBox();await p.mouse.move(box.x+box.width/2,box.y+box.height/3);await p.mouse.down();await p.waitForTimeout(1200);await p.mouse.up();await p.waitForTimeout(600);}
 await p.screenshot({path:'_s233_before.png'});
 console.log('guide',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,4).join(' | ')));
 console.log('top',await p.evaluate(()=>document.querySelector('.top, header')?.innerText.replace(/\n/g,' | ')));
 console.log('flushBtn',await p.evaluate(()=>{const f=document.getElementById('flush');return f?{txt:f.innerText,dis:f.disabled}:null}));
 await p.evaluate(()=>document.getElementById('flush').click()); await p.waitForTimeout(900);
 console.log('after',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,4).join(' | ')));
 await p.screenshot({path:'_s233_flush.png'});
 await b.close();
})();
