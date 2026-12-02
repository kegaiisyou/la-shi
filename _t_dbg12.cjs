const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900}});
p.on('pageerror',e=>console.log('PAGEERROR:',String(e).slice(0,200)));
p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE:',m.text().slice(0,200));});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.v12.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(5000);
const st1=await p.evaluate(()=>({login:!!document.getElementById('login'), overlay:document.getElementById('authOverlay').className}));
console.log('before click',JSON.stringify(st1));
await p.evaluate(()=>document.getElementById('login').click());
await p.waitForTimeout(1500);
const st2=await p.evaluate(()=>({overlay:document.getElementById('authOverlay').className, toast:document.getElementById('toast').textContent, shown:document.getElementById('toast').classList.contains('show')}));
console.log('after click',JSON.stringify(st2));
await b.close();})();
