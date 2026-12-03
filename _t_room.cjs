const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.117.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);
const r=await p.evaluate(async()=>{
  const L=await CloudAuth.login('lsmtest9','pass1234',true);
  const t1=await CloudAuth.chatSend('组队测试 缺2人', 'team');
  const t2=await CloudAuth.chatList(5,'team');
  const t3=await CloudAuth.chatList(5,'world');
  return {login:L.ok,w1:t1,w2:t2.length,first:t2[0]&&t2[0].body,world:t3.length};
});
console.log('RES',JSON.stringify(r));
await p.click('#chatPeek');await p.waitForTimeout(1200);
await p.touchscreen.tap(await p.evaluate(()=>0),0).catch(()=>{});
await p.evaluate(()=>document.querySelector('[data-ctab="team"]').click());
await p.waitForTimeout(1600);
await p.screenshot({path:'ui_v117_team.png'});
await p.evaluate(()=>document.querySelector('[data-ctab="dm"]').click());
await p.waitForTimeout(900);
await p.screenshot({path:'ui_v117_dm.png'});
console.log('errs',errs.length?errs:'none');
await b.close();})();
