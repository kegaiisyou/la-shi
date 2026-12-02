const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.28.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>console.log('PAGEERROR',String(e).slice(0,200)));
p.on('console',m=>{ if(m.type()==='error') console.log('CONSOLE_ERR', m.text().slice(0,160)); });
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(4500);
await p.evaluate(()=>{
  const k='ls_save_v1';
  let o={}; try{o=JSON.parse(localStorage.getItem(k)||'{}')}catch(e){o={}}
  o.v=o.v||4; o.tech=o.tech||{};
  ['burst_1','burst_2','burst_3','burst_4'].forEach(id=>o.tech[id]=true);
  localStorage.setItem(k,JSON.stringify(o));
});
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(4500);
const d=await p.evaluate(()=>{
  const btn=document.getElementById('burstBtn');
  const r=btn.getBoundingClientRect();
  const at=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2);
  return {rect:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],
    atPoint: at ? (at.id||at.className||at.tagName) : null,
    hasListener: !!btn.onclick, lv: (typeof burstLv==='function') ? 'fn' : 'no',
    classes: btn.className, ver: (window.__LS_VER||{}).v};
});
console.log(JSON.stringify(d,null,1));
// 直接用 dispatch 触发
const res=await p.evaluate(()=>{
  const btn=document.getElementById('burstBtn');
  btn.dispatchEvent(new MouseEvent('click',{bubbles:true}));
  return new Promise(r=>setTimeout(()=>r(document.getElementById('burstBtn').className+' | '+document.getElementById('burstBtn').innerText.replace(/\n/g,' ')),400));
});
console.log('dispatch 结果:',res);
await b.close();
})();
