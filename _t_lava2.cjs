const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:9000,toilet:3,vesselLevel:5,rawPoop:9000,items:{brilliant:2,moss:5,ore:3,shards:12,essence:4,compressed:30,dry:8,fertilizer:5,goldpoop:1},tech:{compress1:1,combo1:1,auto1:1},equipped:{head:'crown',weapon:'sword',shield:'lid',hands:'boxing',feet:'boots'},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:2,combo:5,claimed:{}},towerCleared:{},towerBest:5,towerStars:8,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:12,total:34}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate((s)=>{localStorage.clear();localStorage.removeItem('ls_cred');localStorage.setItem('ls_save_v1',JSON.stringify(s));localStorage.setItem('ls_skin','lava');},SAVE);
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2600);
await p.screenshot({path:'_lava_idle.png'});
await p.mouse.move(200,424); await p.mouse.down(); await p.waitForTimeout(1000);
await p.screenshot({path:'_lava_press.png'});
await p.waitForTimeout(1200);
await p.screenshot({path:'_lava_press2.png'});
await p.mouse.up();
console.log('errs',errs.length?errs:'none');
await b.close();})();
