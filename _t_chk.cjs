const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage();
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.03.124.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2000);
const r=await p.evaluate(()=>{
  const g=document.querySelector('.tech-group-title .group-name');
  return {titleHTML:g?g.innerHTML:'', firstIcon:(window.TECH_NODES?null:'na')};
});
console.log(JSON.stringify(r,null,1));
await b.close();})();
