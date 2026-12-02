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
  o.tech=o.tech||{}; o.tech.tower1=true; o.items=o.items||{}; o.items.compressed=200;
  o.v=4; o.rev=(o.rev||0)+1; o.updatedAt=Date.now(); o.loadedAt=Date.now();
  o.bag=0; o.rawPoop=0; o.best=0; o.towerBest=2; o.towerCleared={0:true,1:true}; o.towerStars=2;
  o.towerFight={floor:2,name:'干粪砖骑士',atk:12,def:2,maxHp:80,hp:58,playerAtk:10,playerDef:0,playerMaxHp:200,playerHp:176,turn:4,boss:false,rr:20,stars:2,reward:{items:[{id:'shards',n:1}]},log:['⚔ 进入 干粪砖骑士 的战斗！','你 → 干粪砖骑士 10点伤害','干粪砖骑士 → 你 12点伤害','你 → 干粪砖骑士 12点伤害']};
  localStorage.removeItem('ls_cred'); localStorage.setItem('ls_save_v1',JSON.stringify(o)); }).catch(()=>{});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(9000);
console.log('刷新后存档战斗:', await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}'); return o.towerFight?('floor='+o.towerFight.floor+' turn='+o.towerFight.turn+' hp='+o.towerFight.hp):'null';}));
await openTower();
await p.waitForTimeout(600);
console.log('进面板:', await p.evaluate(()=>document.getElementById('towerBody').innerText.replace(/\n+/g,' | ').slice(0,120)));
await p.screenshot({path:'tower_resume.png'});
let res='?', t0=Date.now();
while(Date.now()-t0<26000){
  const txt=await p.evaluate(()=>document.getElementById('towerBody').innerText);
  if(txt.includes('返回楼层列表')){ res=txt.includes('✅')?'win':'lose'; break; }
  await p.waitForTimeout(900);
}
console.log('续打结果:', res);
await p.waitForTimeout(2600);
console.log('结束存档:', await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}'); return o.towerFight?'仍有 turn='+o.towerFight.turn:'已清空';}));
console.log('报错:', errs.length?errs.join('|'):'无');
await b.close();})();
