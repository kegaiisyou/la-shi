const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.62.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(6500);
await p.evaluate(()=>{ let o={}; try{o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}')}catch(e){}
  o.v=4; o.rev=(o.rev||0)+1; o.toilet=9999; o.vesselLevel=0; o.bag=0; o.rawPoop=0; o.best=0; o.tech=o.tech||{};
  localStorage.removeItem('ls_cred'); localStorage.setItem('ls_save_v1',JSON.stringify(o)); }).catch(()=>{});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(8500);
const box=await p.locator('#poop').boundingBox();
await p.mouse.move(box.x+box.width/2,box.y+box.height*0.8);
await p.mouse.down();
const shots=[[230,'fly1'],[180,'fly2'],[150,'fly3'],[300,'fly4'],[240,'fly5']];
let t=0;
for(const [w,name] of shots){ await p.waitForTimeout(w); t+=w; await p.screenshot({path:name+'.png'}); console.log(name,'@',t,'ms 元素:',await p.evaluate(()=>document.querySelectorAll('.of-poop').length)); }
await p.mouse.up();
console.log('报错:', errs.length?errs.join('|'):'无');
await b.close();})();
