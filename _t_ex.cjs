const {chromium}=require('playwright-core');
const U='http://localhost:8899/_prev.html';
const SAVE={v:4,rev:16,bag:26000,toilet:3,vesselLevel:5,rawPoop:9000,items:{brilliant:2,moss:5,ore:3,shards:12,essence:4,compressed:30,dry:8,fertilizer:5,goldpoop:1},tech:{compress1:1,combo1:1,auto1:1},equipped:{head:'crown',weapon:'sword',shield:'lid',hands:'boxing',feet:'boots'},autoOn:true,lastAutoAt:Date.now(),res:{earned:26000,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:2,combo:5,claimed:{}},towerCleared:{},towerBest:5,towerStars:8,explore:{pro:{sewer:40},kills:{sewer:7},boss:{},gather:{},events:{},region:''},wish:{pity:12,total:34}};
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(500);
await p.evaluate(s=>{localStorage.removeItem('ls_cred');localStorage.setItem('ls_save_v1',JSON.stringify(s));},SAVE);
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="tower"]')?.click());
await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('[data-region="sewer"]')?.click());
await p.waitForTimeout(1500); await p.screenshot({path:'pv_explore.png'});
await p.evaluate(()=>document.querySelector('#panelScroll').scrollTop=9999);
await p.waitForTimeout(500); await p.screenshot({path:'pv_explore2.png'});
let f=false;
for(let i=0;i<24;i++){ await p.waitForTimeout(2500); f=await p.evaluate(()=>!!document.getElementById('tpRetreat')); if(f)break; }
if(f){ await p.waitForTimeout(1200); await p.screenshot({path:'pv_fight.png'}); }
console.log('enc',f,'errs',errs.length?errs:'none');
await b.close();})();
