const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 p.on('pageerror',e=>console.log('PE',e.message.slice(0,80)));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1400);
 const box=await p.locator('#poop').boundingBox();
 await p.mouse.move(box.x+box.width/2,box.y+box.height/3); await p.mouse.down(); await p.waitForTimeout(2300); await p.mouse.up();
 await p.waitForTimeout(900);
 console.log('after press',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,3).join(' | ')));
 await p.screenshot({path:'_s229_s2.png'});
 await p.evaluate(()=>document.getElementById('flush').click()); await p.waitForTimeout(800);
 console.log('after flush',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,3).join(' | ')));
 await p.screenshot({path:'_s229_s3.png'});
 await b.close();
})();
