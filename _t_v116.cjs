const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.116.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:2});
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(800);
await p.evaluate(()=>{localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,bag:186000,toilet:3,vesselLevel:3,rawPoop:1200,items:{compressed:60},tech:{vessel_1:1},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,res:{earned:186000,spent:0,itemEarned:{compressed:60},itemSpent:{}},daily:{date:new Date().toISOString().slice(0,10)},towerCleared:{0:true},towerBest:1,towerStars:1}));localStorage.setItem('ls_skin','galaxy');localStorage.setItem('ls_mute','1');});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
await p.evaluate(()=>{document.querySelector('.side-rail button[data-tab="tower"]').click();});
await p.waitForTimeout(500);
await p.screenshot({path:'ui_v116_tower.png'});
await p.evaluate(()=>{document.getElementById('menuClose').click();});
await p.waitForTimeout(500);
await p.evaluate(()=>{document.getElementById('chatPeek').click();});
await p.waitForTimeout(1200);
await p.screenshot({path:'ui_v116_chat.png'});
await b.close();})();
