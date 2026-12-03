const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.120.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(800);
await p.evaluate(()=>{localStorage.removeItem('ls_cred');localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:9,bag:2400,toilet:3,vesselLevel:3,rawPoop:320,items:{shards:12,essence:3,compressed:5,dry:2,gold:1,fertilizer:2},tech:{vessel_1:1,press_1:1},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,res:{earned:2400,spent:0,itemEarned:{},itemSpent:{}},daily:{date:new Date().toISOString().slice(0,10)},towerCleared:{0:true},towerBest:1,towerStars:3}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
// 背包
await p.evaluate(()=>document.querySelector('.side-rail button[data-panel="bag"]')?.click());
await p.waitForTimeout(1200);
await p.screenshot({path:'ui_v120_bag.png'});
await p.evaluate(()=>document.querySelector('.menu-close')?.click()||document.querySelector('.menu-overlay')?.click());
await p.waitForTimeout(600);
// 战斗面板
await p.evaluate(()=>document.querySelector('.side-rail button[data-panel="tower"]')?.click());
await p.waitForTimeout(1400);
await p.screenshot({path:'ui_v120_tower.png'});
console.log('errs',errs.length?errs:'none');
await b.close();})();
