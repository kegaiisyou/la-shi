const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.97.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:420,height:860},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
// 新号、无科技、无战斗进度
await p.evaluate(()=>{
  localStorage.removeItem('ls_cred');
  localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,bag:1200,toilet:0,vesselLevel:1,rawPoop:1200,
    items:{compressed:20},tech:{},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,
    res:{earned:1200,spent:0,itemEarned:{compressed:20},itemSpent:{}},towerCleared:{},towerBest:0,towerStars:0}));
});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
await p.click('#menuBtn');await p.waitForTimeout(400);
await p.click('[data-panel="tower"]');await p.waitForTimeout(700);
const state=await p.evaluate(()=>{
  const body=document.getElementById('towerBody');
  return {note:(body.querySelector('.panel-note')||{}).textContent||'',
    arenas:[...body.querySelectorAll('.arena-card')].map(c=>({name:c.querySelector('.arena-head b').textContent,
      off:c.classList.contains('off'), lock:(c.querySelector('.arena-lock')||{}).textContent||''})),
    lockedCards:body.querySelectorAll('.mon-card.locked').length};
});
console.log(JSON.stringify(state,null,1));
await p.screenshot({path:'tower96.png',fullPage:false});
console.log('ERRS',errs.slice(0,2).join('|'));
await b.close();})();
