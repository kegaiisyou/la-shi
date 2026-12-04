const {chromium}=require('playwright-core');
const U='http://localhost:8899/_prev.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();}); await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="tower"]')?.click()); await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelector('[data-region="sewer"]')?.click());
for(let i=0;i<40;i++){
  await p.waitForTimeout(800);
  const on=await p.evaluate(()=>!!document.getElementById('tpRetreat'));
  if(on){ await p.waitForTimeout(900); await p.screenshot({path:'pv_fight.png'}); console.log('shot at',i); break; }
}
await b.close();})();
