const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.39.html?t='+Date.now();
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:3});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
await p.evaluate(()=>{ let o={}; try{o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}')}catch(e){}
  o.bag=60000; o.rawPoop=60000; o.vesselLevel=0; o.tech=o.tech||{}; o.tech.multi2=true;
  localStorage.setItem('ls_save_v1',JSON.stringify(o)); localStorage.setItem('ls_skin','super'); localStorage.setItem('ls_best','60000');
}).catch(()=>{});
await p.goto(U,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(7000);
const el=await p.locator('#poop').boundingBox().catch(()=>null);
if(el){ await p.evaluate(([x,y])=>{const q=document.elementFromPoint(x,y);
  const ev=t=>new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerType:'touch',pointerId:1,isPrimary:true});
  if(q){q.dispatchEvent(ev('pointerdown'));}}, [el.x+el.width/2, el.y+el.height*0.7]);
  await p.waitForTimeout(1200); }
if(el) await p.screenshot({path:'super_39.png',clip:{x:Math.max(0,el.x-70),y:Math.max(0,el.y-90),width:el.width+140,height:el.height+150}});
else await p.screenshot({path:'super_39.png'});
console.log('shot', JSON.stringify(el));
await b.close();})();
