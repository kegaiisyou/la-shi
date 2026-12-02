const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:430,height:900}});
p.on('pageerror',e=>console.log('PAGEERROR:',String(e).slice(0,300)));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.v12.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(5000);
const st=await p.evaluate(()=>({
  cloudbase: typeof window.cloudbase,
  CloudAuth: typeof window.CloudAuth,
  debug: typeof window.LS_AUTO_DEBUG,
  cfg: typeof window.LS_CONFIG,
  canInit: (function(){try{return window.CloudAuth? window.CloudAuth.init():'no-auth';}catch(e){return 'ERR:'+e.message;}})(),
  isCloud: (function(){try{return window.CloudAuth.isCloud();}catch(e){return 'ERR';}})()
}));
console.log(JSON.stringify(st,null,1));
await b.close();})();
