const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:780,height:1500},deviceScaleFactor:1});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.80.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2500);
const pr=await p.locator('#poop').boundingBox();
await p.mouse.move(pr.x+pr.width/2,pr.y+pr.height/2);
await p.mouse.down();
await p.waitForTimeout(900);
await p.mouse.up();
await p.waitForTimeout(300);
const r=await p.evaluate(()=>{
  const out=[];
  document.querySelectorAll('.of-under,.of-ghost,.of-poop').forEach(el=>{
    const b=el.getBoundingClientRect();const cs=getComputedStyle(el);
    out.push({cls:el.className,w:+b.width.toFixed(0),h:+b.height.toFixed(0),pos:cs.position,op:cs.opacity});
  });
  return out;
});
console.log(JSON.stringify(r,null,0));
await b.close();})();
