const {chromium}=require('playwright-core');const path=require('path');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.route('**/game.*.js', r=>r.abort());
await p.goto('file://'+path.resolve('game.html'),{waitUntil:'commit'});
const probe=()=>p.evaluate(()=>{
  const k=Array.from(document.querySelectorAll('#boot .qkid')).map(x=>Number(getComputedStyle(x).opacity).toFixed(2)).join(' ');
  const n=Array.from(document.querySelectorAll('#boot .qnum b')).map(x=>Number(getComputedStyle(x).opacity).toFixed(2)).join(' ');
  return {k,n};
});
for(let i=0;i<6;i++){ await p.waitForTimeout(450); const r=await probe(); console.log((i+1)*450+'ms 小人',r.k,'| 数字',r.n); await p.screenshot({path:'loc'+i+'.png'}); }
await b.close();})();
