const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.118.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);
await p.evaluate(async()=>{ await CloudAuth.login('lsmtest9','pass1234',true); });
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(2000);
await p.evaluate(()=>document.querySelector('#chatPeek').click());
await p.waitForTimeout(1500);
await p.screenshot({path:'ui_v118_chat.png'});
// 世界列表点头像 -> 私聊
const av=await p.$('#chatList .cav[data-uid]');
if(av){ await av.click(); await p.waitForTimeout(1500); }
await p.screenshot({path:'ui_v118_dm.png'});
const dmTitle=await p.evaluate(()=>document.querySelector('#chatTitle').textContent.trim());
// 组队
await p.evaluate(()=>document.querySelector('[data-ctab="team"]').click());
await p.waitForTimeout(1600);
await p.screenshot({path:'ui_v118_team.png'});
console.log('dmTitle',dmTitle,'errs',errs.length?errs:'none');
await b.close();})();
