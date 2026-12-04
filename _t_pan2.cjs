const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:12000,toilet:20,vesselLevel:4,wish:{pity:8,total:20}}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1400);
await p.evaluate(()=>{document.getElementById('menuOverlay').classList.add('show');});
const names=['背包','装备','便便','科技','任务','探索','结伴'];
for(const n of names){
 await p.evaluate(t=>{const b=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes(t));if(b)b.click();},n);
 await p.waitForTimeout(400);
 await p.screenshot({path:'_pn_'+n+'.png'});
}
console.log('errs',errs);await b.close();})();
