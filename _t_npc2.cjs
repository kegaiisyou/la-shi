const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:400,height:860}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});await p.waitForTimeout(800);
await p.evaluate(()=>localStorage.clear());await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(600);
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}');s.towerCleared={0:1,1:1,2:1,3:1,4:1};s.towerBest=5;s.tn={gift:1,stage:0,claimed:{}};s.rf={};localStorage.setItem('ls_save_v1',JSON.stringify(s));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(700);
await p.evaluate(()=>window.__lsOpenMenu('tower'));await p.waitForTimeout(300);await p.click('.tower-card');await p.waitForTimeout(400);
for(let i=0;i<3;i++){await p.click('[data-tower-claim]');await p.waitForTimeout(350);}
console.log('npc',await p.evaluate(()=>document.querySelector('.tw-npc')?.textContent));
await p.evaluate(()=>window.__lsOpenMenu('craft'));await p.waitForTimeout(400);
console.log('towerkey cards',await p.locator('.craft-card').filter({hasText:'挑战塔门票'}).count(),'errs',errs);
await p.screenshot({path:'_ui_npc_recipe.png'});await b.close()})();
