const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,80)));
p.on('console',m=>{if(m.type()==='error')errs.push('C:'+m.text().slice(0,80));});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.v5.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6500);
const note=await p.evaluate(()=>{const n=document.getElementById('verNote');return n?n.textContent:'NO_EL';});
const btn=await p.evaluate(()=>{const n=document.getElementById('verBtn');return n?n.textContent:'NO_BTN';});
console.log(JSON.stringify({note,btn,errs},null,1));
await b.close();})();
