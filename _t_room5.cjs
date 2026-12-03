const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage();
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.117.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(900);
const r=await p.evaluate(async()=>{
  await CloudAuth.login('lsmtest9','pass1234',true);
  const w=await CloudAuth.chatList(200,'world');
  return w.map(x=>x.id+'|'+(x.body||'').slice(0,14));
});
console.log(r.join('\n'));
await b.close();})();
