const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage(); const errs=[];
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
p.on('response',r=>{if(r.status()>=400)errs.push('HTTP'+r.status()+' '+r.url())});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.04.156.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(3000);
await p.screenshot({path:'_ol_home.png'});
console.log('VER',await p.evaluate(()=>window.__LS_VER&&window.__LS_VER.v));
console.log(errs.length?errs.join('\n'):'no errs');
await b.close();})();
