const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.28.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>console.log('PAGEERROR',String(e).slice(0,200)));
p.on('response',r=>{ if(r.status()>=400) console.log('HTTP',r.status(),r.url()); });
p.on('framenavigated',f=>console.log('NAV',f.url().slice(-60)));
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
await p.evaluate(()=>{
  const k='ls_save_v1'; let o={};
  try{o=JSON.parse(localStorage.getItem(k)||'{}')}catch(e){}
  o.v=o.v||4; o.tech=o.tech||{};
  ['burst_1','burst_2','burst_3','burst_4'].forEach(id=>o.tech[id]=true);
  localStorage.setItem(k,JSON.stringify(o));
});
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(8000);
console.log('URL:',p.url().slice(-50));
const r1=await p.evaluate(()=>{
  const btn=document.getElementById('burstBtn');
  const t0=btn.className+' | '+btn.innerText.replace(/\n/g,' ');
  btn.click();
  return new Promise(res=>setTimeout(()=>{ const b=document.getElementById('burstBtn'); res(t0+'  =>  '+b.className+' | '+b.innerText.replace(/\n/g,' ')+' | bursting='+document.getElementById('game').classList.contains('bursting')); },500));
});
console.log('click():',r1);
await p.waitForTimeout(800);
console.log('URL after:',p.url().slice(-50));
await p.screenshot({path:'v28_check.png'});
await b.close();
})();
