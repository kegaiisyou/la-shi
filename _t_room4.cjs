const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage();
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.117.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(1000);
const r=await p.evaluate(async()=>{
  await CloudAuth.login('lsmtest9','pass1234',true);
  const tag='Q'+Date.now();
  await CloudAuth.chatSend(tag,'world');
  await new Promise(r=>setTimeout(r,3000));
  const all=await CloudAuth.chatList(200,'world');
  const t=await CloudAuth.chatList(200,'team');
  return {tag,total:all.length,found:all.filter(x=>x.body===tag).length,team:t.length,
    nullT:all.filter(x=>!x.created_at).length, last:all.slice(0,2)};
});
console.log(JSON.stringify(r,null,1));
await b.close();})();
