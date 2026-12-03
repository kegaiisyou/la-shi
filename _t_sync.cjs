const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:780,height:1500}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.94.html',{waitUntil:'domcontentloaded'});
await p.waitForTimeout(2400);
// 注册或登录测试号
const r = await p.evaluate(async()=>{
  const U='lsmtest9', P='pass1234';
  let out={};
  try{ const reg=await window.CloudAuth.register(U,P,U); out.reg=!!reg&&reg.ok!==false; }catch(e){ out.regErr=String(e); }
  try{ const lg=await window.CloudAuth.login(U,P); out.login=!!lg; }catch(e){ out.loginErr=String(e); }
  out.me = window.CloudAuth.me && window.CloudAuth.me();
  return out;
});
console.log('AUTH',JSON.stringify(r));
await p.waitForTimeout(1200);
// 给这份档灌点东西，推上去
await p.evaluate(()=>{
  const raw={v:4,rev:20,bag:800,toilet:5,vesselLevel:3,rawPoop:800,items:{compressed:12},tech:{vessel_1:true},equipped:{},autoOn:true,lastAutoAt:Date.now(),autoOfflineMs:600000};
  localStorage.setItem('ls_save_v1',JSON.stringify(raw));
});
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(3000);
const pushed = await p.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}'); return {bag:s.bag,toilet:s.toilet,rev:s.rev}; });
console.log('LOCAL_AFTER_PUSH',JSON.stringify(pushed));
// 模拟“本机档丢了”：清空本地档但保留登录态
await p.evaluate(()=>{ localStorage.removeItem('ls_save_v1'); });
await p.reload({waitUntil:'domcontentloaded'}); await p.waitForTimeout(3200);
const after = await p.evaluate(()=>{ const s=JSON.parse(localStorage.getItem('ls_save_v1')||'{}'); return {bag:s.bag,toilet:s.toilet,rawPoop:s.rawPoop,rev:s.rev, has:'?'}; });
console.log('RESTORED',JSON.stringify(after));
console.log('ERRS',errs.slice(0,2).join('|'));
await b.close();})();
