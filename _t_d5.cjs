const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:9000,toilet:4,vesselLevel:5,rawPoop:9000,items:{},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},hasTouch:true});
const p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(({s})=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify(s));localStorage.setItem('ls_skin','lava');},{s:SAVE});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
console.log(await p.evaluate(()=>{
 const pp=document.querySelector('.poop'); const svg=pp&&pp.querySelector('.poop-svg');
 const live=document.getElementById('skinLive');
 return {poopCls:pp&&pp.className, svg:svg?{cls:svg.getAttribute('class'),op:getComputedStyle(svg).opacity,rect:svg.getBoundingClientRect().toJSON(),kids:svg.children.length}:null,
  live:live?getComputedStyle(live).display:null, sds:svg?svg.querySelectorAll('.sd').length:0,
  shown:svg?[...svg.querySelectorAll('.sd')].filter(e=>e.style.display==='inline').map(e=>e.dataset.skin):null};
}));
await p.screenshot({path:'_d5.png', clip:{x:20,y:250,width:360,height:340}});
await b.close();})();
