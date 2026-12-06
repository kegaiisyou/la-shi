const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded',timeout:45000}); await p.waitForTimeout(1200);
 await p.evaluate(()=>document.querySelector('[data-gd-skip]').click()).catch(()=>{}); await p.waitForTimeout(300);
 await p.evaluate(()=>window.__lsToilet('classic',3));
 await p.evaluate(()=>window.__lsToilet('gold',2));
 console.log('mix1',await p.evaluate(()=>JSON.stringify(window.__lsMix())));
 await p.evaluate(()=>window.__lsSkin('mecha')); await p.waitForTimeout(300);
 console.log('after switch',await p.evaluate(()=>JSON.stringify(window.__lsMix())));
 console.log('assim',await p.evaluate(()=>JSON.stringify(window.__lsAssim())));
 await p.screenshot({path:'_s265_mix.png'});
 await p.evaluate(()=>window.__lsFlush()); await p.waitForTimeout(600);
 console.log('flush',await p.evaluate(()=>({bag:window.__lsMix().toilet, score:document.getElementById('score').textContent})));
 console.log('errs',errs);
 await b.close();
})();
