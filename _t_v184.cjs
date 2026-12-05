const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:22,bag:200000,lv:30,rawPoop:90000,items:{compressed:40},acquired:{classic:true},tech:{},equipped:{},quests:{},tutDone:1,tutStep:5,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>document.querySelector('#menuRail button[data-panel="tower"]').click());
await p.waitForTimeout(500);
await p.screenshot({path:'_s184_list.png'});
await p.evaluate(()=>document.querySelector('[data-tower]').click());
await p.waitForTimeout(500);
console.log('rows',await p.evaluate(()=>document.querySelectorAll('[data-tf]').length),
  'lock',await p.evaluate(()=>document.querySelectorAll('.tw-row.lock').length));
await p.screenshot({path:'_s184_tower.png'});
// 打第一层
await p.evaluate(()=>document.querySelector('[data-tf="0"]').click());
await p.waitForTimeout(9000);
console.log('after',await p.evaluate(()=>({log:document.body.innerText.match(/攻克第 \d+ 层|登顶|胜利|失败/g), rows:document.querySelectorAll('[data-tf]').length})));
await p.screenshot({path:'_s184_fight.png'});
console.log('ERRS',JSON.stringify(errs.slice(0,4)));
await b.close();})();
