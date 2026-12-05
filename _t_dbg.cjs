const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const c=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:2,hasTouch:true});
const p=await c.newPage();await p.goto('http://localhost:8899/_prev.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:16,bag:0,lv:1,rawPoop:50,items:{},acquired:{classic:true},tech:{},equipped:{},quests:{},tutStep:2,tutDone:0,explore:{pro:{},kills:{},boss:{},gather:{},events:{},region:''},unlockV2:true}));});
await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(1600);
await p.evaluate(()=>{document.querySelector('#menuRail button[data-panel="tech"]').click();});
await p.waitForTimeout(500);
console.log(JSON.stringify(await p.evaluate(()=>{
 const el=document.querySelector('#panelScroll');
 const cs=getComputedStyle(el);
 return {padtop:cs.paddingTop, padbottom:cs.paddingBottom, sh:el.scrollHeight, ch:el.clientHeight, top:el.scrollTop, body:document.body.className, ov:cs.overflowY, parentOv:getComputedStyle(el.parentElement).overflowY};
})));
await b.close();})();
