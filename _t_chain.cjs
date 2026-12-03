const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.116.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:2});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(800);
await p.evaluate(()=>{localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,bag:6000,toilet:3,vesselLevel:3,rawPoop:800,items:{compressed:80},tech:{vessel_1:1},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000,res:{earned:6000,spent:0,itemEarned:{compressed:80},itemSpent:{}},daily:{date:new Date().toISOString().slice(0,10)},towerCleared:{},towerBest:0,towerStars:0}));localStorage.setItem('ls_mute','1');});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1800);
await p.evaluate(()=>{document.querySelector('.side-rail button[data-tab="tower"]').click();});
await p.waitForTimeout(400);
await p.evaluate(()=>{document.querySelector('[data-tower="0"]').click();});
await p.waitForTimeout(300);
await p.evaluate(()=>{document.getElementById('menuClose').click();});
for (let i=0;i<5;i++){
  await p.waitForTimeout(2500);
  const st=await p.evaluate(()=>{
    const m=document.getElementById('battleMini');
    return {show:m.classList.contains('show'), name:document.getElementById('bmName').textContent,
      turn:document.getElementById('bmTurn').textContent, e:document.getElementById('bmE').style.width};
  });
  console.log(i, JSON.stringify(st));
}
console.log('bag/compressed:', await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1'));return [s.bag, (s.items||{}).compressed];}));
console.log('errs', errs.length?errs:'none');
await b.close();})();
