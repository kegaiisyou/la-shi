const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.118.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
await p.goto(U,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1000);
const r=await p.evaluate(async()=>{
  await CloudAuth.login('lsmtest9','pass1234',true);
  const t1='R'+Date.now();
  const s1=await CloudAuth.chatSend(t1,'team');
  await new Promise(r=>setTimeout(r,1500));
  const t2=await CloudAuth.chatSend('DM'+Date.now(),'dm:a:b');
  await new Promise(r=>setTimeout(r,1500));
  const tw=await CloudAuth.chatList(30,'team');
  const td=await CloudAuth.chatList(30,'dm:a:b');
  const ww=await CloudAuth.chatList(30,'world');
  return {s1,t1,send1:t1.slice(-6),team:tw.map(x=>x.body),dm:td.map(x=>x.body),wTail:ww.map(x=>x.body).slice(-2)};
});
console.log(JSON.stringify(r,null,1));
await b.close();})();
