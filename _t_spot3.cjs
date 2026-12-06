const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:400,height:860}});await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1000);
await p.evaluate(()=>window.__lsToilet('classic',5)); await p.evaluate(()=>window.__lsFlush()); await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>({html:document.querySelector('#guideCard')?.innerHTML,spot:document.querySelector('.tut-spot')?.style.display,go:!!document.querySelector('#guideCard [data-gd-go]'),st:localStorage.getItem('ls_save')?.slice(0,100)})));
await p.screenshot({path:'_ui_tut_step3.png'}); await b.close()})();
