const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:780,height:1500},deviceScaleFactor:1});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.85.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{ localStorage.removeItem('ls_cred');
  localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,toilet:0,vesselLevel:0,bag:2000000,rawPoop:0,best:2000000,items:{},tech:{},equipped:{},autoOn:true,lastAutoAt:Date.now()}));
  localStorage.setItem('ls_combo_best','99'); });
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(2600);
await p.click('#menuBtn');
await p.waitForTimeout(400);
await p.click('[data-panel="skin"]');
await p.waitForTimeout(500);
await p.screenshot({path:'skins84a.png'});
const info=await p.evaluate(()=>{const g=document.getElementById('skinGrid');return {n:g.children.length, first:g.getBoundingClientRect().top};});
console.log(JSON.stringify(info));
await b.close();})();
