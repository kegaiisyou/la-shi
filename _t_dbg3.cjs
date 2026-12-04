const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:9000,toilet:3,vesselLevel:5,rawPoop:9000,items:{},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(({s})=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify(s));},{s:SAVE});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1500);
await p.screenshot({path:'_n_full.png', clip:{x:40,y:250,width:340,height:340}});
await p.evaluate(()=>{document.querySelectorAll('.live-seg').forEach(e=>e.style.clipPath='none');});
await p.waitForTimeout(120);
await p.screenshot({path:'_n_noclip.png', clip:{x:40,y:250,width:340,height:340}});
await b.close();})();
