const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.28.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
p.on('pageerror',e=>console.log('PAGEERROR',String(e).slice(0,160)));
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
await p.evaluate(()=>{
  const k='ls_save_v1'; let o={};
  try{o=JSON.parse(localStorage.getItem(k)||'{}')}catch(e){}
  o.v=o.v||4; o.tech=o.tech||{};
  ['burst_1','burst_2','burst_3','burst_4'].forEach(id=>o.tech[id]=true);
  localStorage.setItem(k,JSON.stringify(o));
  location.reload();
});
await p.waitForTimeout(9000);
const s1=await p.evaluate(()=>{const b=document.getElementById('burstBtn');return b.className+' | '+b.innerText.replace(/\n/g,' ');});
console.log('before:',s1);
await p.evaluate(()=>{document.getElementById('burstBtn').click();});
await p.waitForTimeout(600);
const s2=await p.evaluate(()=>{const b=document.getElementById('burstBtn');return b.className+' | '+b.innerText.replace(/\n/g,' ')+' | bursting='+document.getElementById('game').classList.contains('bursting');});
console.log('after :',s2);
await p.screenshot({path:'v28_burst.png'});
await b.close();
})();
