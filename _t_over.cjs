const {chromium}=require('playwright-core');
const SAVE={v:4,rev:16,bag:9000,toilet:5,vesselLevel:0,rawPoop:9000,items:{brilliant:2},tech:{},equipped:{},autoOn:false,lastAutoAt:Date.now(),res:{earned:9000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:0,combo:0,claimed:{}},towerCleared:{},towerBest:0,towerStars:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},wish:{pity:0,total:0}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate((s)=>{localStorage.clear();localStorage.removeItem('ls_cred');localStorage.setItem('ls_save_v1',JSON.stringify(s));localStorage.setItem('ls_skin','lava');},SAVE);
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2400);
await p.mouse.move(200,424); await p.mouse.down();
await p.waitForTimeout(1100); await p.screenshot({path:'_over_1.png'});
await p.waitForTimeout(900); await p.screenshot({path:'_over_2.png'});
await p.mouse.up();
console.log('errs',errs.length?errs:'none');
await b.close();})();
