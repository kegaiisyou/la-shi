const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:780,height:1500},deviceScaleFactor:2});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.88.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2500);
const skins=['galaxy','dragon','candy','mecha','void'];
for (const id of skins){
 await p.evaluate((id)=>{ localStorage.setItem('ls_skin',id); }, id);
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForTimeout(2200);
 await p.evaluate(()=>{ const q=document.getElementById('poop'); q.style.opacity='1'; q.style.transform='none'; });
 await p.waitForTimeout(300);
 await p.locator('#poop').screenshot({path:'sk_'+id+'.png'});
}
await b.close();})();
