const {chromium}=require('playwright-core');
const U='http://localhost:8899/_prev.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
for(const [w,h,tag] of [[400,860,'a'],[360,640,'b']]){
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(U,{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>{localStorage.clear();});
  await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(2600);
  await p.screenshot({path:`pv_fresh_${tag}.png`});
  await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="bag"]')?.click());
  await p.waitForTimeout(700); await p.screenshot({path:`pv_fresh_${tag}_bag.png`});
  console.log(tag,'errs',errs.length?errs:'none');
  await ctx.close();
}
await b.close();})();
