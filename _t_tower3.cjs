const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.49.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(6500);
await p.evaluate(()=>{ let o={}; try{o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}')}catch(e){}
  o.tech=o.tech||{}; o.tech.tower1=true; o.items=o.items||{}; o.items.compressed=200;
  o.bag=0; o.rawPoop=0; o.best=0;   localStorage.setItem('ls_save_v1',JSON.stringify(o)); }).catch(()=>{});
await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(8000);
await p.evaluate(()=>document.getElementById('menuBtn').dispatchEvent(new MouseEvent('click',{bubbles:true})));
await p.waitForTimeout(400);
await p.evaluate(()=>{const btn=[...document.querySelectorAll('#menuRail button')].find(b=>b.getAttribute('data-panel')==='tower'); if(btn)btn.click();});
await p.waitForTimeout(500);
await p.screenshot({path:'tower_list2.png'});
console.log('列表:', (await p.evaluate(()=>document.getElementById('towerBody').innerText)).replace(/\n+/g,' | ').slice(0,240));

for (let f=0; f<4; f++){
  const ok=await p.evaluate(i=>{const btn=document.querySelector('[data-tower="'+i+'"]'); if(!btn)return false; btn.click(); return true;}, f).catch(()=>false);
  if(!ok){ console.log('第'+(f+1)+'层无按钮'); break; }
  await p.waitForTimeout(1600);
  const mid=await p.evaluate(()=>document.getElementById('towerBody').innerText.replace(/\n+/g,' | '));
  console.log('第'+(f+1)+'层战斗中:', mid.slice(0,150));
  // 等结算
  let t0=Date.now(), res='?';
  while(Date.now()-t0<26000){
    const txt=await p.evaluate(()=>document.getElementById('towerBody').innerText);
    if(txt.includes('返回楼层列表')){ res = txt.includes('胜利！获得')?'win':'lose'; break; }
    await p.waitForTimeout(900);
dummy:  ;
  }
  console.log('  →结算:', res);
  if(res==='lose'){ await p.screenshot({path:'tower_lose2.png'});
    const click=await p.evaluate(()=>{const b=document.getElementById('tpBack'); if(!b)return false; b.click(); return true;});
    await p.waitForTimeout(700);
    console.log('  →点返回按钮:', click, '| 回到列表:', (await p.evaluate(()=>document.getElementById('towerBody').innerText)).includes('楼层列表'));
    break; }
  // 胜利后也点返回，避免等自动
  await p.waitForTimeout(200);
  await p.evaluate(()=>{const b=document.getElementById('tpBack'); if(b)b.click();});
  await p.waitForTimeout(600);
}
console.log('报错:', errs.length?errs.join('|'):'无');
await b.close();})();
