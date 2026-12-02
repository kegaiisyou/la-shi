const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.13.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,90)));
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(5000);
const st=await p.evaluate(()=>({debug:typeof window.LS_AUTO_DEBUG, ver:(document.getElementById('verNote')||{}).textContent}));
console.log('健康:',JSON.stringify(st));
// 登录并验证云功能
await p.waitForSelector('#login',{state:'visible',timeout:15000});
await p.evaluate(()=>document.getElementById('login').click());
await p.waitForSelector('#au',{state:'visible',timeout:8000});
await p.fill('#au','管理猿'); await p.fill('#ap','admin888'); await p.click('#authSubmit');
await p.waitForTimeout(2500);
const who=await p.evaluate(()=>document.getElementById('userinfo').textContent.trim());
console.log('登录:',who);
console.log('errs:',JSON.stringify(errs));
await b.close();})();
