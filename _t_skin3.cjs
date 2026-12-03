const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:780,height:1500},deviceScaleFactor:2});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.87.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{ localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,toilet:5,vesselLevel:0,bag:400000,rawPoop:0,items:{},tech:{},equipped:{},autoOn:true,lastAutoAt:Date.now()})); localStorage.removeItem('ls_cred'); localStorage.setItem('ls_skin','galaxy'); });
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(2200);
const pr=await p.locator('#poop').boundingBox();
await p.waitForTimeout(500);
await p.locator('#poop').screenshot({path:'p_galaxy2.png'});
const o=await p.evaluate(()=>({op:getComputedStyle(document.getElementById('poop')).opacity, glow:document.getElementById('poop').classList.contains('glow-on')}));
console.log(JSON.stringify(o));
await b.close();})();
