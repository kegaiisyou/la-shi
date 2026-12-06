const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:400,height:860}});await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1000);
await p.evaluate(()=>window.__lsToilet('classic',5)); await p.evaluate(()=>window.__lsFlush()); await p.waitForTimeout(1200);
console.log(await p.evaluate(()=>{const s=document.querySelector('.tut-spot'),a=document.querySelector('.tut-arrow'),t=document.querySelector('#guideCard [data-gd-go]');return {spot:s&&[s.style.display,s.style.left,s.style.top,s.style.width,s.style.height],arrow:a&&a.style.display,t:t&&t.getBoundingClientRect(),guide:document.querySelector('#guideCard')?.className};}));
await b.close()})();
