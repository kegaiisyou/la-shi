const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const p=await ctx.newPage();
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.113.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(1600);
await p.evaluate(()=>{localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,bag:186000,toilet:3,vesselLevel:3,rawPoop:1200,items:{},tech:{},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,res:{earned:186000,spent:0,itemEarned:{},itemSpent:{}},daily:{date:new Date().toISOString().slice(0,10)},towerCleared:{0:true},towerBest:1,towerStars:1}));localStorage.setItem('ls_skin','galaxy');localStorage.setItem('ls_mute','1');});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
const pt=await p.evaluate(()=>{const b=document.querySelector('.side-rail button[data-tab="tech"]');const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];});
await p.touchscreen.tap(pt[0],pt[1]); await p.waitForTimeout(600);
await p.screenshot({path:'ui_v113_tech_phone.png'});
await b.close();})();
