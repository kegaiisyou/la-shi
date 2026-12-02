const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900}});
p.on('pageerror',e=>console.log('PAGEERROR:',String(e).slice(0,220)));
p.on('requestfailed',r=>console.log('REQFAIL:',r.url().slice(0,90)));
p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().slice(0,90));});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.v12.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(4500);
console.log('toast:',await p.evaluate(()=>document.getElementById('toast').textContent));
const r=await p.evaluate(()=>{
  const l=document.getElementById('login');
  const hasOn=!!l.onclick;
  let err='';
  try { l.onclick && l.onclick(); } catch(e){ err=String(e).slice(0,120); }
  return {hasOn, err, overlay:document.getElementById('authOverlay').className};
});
console.log(JSON.stringify(r));
await p.waitForTimeout(800);
console.log('after direct call overlay:',await p.evaluate(()=>document.getElementById('authOverlay').className));
await b.close();})();
