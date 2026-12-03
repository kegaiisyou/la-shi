const {chromium}=require('playwright-core');
const V='2026.12.03.113';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const p=await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto(`https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.${V}.html`,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2000);
for (const id of ['bag','skin','tech','tower','more']) {
  if (await p.evaluate(()=>document.getElementById('menuOverlay').classList.contains('show')))
    await p.evaluate(()=>{const c=document.getElementById('menuClose'); if(c) c.click();});
  await p.waitForTimeout(300);
  const pt=await p.evaluate(i=>{const b=document.querySelector(`.side-rail button[data-tab="${i}"]`);const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},id);
  await p.touchscreen.tap(pt[0],pt[1]);
  await p.waitForTimeout(500);
  console.log(id, 'open:', await p.evaluate(()=>document.getElementById('menuOverlay').classList.contains('show')),
    '|', await p.evaluate(()=>{const t=document.getElementById('menuTitle');return t?t.textContent:''}));
}
console.log('errs', errs.length?errs:'none');
await b.close();})();
