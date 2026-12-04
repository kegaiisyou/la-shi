const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text())});
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:0,lv:1,rawPoop:0,
  items:{},acquired:{classic:true},tech:{},equipped:{},quests:{},spiritLv:{},tutStep:0,tutDone:0,
  explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1800);
await p.screenshot({path:'_s179_g1.png'});
// 跳到科技步
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');s.tutStep=2;s.tutDone=0;s.bag=50;s.rawPoop=50;localStorage.setItem('ls_save_v1',JSON.stringify(s));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.screenshot({path:'_s179_g2.png'});
// 点「去科技树」
await p.evaluate(()=>{const b=document.querySelector('[data-gd-go]');if(b)b.click();});
await p.waitForTimeout(500);
await p.screenshot({path:'_s179_g3.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,5)));
await b.close();})();
