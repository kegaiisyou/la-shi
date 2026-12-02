const {chromium}=require('playwright-core');
const U='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.33.html?t='+Date.now();
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
p.on('pageerror',e=>console.log('PAGEERROR:',e.message,'|',(e.stack||'').split('\n')[1]));
p.on('console',m=>{ if(m.type()==='error'&&!m.text().includes('404')) console.log('CONSOLE:',m.text().slice(0,160)); });
await p.goto(U,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
await p.evaluate(()=>{ let o={}; try{o=JSON.parse(localStorage.getItem('ls_save_v1')||'{}')}catch(e){}
  o.tech=o.tech||{}; o.tech.combo_1=true; localStorage.setItem('ls_save_v1',JSON.stringify(o)); }).catch(()=>{});
await p.goto(U,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(8000);
const st=await p.evaluate(()=>{
  const toast=[...document.querySelectorAll('*')].filter(e=>e.children.length===0&&e.textContent.includes('加载出错')).length;
  return {fatal:toast, boot:!!document.getElementById('boot')&&document.getElementById('boot').getAttribute('data-gone')};
});
console.log('页面状态:',JSON.stringify(st));
await b.close();})();
