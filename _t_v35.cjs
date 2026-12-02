const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.35.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(7000);
await p.evaluate(()=>{
  let o={}; try{o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}')}catch(e){}
  o.tech=o.tech||{};
  [2,3,4,5,6,7,8,9,10].forEach(n=>o.tech['multi'+n]=true);
  o.vesselLevel=18; o.bag=0; o.toilet=0; o.rawPoop=0;
  localStorage.setItem('ls_save_v1',JSON.stringify(o));
  localStorage.setItem('ls_skin','rainbow');
}).catch(()=>{});
await p.goto(U,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(9000);
// 按住出屎
const box=await p.locator('#poop').boundingBox().catch(()=>null);
const cx=box?box.x+box.width/2:195, cy=box?box.y+box.height*0.6:420;
await p.evaluate(([x,y])=>{const el=document.elementFromPoint(x,y);
  const ev=t=>new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerType:'touch',pointerId:1,isPrimary:true});
  el.dispatchEvent(ev('pointerdown'));},[cx,cy]);
await p.waitForTimeout(1400);
const mid=await p.evaluate(()=>({flush:document.getElementById('flush').textContent,
  pile:(document.querySelectorAll('#poopPile .landed')||[]).length,
  vessel:document.getElementById('bar')?document.getElementById('bar').textContent:null}));
console.log('按住后:',JSON.stringify(mid));
// 松手并冲水
await p.evaluate(()=>{const el=document.getElementById('stage'); const ev=t=>new PointerEvent(t,{bubbles:true,pointerType:'touch',pointerId:1,isPrimary:true}); el.dispatchEvent(ev('pointerup'));
  const f=document.getElementById('flush'); if(f) f.click();});
await p.waitForTimeout(1600);
const after=await p.evaluate(()=>({best:document.getElementById('best').textContent,
  banner:document.getElementById('banner').textContent}));
console.log('冲水后:',JSON.stringify(after));
await p.evaluate(()=>{document.getElementById('menuBtn')&&document.getElementById('menuBtn').click();});
await p.waitForTimeout(500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('#menuRail button, .rail-btn, #menuRail div')].find(x=>x.textContent.includes('皮肤')); if(b)b.click();});
await p.waitForTimeout(600);
await p.screenshot({path:'v35_skin.png'});
await b.close();})();
