const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.119.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);
await p.evaluate(async()=>{ await CloudAuth.login('lsmtest9','pass1234',true); });
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);
await p.evaluate(()=>document.querySelector('#chatPeek').click());
await p.waitForTimeout(1400);
await p.screenshot({path:'ui_v119_world.png'});
await p.evaluate(async()=>{
  document.querySelector('[data-ctab="team"]').click();
});
await p.waitForTimeout(1200);
// 组队发一条真实文案
await p.evaluate(()=>{ document.querySelector('#chatInput').value='缺 2 人 · 刷下水道第 3 层，来就行'; });
await p.click('#chatBtn');
await p.waitForTimeout(1800);
await p.screenshot({path:'ui_v119_team.png'});
await p.evaluate(()=>document.querySelector('[data-ctab="dm"]').click());
await p.waitForTimeout(1200);
await p.screenshot({path:'ui_v119_dmlist.png'});
console.log('errs',errs.length?errs:'none');
await b.close();})();
