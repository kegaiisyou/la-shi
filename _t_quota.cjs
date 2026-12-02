const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.13.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:430,height:900}});
await ctx.addInitScript(()=>{
  const orig=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
    if(k==='ls_save_v1') throw new Error('QuotaExceededError');
    return orig.call(this,k,v);
  };
});
const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,90)));
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(4500);
// 触发一次 persist：按住挤压
await p.evaluate(()=>{const s=document.getElementById('stage');const ev=new TouchEvent('touchstart',{bubbles:true});s.dispatchEvent(ev);});
await p.waitForTimeout(1200);
const t=await p.evaluate(()=>({toast:document.getElementById('toast').textContent,shown:document.getElementById('toast').classList.contains('show'),alive:typeof window.LS_AUTO_DEBUG}));
console.log(JSON.stringify(t));
console.log('errs:',JSON.stringify(errs));
await b.close();})();
