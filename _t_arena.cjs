const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:780,height:1500},deviceScaleFactor:2});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.92.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{ localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,toilet:5,vesselLevel:9,bag:180000,rawPoop:0,items:{compressed:40,shards:9,essence:2},tech:{tower1:true},equipped:{},autoOn:true,lastAutoAt:Date.now()})); localStorage.removeItem('ls_cred'); });
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(2600);
await p.click('#menuBtn'); await p.waitForTimeout(300); await p.click('[data-panel="tower"]'); await p.waitForTimeout(500);
await p.screenshot({path:'arena_list.png'});
// 进第一只怪
const btn=await p.$('[data-tower="0"]');
if(btn){ await btn.click(); await p.waitForTimeout(900); await p.screenshot({path:'arena_battle.png'}); }
console.log('ok');
await b.close();})();
