const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 for(const [w,h] of [[400,860],[360,640]]){
  const p=await b.newPage({viewport:{width:w,height:h}});
  p.on('pageerror',e=>console.log('PE',e.message.slice(0,80)));
  await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1400);
  await p.screenshot({path:`_s227_step1_${w}.png`});
  const gr=await p.evaluate(()=>{const c=document.getElementById('guideCard').getBoundingClientRect();const f=document.querySelector('footer').getBoundingClientRect();return {guide:[c.top,c.bottom],footerTop:f.top};});
  console.log(w,'rect',gr);
  const box=await p.locator('#poop').boundingBox();
  await p.mouse.move(box.x+box.width/2,box.y+box.height/3); await p.mouse.down(); await p.waitForTimeout(2300); await p.mouse.up();
  await p.waitForTimeout(900);
  console.log(w,'step',await p.evaluate(()=>document.getElementById('guideCard').innerText.split('\n').slice(0,3).join(' | ')));
  await p.screenshot({path:`_s228_step2_${w}.png`});
  await p.close();
 }
 await b.close();
})();
