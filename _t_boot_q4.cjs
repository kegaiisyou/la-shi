const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.21.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.route('**/*game.*.js', async r=>{ await new Promise(x=>setTimeout(x,3000)); await r.continue(); });
await p.goto(URL,{waitUntil:'commit'});
const probe=()=>p.evaluate(()=>{
  const k=Array.from(document.querySelectorAll('#boot .qkid')).map(x=>Number(getComputedStyle(x).opacity).toFixed(2));
  const n=Array.from(document.querySelectorAll('#boot .qnum b')).map(x=>Number(getComputedStyle(x).opacity).toFixed(2));
  const tip=document.querySelector('#boot .boot-tip');
  return {k:k.join(' '), n:n.join(' '), tip:tip?tip.textContent:'-', gone:!!(document.getElementById('boot')&&document.getElementById('boot').getAttribute('data-gone'))};
});
const rec=[];
for(const t of [300,400,400,400,600,900]){
  await p.waitForTimeout(t); const r=await probe(); rec.push(r);
  await p.screenshot({path:'n'+rec.length+'.png'});
}
rec.forEach((r,i)=>console.log(i+1, '小人',r.k,'| 数字',r.n,'|',r.tip,'| gone',r.gone));
await b.close();})();
