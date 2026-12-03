const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:780,height:1500},deviceScaleFactor:2});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.86.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{ localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,toilet:0,vesselLevel:0,bag:120,rawPoop:0,items:{},tech:{},equipped:{},autoOn:true,lastAutoAt:Date.now()})); localStorage.removeItem('ls_cred'); localStorage.setItem('ls_skin','galaxy'); });
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(2600);
await p.locator('#poop').screenshot({path:'p_galaxy.png'});
const f=await p.evaluate(()=>{const s=document.getElementById('poop').querySelector('.poop-svg');return {filter:getComputedStyle(s).filter, cls:s.className.baseVal, tail:s.getAttribute('style').slice(-30)};});
console.log(JSON.stringify(f));
await b.close();})();
