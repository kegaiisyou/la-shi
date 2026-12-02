const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900},deviceScaleFactor:2});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.v10.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(3000);
await p.evaluate(()=>document.getElementById('menuBtn').click());
await p.waitForTimeout(500);
await p.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[k.length-1].click();});
await p.waitForTimeout(600);
const g=await p.evaluate(()=>{
  const r=(s)=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [+b.x.toFixed(0),+b.y.toFixed(0),+b.width.toFixed(0),+b.height.toFixed(0)];};
  return {inner:[innerWidth,innerHeight],dpr:devicePixelRatio,zoom:getComputedStyle(document.body).zoom,
    shell:r('.menu-shell'),main:r('.menu-main'),rail:r('.menu-rail'),grid:r('.dev-grid'),body:r('body')};
});
console.log(JSON.stringify(g,null,1));
await b.close();})();
