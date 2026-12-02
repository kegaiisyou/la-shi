const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.32.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
 userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',String(e).slice(0,120)));
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
await p.evaluate(()=>{
  const k='ls_save_v1'; let o={};
  try{o=JSON.parse(localStorage.getItem(k)||'{}')}catch(e){}
  o.v=o.v||4; o.tech=o.tech||{};
  o.tech={combo_1:true}; o.vesselLevel=14; o.bag=0; o.toilet=0;
  localStorage.setItem(k,JSON.stringify(o)); location.reload();
});
await p.waitForTimeout(4000);
// 科技面板组计数
await p.evaluate(()=>{const m=document.getElementById('menuBtn'); if(m)m.click();});
await p.waitForTimeout(500);
await p.evaluate(()=>{const bb=[...document.querySelectorAll('#menuRail button')].find(x=>x.textContent.includes('科技')); if(bb)bb.click();});
await p.waitForTimeout(600);
const tech=await p.evaluate(()=>document.getElementById('techBody').innerText.match(/[^\n]*Lv\.\d+\/\d+/g)||[]);
console.log('组计数:',tech.join(' | '));
await p.evaluate(()=>{const t=[...document.querySelectorAll('#techBody .chain')]; });await p.evaluate(()=>{const sc=document.querySelector('#techBody'); if(sc){sc.scrollTop=380;}});
await p.waitForTimeout(500);
await p.screenshot({path:'v31_tech.png'});
await p.evaluate(()=>document.getElementById('menuClose').click());
await p.waitForTimeout(400);
// 按住 3 秒，看连击是否点亮 boost
const box=await p.locator('#poop').boundingBox().catch(()=>null);
const cy=box?(box.y+box.height*0.6):420, cx=box?(box.x+box.width/2):195;
await p.touchscreen.tap(cx,cy);
await p.evaluate(([x,y])=>{
  const el=document.elementFromPoint(x,y);
  const ev=(t)=>new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerType:'touch',pointerId:1,isPrimary:true});
  el.dispatchEvent(ev('pointerdown'));
},[cx,cy]);
await p.waitForTimeout(4000);
const st=await p.evaluate(()=>({combo:(document.getElementById('comboNum')||{}).textContent,
  cls:(document.getElementById('combo')||{}).className, buff:(document.getElementById('comboBuff')||{}).textContent,banner:(document.getElementById('banner')||{}).textContent}));
console.log('按住 2.5s 后:',JSON.stringify(st));
await p.screenshot({path:'v31_combo.png'});
await b.close();
})();
