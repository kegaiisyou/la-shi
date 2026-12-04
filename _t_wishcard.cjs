const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();
localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:3000000,lv:20,rawPoop:900000,best:30000,
  items:{diamond:40,essence:60,shards:80,ore:40,gold:30,moss:20,brilliant:600},acquired:{classic:true,gold:true,jade:true,ice:true,grape:true,
  lava:true,candy:true,rainbow:true,shades:true,super:true,galaxy:true,neon:true,diamond:true,mecha:true,dragon:true,ghost:true,void:true},
  constel:{gold:3,ice:1},equipped:{head:'hat',weapon:'sword'},quests:{},spiritLv:{classic:12},equipLv:{hat:3},
  explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>document.getElementById('menuOverlay').classList.add('show'));
await p.evaluate(()=>{const b=[...document.querySelectorAll('.menu-rail button')].find(x=>x.textContent.includes('结伴'));if(b)b.click();});
await p.waitForTimeout(500);
for(let i=0;i<3;i++){await p.evaluate(()=>{const b=[...document.querySelectorAll('[data-wish]')].find(x=>x.getAttribute('data-wish')==='10');if(b)b.click();});await p.waitForTimeout(600);}
const rec=await p.evaluate(()=>{const g=document.querySelector('.wish-grid')||document.querySelector('.wish-cards');return g?g.className:'none';});
const box=await p.evaluate(()=>{const e=document.querySelector('.wish-card.spirit');if(!e)return 'no-spirit';const r=e.getBoundingClientRect();return JSON.stringify({y:r.y,html:e.innerHTML.slice(0,220)});});
console.log('GRID',rec,'SPIRIT',box);
// 截结果区
const el=await p.$('.wish-grid')||await p.$('.wish-cards');
if(el) await el.screenshot({path:'_s174_cards.png'});
const st=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');return s.constel;});
console.log('CONSTEL',JSON.stringify(st));console.log('ERRS',JSON.stringify(errs.slice(0,5)));
await b.close();})();
