const {chromium}=require('playwright-core');
const V=process.argv[2];
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
const p=await ctx.newPage();
await p.goto(`https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.${V}.html`,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2200);
const pt=await p.evaluate(()=>{const b=document.querySelector('.side-rail button[data-tab="tech"]');const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];});
await p.touchscreen.tap(pt[0],pt[1]);
await p.waitForTimeout(700);
console.log(V,'overlay:',await p.evaluate(()=>document.getElementById('menuOverlay').classList.contains('show')),
 'title:',await p.evaluate(()=>{const t=document.getElementById('menuTitle');return t?t.textContent:''}));
await b.close();})();
