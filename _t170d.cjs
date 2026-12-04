const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:3000000,lv:60,rawPoop:900000,
  items:{diamond:40,essence:60,shards:80,ore:40,gold:30,moss:20},equipped:{head:'hat',weapon:'sword'},quests:{},spiritLv:{classic:12},equipLv:{hat:3}}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1400);
await p.evaluate(()=>{document.getElementById('menuOverlay').classList.add('show');});
await p.evaluate(()=>{const b=[...document.querySelectorAll('.menu-rail button')].find(v=>v.textContent.includes('探索'));b.click();});
await p.waitForTimeout(350);
await p.evaluate(()=>{document.querySelectorAll('[data-rv]')[0].click();});
await p.waitForTimeout(200);
await p.evaluate(()=>{document.querySelector('[data-start]').click();});
let peeked=false;
for(let i=0;i<200;i++){
  const ok=await p.evaluate(()=>{const b=document.querySelector('#tpPeek');if(b){b.click();return true}return false});
  if(ok){peeked=true;break}
  await p.waitForTimeout(250);
}
await p.waitForTimeout(400);
await p.screenshot({path:'_s170_peek.png'});
if(peeked){
  await p.evaluate(()=>{const b=document.querySelector('[data-battle-back]');if(b)b.click();});
  await p.waitForTimeout(300);
  await p.screenshot({path:'_s170_backbattle.png'});
}
console.log('peeked',peeked,'ERRS',JSON.stringify(errs.slice(0,5)));
await b.close();})();
