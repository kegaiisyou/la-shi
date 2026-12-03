const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.122.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2});
const p=await ctx.newPage();
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(700);
await p.evaluate(()=>{localStorage.removeItem('ls_cred');localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:12,bag:2400,toilet:3,vesselLevel:5,rawPoop:260,items:{},tech:{vessel_5:1},equipped:{head:'crown',face:'shades',body:'coat',feet:'sneaker'},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,res:{earned:2400,spent:0,itemEarned:{},itemSpent:{}},daily:{date:new Date().toISOString().slice(0,10)},towerCleared:{0:true},towerBest:1,towerStars:3}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2300);
await p.screenshot({path:'ui_v122_main.png'});
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="equip"]')?.click());
await p.waitForTimeout(1200);
await p.screenshot({path:'ui_v122_equip.png'});
await b.close();})();
