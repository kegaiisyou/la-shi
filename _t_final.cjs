const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.105.html';
const SAVE=JSON.stringify({v:4,rev:1,bag:186000,toilet:3,vesselLevel:3,rawPoop:1200,items:{compressed:24,shards:5},tech:{vessel_1:1,vessel_2:1,squeeze_1:1},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,res:{earned:186000,spent:0,itemEarned:{},itemSpent:{}},daily:{date:new Date().toISOString().slice(0,10)},towerCleared:{0:true},towerBest:1,towerStars:1});
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const errs=[];
// 大屏
const p=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:2});
p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(800);
await p.evaluate(s=>{localStorage.setItem('ls_save_v1',s);localStorage.setItem('ls_skin','galaxy');localStorage.setItem('ls_mute','1');},SAVE);
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
await p.screenshot({path:'ui_v104_main.png'});
await p.click('[data-tab="tower"]');await p.waitForTimeout(700);
await p.screenshot({path:'ui_v104_tower.png'});
await p.click('#menuClose').catch(()=>{}); await p.waitForTimeout(400);
// 小屏
const p2=await b.newPage({viewport:{width:375,height:667},deviceScaleFactor:2});
p2.on('pageerror',e=>errs.push(e.message));
await p2.goto(URL,{waitUntil:'domcontentloaded'});await p2.waitForTimeout(800);
await p2.evaluate(s=>{localStorage.setItem('ls_save_v1',s);localStorage.removeItem('ls_cred');localStorage.setItem('ls_mute','1');},SAVE);
await p2.reload({waitUntil:'domcontentloaded'});await p2.waitForTimeout(2000);
await p2.screenshot({path:'ui_v104_small.png'});
console.log('errors:', errs.length? errs : 'none');
await b.close();})();
