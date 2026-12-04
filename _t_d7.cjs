const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:9000,toilet:0,vesselLevel:5,rawPoop:9000,items:{},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},hasTouch:true});
const p=await c.newPage(); p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(({s})=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify(s));},{s:SAVE});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
const el=await p.$('.poop'); console.log('bbox', await el.boundingBox());
await p.mouse.move(200,420); await p.mouse.down();
for(let i=0;i<4;i++){await p.waitForTimeout(350);
 console.log(i, await p.evaluate(()=>{const s=document.querySelector('.poop-svg');const t=s.querySelector('.tier.t3');
  return {op:t.style.opacity, tf:t.getAttribute('transform')};}));}
await p.screenshot({path:'_d7.png'});
await p.mouse.up();
await b.close();})();
