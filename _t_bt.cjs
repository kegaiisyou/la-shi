const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.114.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:2});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(900);
await p.evaluate(()=>{localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,bag:6000,toilet:3,vesselLevel:3,rawPoop:800,items:{compressed:40},tech:{vessel_1:1},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,res:{earned:6000,spent:0,itemEarned:{compressed:40},itemSpent:{}},daily:{date:new Date().toISOString().slice(0,10)},towerCleared:{},towerBest:0,towerStars:0}));localStorage.setItem('ls_skin','galaxy');localStorage.setItem('ls_mute','1');});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
// 开战
await p.evaluate(()=>{document.querySelector('.side-rail button[data-tab="tower"]').click();});
await p.waitForTimeout(500);
await p.evaluate(()=>{const btn=document.querySelector('[data-tower="0"]'); if(btn) btn.click();});
await p.waitForTimeout(900);
await p.screenshot({path:'ui_v114_battle.png'});
// 关闭面板，看浮窗
await p.evaluate(()=>{document.getElementById('menuClose').click();});
await p.waitForTimeout(1500);
const mini = await p.evaluate(()=>{const m=document.getElementById('battleMini');const r=m.getBoundingClientRect();return {show:m.classList.contains('show'), name:document.getElementById('bmName').textContent, e:document.getElementById('bmE').style.width, p:document.getElementById('bmP').style.width, rect:[r.left|0,r.top|0,r.width|0,r.height|0]};});
console.log('mini', JSON.stringify(mini));
await p.screenshot({path:'ui_v114_main.png'});
console.log('errs', errs.length?errs:'none');
await b.close();})();
