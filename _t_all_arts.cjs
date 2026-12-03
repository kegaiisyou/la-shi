const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.97.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:1900},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
await p.evaluate(()=>{
  localStorage.removeItem('ls_cred');
  const clr={};for(let i=0;i<11;i++)clr[i]=true;
  localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,bag:2600,toilet:0,vesselLevel:1,rawPoop:2600,
    items:{compressed:60},tech:{},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,
    res:{earned:2600,spent:0,itemEarned:{compressed:60},itemSpent:{}},towerCleared:clr,towerBest:0,towerStars:0}));
});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
await p.click('#menuBtn');await p.waitForTimeout(400);
await p.click('[data-panel="tower"]');await p.waitForTimeout(800);
await p.evaluate(()=>{document.querySelectorAll('.panel,.panel-body,#towerBody').forEach(el=>{el.style.maxHeight='none';el.style.height='auto';el.style.overflow='visible';});document.body.style.overflow='visible';});
await p.waitForTimeout(300);
const box=await p.evaluate(()=>{const b=document.getElementById('towerBody').getBoundingClientRect();return {h:b.height,w:b.width};});
console.log('BOX',JSON.stringify(box));
await p.setViewportSize({width:430,height:Math.ceil(box.h)+140});
await p.waitForTimeout(300);
await p.screenshot({path:'all_arts.png'});
console.log('ERRS',errs.slice(0,2).join('|'));
await b.close();})();
