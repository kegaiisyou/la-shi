const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:430,height:900},deviceScaleFactor:2});
const p=await ctx.newPage();
const getF=async()=>{for(const fr of p.frames()){if(fr.url().indexOf('tcloudbaseapp')>=0)return fr;}return null;};
await p.goto('https://kegaiisyou.github.io/la-shi/?_='+Date.now(),{waitUntil:'domcontentloaded'});
await p.waitForTimeout(5000);
let f=await getF();
await f.waitForFunction(()=>!!document.getElementById('menuBtn'),{timeout:20000});
const src=await p.evaluate(()=>document.getElementById('gameFrame').getAttribute('src'));
await f.evaluate(()=>document.getElementById('menuBtn').click()); await p.waitForTimeout(600);
await f.evaluate(()=>{const k=[...document.querySelector('#menuRail').children];k[k.length-1].click();});
await p.waitForTimeout(900);
const d=await f.evaluate(()=>({diag:document.getElementById('diagNote').textContent,ver:document.getElementById('verNote').textContent}));
console.log(JSON.stringify({src:src.split('/').pop(),...d},null,1));
await p.screenshot({path:'v8_diag.png'});
await b.close();})();
