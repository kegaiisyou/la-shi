const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.42.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(6000);
await p.evaluate(()=>{ let o={}; try{o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}')}catch(e){}
  o.tech=o.tech||{}; o.tech.tower1=true; o.tech.compress1=true; o.items=o.items||{}; o.items.compressed=20;
  o.bag=60000; o.rawPoop=60000; localStorage.setItem('ls_save_v1',JSON.stringify(o)); }).catch(()=>{});
await p.goto(U,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(8000);
// 打开菜单
await p.evaluate(()=>{const m=document.getElementById('menuBtn'); if(m) m.dispatchEvent(new MouseEvent('click',{bubbles:true}));});
await p.waitForTimeout(600);
const rail=await p.evaluate(()=>[...document.querySelectorAll('#menuRail button')].map(b=>b.textContent.trim()));
console.log('rail:',JSON.stringify(rail));
await p.evaluate(()=>{const btn=[...document.querySelectorAll('#menuRail button')].find(b=>b.getAttribute('data-panel')==='tower'||b.textContent.includes('战斗')); if(btn)btn.click();});
await p.waitForTimeout(800);
console.log('面板文本:',(await p.evaluate(()=>document.getElementById('towerBody').innerText)).replace(/\n+/g,' | ').slice(0,220));
await p.screenshot({path:'tower_list.png'});
// 挑战第 1 层
await p.evaluate(()=>{const btn=document.querySelector('[data-tower="0"]'); if(btn)btn.click();});
await p.waitForTimeout(1200);
for(let i=0;i<4;i++){
  const t=await p.evaluate(()=>document.getElementById('towerBody').innerText.replace(/\n+/g,' | ').slice(0,160));
  console.log('第'+(i+1)+'秒:',t);
  await p.waitForTimeout(1200);
}
await p.screenshot({path:'tower_fight.png'});
console.log('报错:',errs.length?errs.join('|'):'无');
await b.close();})();
