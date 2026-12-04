const {chromium}=require('playwright-core');
const U='http://localhost:8899/_prev.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},hasTouch:true});
const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();}); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="tower"]')?.click()); await p.waitForTimeout(600);
await p.evaluate(()=>document.querySelector('[data-region="sewer"]')?.click()); await p.waitForTimeout(800);
for(let i=0;i<12;i++){
  const s=await p.evaluate(()=>({pct:document.getElementById('exPct')?.textContent, battle:!!document.getElementById('tpRetreat'), log:document.querySelectorAll('.ex-log-row').length, hid:document.hidden}));
  console.log(i, JSON.stringify(s));
  if(s.battle) break;
  await p.waitForTimeout(2000);
}
await b.close();})();
