const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2});
const p=await ctx.newPage();
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.120.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(700);
await p.evaluate(()=>{localStorage.removeItem('ls_cred');localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:9,bag:2400,toilet:3,vesselLevel:3,rawPoop:260,items:{},tech:{vessel_1:1,press_1:1},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,res:{earned:2400,spent:0,itemEarned:{},itemSpent:{}},daily:{date:new Date().toISOString().slice(0,10)},towerCleared:{0:true},towerBest:1,towerStars:3}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2500);
await p.screenshot({path:'ui_v120_main.png'});
await b.close();})();
