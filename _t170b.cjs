const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:3000000,lv:60,rawPoop:900000,
  items:{diamond:40,essence:60,shards:80,ore:40,gold:30,moss:20},equipped:{head:'hat',weapon:'sword',body:'tee'},quests:{},spiritLv:{classic:12},equipLv:{hat:3}}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1500);
await p.evaluate(()=>{document.getElementById('menuOverlay').classList.add('show');});
const rail=async t=>{await p.evaluate(x=>{const b=[...document.querySelectorAll('.menu-rail button')].find(v=>v.textContent.includes(x));if(b)b.click();},t);await p.waitForTimeout(400);};
await rail('探索');
// 卫生纸神殿（第4张）看铁匠
await p.evaluate(()=>{document.querySelectorAll('[data-rv]')[3].click();});await p.waitForTimeout(300);
await p.evaluate(()=>{document.querySelector('[data-rtab="npcs"]').click();});await p.waitForTimeout(250);
await p.screenshot({path:'_s170_forge.png'});
// 回地图 → 进下水道开始探索
await p.evaluate(()=>{document.querySelector('[data-rback]').click();});await p.waitForTimeout(300);
await p.evaluate(()=>{document.querySelectorAll('[data-rv]')[0].click();});await p.waitForTimeout(200);
await p.evaluate(()=>{document.querySelector('[data-start]').click();});await p.waitForTimeout(1200);
await p.screenshot({path:'_s170_exploring.png'});
// 等战斗
let found=false;
for(let i=0;i<14;i++){
  await p.waitForTimeout(1000);
  found = await p.evaluate(()=>!!document.querySelector('#tpPeek'));
  if(found) break;
}
await p.screenshot({path:'_s170_battle.png'});
if(found){
  await p.evaluate(()=>document.querySelector('#tpPeek').click());await p.waitForTimeout(400);
  await p.screenshot({path:'_s170_peek.png'});
  await p.evaluate(()=>{const b=document.querySelector('[data-battle-back]');if(b)b.click();});await p.waitForTimeout(300);
}
await rail('设置');
await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-stab]')].find(x=>x.textContent.includes('统计'));if(b)b.click();});await p.waitForTimeout(300);
await p.screenshot({path:'_s170_stat.png'});
console.log('battleFound',found,'ERRS',JSON.stringify(errs.slice(0,6)));
await b.close();})();
