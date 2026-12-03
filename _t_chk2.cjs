const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage();
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.124.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('#tabbar button[data-tab="tech"]').click());
await p.waitForTimeout(1200);
const r=await p.evaluate(()=>{
  const t=document.querySelector('.tech-group-title .group-name');
  const card=document.querySelector('.tech-group .chain-card .tech-ico, .tech-group .tech-card .tech-ico');
  return {title:t?t.innerHTML.slice(0,160):'none', ico:card?card.innerHTML.slice(0,160):'none'};
});
console.log(JSON.stringify(r,null,1));
await b.close();})();
