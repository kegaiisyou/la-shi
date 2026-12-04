const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
for(const id of ['classic','gold','ice']){
 const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
 const p=await c.newPage();
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(id=>{localStorage.clear();localStorage.setItem('ls_skin',id);},id);
 await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(1800);
 await p.screenshot({path:'_bd_'+id+'_idle.png', clip:{x:40,y:330,width:320,height:280}});
 await p.mouse.move(200,430); await p.mouse.down(); await p.waitForTimeout(1200);
 await p.screenshot({path:'_bd_'+id+'_big.png', clip:{x:40,y:300,width:320,height:300}});
 await p.mouse.up(); await c.close();
}
await b.close();})();
