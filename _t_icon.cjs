const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.130.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(700);
await p.evaluate(()=>{localStorage.removeItem('ls_cred');localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:2400,toilet:3,vesselLevel:5,rawPoop:2600,items:{compressed:8,dry:3,gold:2},tech:{vessel_5:1,squeeze_1:1,combo_1:1,compress1:1,compress2:1,compress3:1,compress4:1,dry1:1,ferment1:1,recycle1:1,gold1:1,multi2:1},equipped:{head:'crown'},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,res:{earned:2400,spent:0,itemEarned:{},itemSpent:{}},daily:{date:new Date().toISOString().slice(0,10),craft:1,combo:2,claimed:{}},towerCleared:{0:true},towerBest:1,towerStars:3}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2400);
await p.screenshot({path:'ui_v130_main.png'});
for (const tab of ['bag','tech','craft','rank','set']) {
  await p.evaluate(t=>document.querySelector('#tabbar button[data-tab="'+t+'"]')?.click(), tab);
  await p.waitForTimeout(1200);
  await p.screenshot({path:'ui_v130_'+tab+'.png'});
  await p.evaluate(()=>document.querySelector('.menu-close')?.click());
  await p.waitForTimeout(400);
}
console.log('errs',errs.length?errs:'none');
await b.close();})();
