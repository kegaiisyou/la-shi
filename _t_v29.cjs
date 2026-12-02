const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.29.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
  userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
const p=await ctx.newPage();
p.on('pageerror',e=>console.log('PAGEERROR',String(e).slice(0,160)));
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
await p.evaluate(()=>{
  const k='ls_save_v1'; let o={};
  try{o=JSON.parse(localStorage.getItem(k)||'{}')}catch(e){}
  o.v=o.v||4; o.tech=o.tech||{}; o.tech.burst_4=true; o.tech.burst_3=true;
  localStorage.setItem(k,JSON.stringify(o)); location.reload();
});
await p.waitForTimeout(9000);
const s1=await p.evaluate(()=>document.getElementById('burstBtn').innerText.replace(/\n/g,' '));
console.log('触摸前:',s1);
const box=await p.locator('#burstBtn').boundingBox();
await p.touchscreen.tap(box.x+box.width/2, box.y+box.height/2);
await p.waitForTimeout(600);
const s2=await p.evaluate(()=>document.getElementById('burstBtn').innerText.replace(/\n/g,' ')+' | '+document.getElementById('burstBtn').className);
console.log('触摸后:',s2);
await p.screenshot({path:'v29_tap.png'});

// 启动闸门：注入一个假凭证，看加载页是否停在"正在同步"
const ctx2=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,
  userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
const p2=await ctx2.newPage();
await p2.goto(URL,{waitUntil:'domcontentloaded'});
await p2.waitForTimeout(2500);
await p2.evaluate(()=>{
  const cred={u:'不存在的账号ZZZ',p:'x'};
  localStorage.setItem('ls_cred', btoa(encodeURIComponent(JSON.stringify(cred))));
});
await p2.goto(URL,{waitUntil:'commit'});
const t0=Date.now();
let seen=null;
for(let i=0;i<40;i++){
  const st=await p2.evaluate(()=>{
    const el=document.getElementById('boot');
    if(!el) return {gone:true};
    const tip=el.querySelector('.boot-tip');
    return {gone:el.getAttribute('data-gone')==='1', waiting:el.getAttribute('data-waiting')==='1', tip:tip?tip.textContent:''};
  }).catch(()=>({gone:true}));
  if(!seen && st.waiting) seen={ms:Date.now()-t0, tip:st.tip};
  if(st.gone) { console.log('加载页退场耗时:', (Date.now()-t0)+'ms'); break; }
  await p2.waitForTimeout(150);
}
console.log('同步文案:',JSON.stringify(seen));
await b.close();
})();
