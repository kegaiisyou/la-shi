const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.136.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(700);
await p.evaluate(()=>{localStorage.removeItem('ls_cred');localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:2400,toilet:3,vesselLevel:5,rawPoop:2600,items:{compressed:8},tech:{vessel_5:1,squeeze_1:1},equipped:{head:'crown'},autoOn:true,lastAutoAt:Date.now(),res:{earned:2400,spent:0},daily:{date:new Date().toISOString().slice(0,10),craft:1,combo:0,claimed:{}},towerCleared:{0:true},towerBest:1,towerStars:3}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(6000);
const txt=await p.evaluate(()=>document.getElementById('chatPeekTxt').textContent);
const has=await p.evaluate(()=>document.querySelectorAll('#chatPeek').length);
console.log('pill text:',JSON.stringify(txt),'count:',has,'errs:',errs.length?errs:'none');
await p.screenshot({path:'ui_v136_main.png'});
await b.close();})();
