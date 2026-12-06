const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:360,height:640}});await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(900);await p.screenshot({path:'_ui360_tut1.png'});await b.close()})();
