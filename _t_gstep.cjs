const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE',e.message.slice(0,90)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1400);
 await p.screenshot({path:'_s225_step1.png'});
 const g=await p.evaluate(()=>{const el=document.getElementById('guideCard');const r=el?.getBoundingClientRect();return r&&{top:r.top,bottom:r.bottom,h:r.height};});
 console.log('guide rect',g);
 const box=await p.locator('#poop').boundingBox();
 await p.mouse.move(box.x+box.width/2,box.y+box.height/3); await p.mouse.down(); await p.waitForTimeout(2200); await p.mouse.up();
 await p.waitForTimeout(900);
 console.log('step text',await p.evaluate(()=>document.getElementById('guideCard').innerText.replace(/\n/g,' | ')));
 console.log('toilet',await p.evaluate(()=>toilet),'bag',await p.evaluate(()=>bag));
 await p.screenshot({path:'_s226_afterpress.png'});
 await b.close();
})();
