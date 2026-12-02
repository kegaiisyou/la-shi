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
await p.waitForSelector('#login',{state:'visible',timeout:15000});
await p.evaluate(()=>document.getElementById('login').click());
await p.waitForSelector('#au',{state:'visible',timeout:8000});
await p.fill('#au','管理猿'); await p.fill('#ap','admin888'); await p.click('#authSubmit');
await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('menuBtn').click()); await p.waitForTimeout(400);
await p.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[k.length-1].click();});
await p.waitForTimeout(700);
await p.evaluate(()=>{const x=[...document.querySelectorAll('#devBody [data-act]')].find(a=>a.dataset.act==='add1000');x.click();});
await p.waitForTimeout(900);
const t=await p.evaluate(()=>({toast:document.getElementById('toast').textContent,shown:document.getElementById('toast').classList.contains('show'),bag:document.getElementById('best').textContent}));
console.log(JSON.stringify(t));
await p.screenshot({path:'quota_warn.png'});
console.log('errs:',JSON.stringify(errs));
await b.close();})();
