const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.137.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(700);
await p.evaluate(()=>{localStorage.removeItem('ls_cred');localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:2600,toilet:3,vesselLevel:5,rawPoop:9000,items:{compressed:8,moss:12,ore:6,brilliant:1},tech:{vessel_5:1,squeeze_1:1},equipped:{head:'crown'},autoOn:true,lastAutoAt:Date.now(),res:{earned:2600,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:1,combo:0,claimed:{}},towerCleared:{0:true,1:true},towerBest:2,towerStars:3,explore:{pro:{},kills:{},boss:{},gather:{},region:''},wish:{pity:12,total:8}}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
// 探索面板
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="tower"]')?.click());
await p.waitForTimeout(1200); await p.screenshot({path:'ui_v137_map.png'});
// 进区域
await p.evaluate(()=>document.querySelector('[data-region="sewer"]')?.click());
await p.waitForTimeout(3000); await p.screenshot({path:'ui_v137_explore.png'});
// 祈愿
await p.evaluate(()=>document.querySelector('.menu-close')?.click()); await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="wish"]')?.click());
await p.waitForTimeout(900); await p.screenshot({path:'ui_v137_wish.png'});
await p.evaluate(()=>document.querySelector('[data-wish="10"]')?.click());
await p.waitForTimeout(900); await p.screenshot({path:'ui_v137_wish2.png'});
console.log('errs',errs.length?errs:'none');
await b.close();})();
