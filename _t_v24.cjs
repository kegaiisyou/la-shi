const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.24.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const ctx=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'});
const p=await ctx.newPage();
p.on('pageerror',e=>console.log('PAGEERROR',String(e).slice(0,120)));
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(5000);
await p.evaluate(()=>{const m=document.getElementById('menuBtn'); if(m) m.click();});
await p.waitForTimeout(600);
const rails=await p.evaluate(()=>[...document.querySelectorAll('#menuRail button')].map(b=>b.textContent.trim()));
console.log('RAIL:',JSON.stringify(rails));

// 科技
await p.evaluate(()=>{const b=[...document.querySelectorAll('#menuRail button')].find(x=>x.textContent.includes('科技'));if(b)b.click();});
await p.waitForTimeout(700);
const tech=await p.evaluate(()=>document.getElementById('techBody').innerText);
const need=['四份挤压技术','连击延时','高压疏通','黄金回炉','Lv.12','Lv.8'];
need.forEach(k=>console.log((tech.includes(k)?'OK  ':'MISS')+' '+k));
console.log('TECH 组标题:', (tech.match(/[^\n]*Lv\.\d+\/\d+/g)||[]).join(' | '));
await p.screenshot({path:'v24_tech.png'});
await p.evaluate(()=>{const s=document.getElementById('panelScroll');s.scrollTop=s.scrollHeight;});
await p.waitForTimeout(300);
await p.screenshot({path:'v24_tech_end.png'});

// 皮肤
await p.evaluate(()=>{const b=[...document.querySelectorAll('#menuRail button')].find(x=>x.textContent.includes('皮肤'));if(b)b.click();});
await p.waitForTimeout(700);
const skin=await p.evaluate(()=>document.getElementById('skinGrid').innerText.replace(/\n+/g,' / '));
console.log('SKIN:',skin.slice(0,400));
await p.screenshot({path:'v24_skin.png'});

// 容器升级价
const up=await p.evaluate(()=>{
  const btns=[...document.querySelectorAll('.up-btn,[id*="upgrade"],button')].filter(b=>b.textContent.includes('💩'));
  const txt=btns.map(b=>b.textContent.replace(/\s+/g,'').trim());
  return {count:txt.length, list:txt.slice(0,6)};
});
console.log('UPGRADE BTN:',JSON.stringify(up));
await b.close();
})();
