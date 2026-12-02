const {chromium}=require('playwright-core');
const H='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/';
const U=H+'main.2026.12.02.45.html?t='+Date.now();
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
  o.tech=o.tech||{}; o.tech.tower1=true; o.items=o.items||{}; o.items.compressed=200;
  o.bag=0; o.rawPoop=0; o.best=0; delete o.towerFight; localStorage.setItem('ls_save_v1',JSON.stringify(o)); }).catch(()=>{});
await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(8000);
await openTower();
await p.evaluate(()=>{const b=document.querySelector('[data-tower="2"]')||document.querySelector('[data-tower="0"]'); if(b)b.click();});
await p.waitForTimeout(3600);
const mid=await p.evaluate(()=>document.getElementById('towerBody').innerText.replace(/\n+/g,' | ').slice(0,90));
console.log('刷新前:', mid);
console.log('存档里的战斗:', await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}'); return o.towerFight?('floor='+o.towerFight.floor+' turn='+o.towerFight.turn+' hp='+o.towerFight.hp+' php='+o.towerFight.playerHp):'null';}));
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(9000);
console.log('刷新后存档战斗:', await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}'); return o.towerFight?('floor='+o.towerFight.floor+' turn='+o.towerFight.turn+' hp='+o.towerFight.hp):'null';}));
await openTower();
await p.waitForTimeout(500);
console.log('进面板后:', await p.evaluate(()=>document.getElementById('towerBody').innerText.replace(/\n+/g,' | ').slice(0,110)));
await p.screenshot({path:'tower_resume.png'});
// 等打完
let res='?', t0=Date.now();
while(Date.now()-t0<26000){
  const txt=await p.evaluate(()=>document.getElementById('towerBody').innerText);
  if(txt.includes('返回楼层列表')){ res=txt.includes('✅')?'win':'lose'; break; }
  await p.waitForTimeout(900);
}
console.log('续打结果:', res);
await p.waitForTimeout(2600);
console.log('结束后存档战斗:', await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}'); return o.towerFight?'仍有 '+o.towerFight.turn:'已清空';}));
console.log('报错:', errs.length?errs.join('|'):'无');
await b.close();})();
