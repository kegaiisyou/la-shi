const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.129.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(700);
await p.evaluate(()=>{localStorage.removeItem('ls_cred');localStorage.setItem('ls_skin','galaxy');localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:20,bag:260000,toilet:3,vesselLevel:6,rawPoop:1200,items:{},tech:{},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,res:{earned:260000,spent:0,itemEarned:{},itemSpent:{}},daily:{date:new Date().toISOString().slice(0,10)},towerCleared:{0:true},towerBest:1,towerStars:3}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2400);
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="skin"]').click());
await p.waitForTimeout(1500);
await p.screenshot({path:'ui_v129_skin.png'});
await p.evaluate(()=>window.scrollTo(0,0));
await p.evaluate(()=>{const s=document.querySelector('.panel-scroll'); if(s) s.scrollTop=400;});
await p.waitForTimeout(700);
await p.screenshot({path:'ui_v129_skin2.png'});
console.log('errs',errs.length?errs:'none');
await b.close();})();
