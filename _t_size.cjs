const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
 const p=await b.newPage({viewport:{width:400,height:860}});
 await p.goto('http://localhost:8899/_prev.html',{waitUntil:'load'}); await p.waitForTimeout(1200);
 const out=await p.evaluate(()=>{
   const raw = localStorage.getItem('ls_save_v1') || localStorage.getItem(Object.keys(localStorage).find(k=>k.includes('save'))||'');
   const o = raw ? JSON.parse(raw) : null;
   const parts = o ? Object.keys(o).map(k=>({k, len: JSON.stringify(o[k]||null).length})) : [];
   parts.sort((a,b)=>b.len-a.len);
   return { total: raw? raw.length : 0, keys: o?Object.keys(o).length:0, top: parts.slice(0,12), explore: o&&o.explore? Object.keys(o.explore).map(k=>({k, len:JSON.stringify(o.explore[k]).length})).sort((a,b)=>b.len-a.len):null };
 });
 console.log(JSON.stringify(out,null,1));
 await b.close();
})();
