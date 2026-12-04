const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:9000,toilet:3,vesselLevel:5,rawPoop:9000,items:{brilliant:2},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}}));localStorage.setItem('ls_skin','classic');}); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
await p.mouse.move(200,424); await p.mouse.down(); await p.waitForTimeout(40); await p.mouse.up();
for(let k=0;k<6;k++){ await p.screenshot({path:'_k'+k+'.png', clip:{x:70,y:400,width:260,height:300}}); await p.waitForTimeout(55); }
await b.close();})();
