const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.47.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
const openTower=async()=>{
  await p.evaluate(()=>document.getElementById('menuBtn').dispatchEvent(new MouseEvent('click',{bubbles:true})));
  await p.waitForTimeout(350);
  await p.evaluate(()=>{const btn=[...document.querySelectorAll('#menuRail button')].find(b=>b.getAttribute('data-panel')==='tower'); if(btn)btn.click();});
  await p.waitForTimeout(400);
};
await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(6500);
await p.evaluate(()=>{ let o={}; try{o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}')}catch(e){}
  o.v=4; o.rev=(o.rev||0)+1; o.updatedAt=Date.now();
  o.tech=o.tech||{}; o.tech.tower1=true; o.items=o.items||{}; o.items.compressed=200;
  o.bag=0; o.rawPoop=0; o.best=0; o.towerBest=1; o.towerCleared={0:true}; o.towerStars=1; delete o.towerFight;
  localStorage.removeItem('ls_cred'); localStorage.setItem('ls_save_v1',JSON.stringify(o)); }).catch(()=>{});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(9000);
await openTower();
await p.evaluate(()=>{const bt=document.querySelector('[data-tower="1"]'); if(bt)bt.click();});
await p.waitForTimeout(1500);
console.log('开战1.5秒后存档:', await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}'); return o.towerFight?('turn='+o.towerFight.turn+' hp='+o.towerFight.hp):'null';}));
await p.screenshot({path:'tower_resume2.png'});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(9000);
await openTower();
await p.waitForTimeout(400);
console.log('刷新后进面板:', await p.evaluate(()=>document.getElementById('towerBody').innerText.replace(/\n+/g,' | ').slice(0,95)));
console.log('报错:', errs.length?errs.join('|'):'无');
await b.close();})();
