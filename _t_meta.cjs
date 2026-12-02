const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.15.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900}});
p.on('console',m=>{const t=m.text(); if(/CloudBase|meta|ls_meta|error/i.test(t))console.log('  [console]',t.slice(0,160));});
await p.goto(URL,{waitUntil:'domcontentloaded'});
await p.waitForTimeout(6000);
const r=await p.evaluate(async()=>{
  const out={hasApi:!!(window.CloudAuth&&CloudAuth.metaGet), isCloud: window.CloudAuth&&CloudAuth.isCloud&&CloudAuth.isCloud()};
  try{ out.meta=await CloudAuth.metaGet('version'); }catch(e){ out.metaErr=String(e).slice(0,120); }
  try{
    const app=window.cloudbase.init({env:window.LS_CONFIG.ENV});
    const db=app.rdb();
    const res=await db.from('ls_meta').select('value').limit(1);
    out.raw=JSON.stringify({data:res.data,error:res.error&&String(res.error).slice(0,200)}).slice(0,300);
  }catch(e){ out.rawErr=String(e).slice(0,200); }
  return out;
});
console.log(JSON.stringify(r,null,1));
await b.close();})();
