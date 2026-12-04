const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:3000000,lv:60,rawPoop:900000,
  items:{diamond:40,essence:60,shards:80,ore:40,gold:30,moss:20},equipped:{head:'hat',weapon:'sword'},quests:{},spiritLv:{classic:12},equipLv:{hat:3}}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{document.getElementById('menuOverlay').classList.add('show');});
await p.evaluate(()=>{const b=[...document.querySelectorAll('.menu-rail button')].find(v=>v.textContent.includes('探索'));b.click();});
await p.waitForTimeout(400);
await p.evaluate(()=>{document.querySelectorAll('[data-rv]')[0].click();});
await p.waitForTimeout(200);
await p.evaluate(()=>{document.querySelector('[data-start]').click();});
let battle=false;
for(let i=0;i<45;i++){
  await p.waitForTimeout(1000);
  battle = await p.evaluate(()=>!!document.querySelector('#tpPeek')||!!document.querySelector('.mb-stage'));
  if(battle) break;
}
await p.screenshot({path:'_s170_battle.png'});
if(battle){
  const peek=await p.evaluate(()=>{const b=document.querySelector('#tpPeek');if(b){b.click();return true}return false});
  await p.waitForTimeout(500);
  await p.screenshot({path:'_s170_peek.png'});
  console.log('peekBtn',peek);
}
console.log('battle',battle,'ERRS',JSON.stringify(errs.slice(0,6)));
await b.close();})();
