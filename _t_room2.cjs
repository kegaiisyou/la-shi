const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage();
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.117.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(1000);
const r=await p.evaluate(async()=>{
  await CloudAuth.login('lsmtest9','pass1234',true);
  const s=await CloudAuth.chatSend('TAG'+Date.now(),'team');
  await new Promise(r=>setTimeout(r,800));
  const w=await CloudAuth.chatList(8,'world');
  const t=await CloudAuth.chatList(8,'team');
  return {send:s,world:w.map(x=>x.body).slice(0,3),teamLen:t.length};
});
console.log(JSON.stringify(r,null,1));
await b.close();})();
