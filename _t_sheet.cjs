const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:900,height:1500},deviceScaleFactor:2});
await p.goto('https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.88.html',{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{ localStorage.setItem('ls_save_v1',JSON.stringify({v:4,rev:1,toilet:0,vesselLevel:0,bag:2000000,rawPoop:0,items:{},tech:{},equipped:{},autoOn:true,lastAutoAt:Date.now()})); localStorage.setItem('ls_combo_best','99'); localStorage.removeItem('ls_cred'); });
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(2500);
await p.click('#menuBtn'); await p.waitForTimeout(300); await p.click('[data-panel="skin"]'); await p.waitForTimeout(500);
const html = await p.evaluate(()=>{
  const items=Array.from(document.querySelectorAll('#skinGrid .skin-item'));
  return items.map((it,idx)=>{
    const svg=it.querySelector('.pv svg');
    const name=it.querySelector('.skin-name').textContent;
    const cond=it.querySelector('.skin-cond').textContent;
    return '<div class="card">'+svg.outerHTML+'<b>'+name+'</b><i>'+cond+'</i></div>';
  }).join('');
});
await p.evaluate((html)=>{
  const d=document.createElement('div'); d.id='sheetX';
  d.style.cssText='position:fixed;inset:0;z-index:99999;background:linear-gradient(#FCF4E4,#F0DCBE);padding:28px;overflow:auto;font-family:sans-serif';
  d.innerHTML='<div style="font:700 26px/1.4 sans-serif;color:#4B2E16;margin:4px 0 18px">皮肤图鉴 · 共 17 套</div>'+
   '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px">'+html+'</div>'+
   '<style>.card{background:#fff;border-radius:18px;padding:14px 10px 12px;text-align:center;box-shadow:0 6px 18px rgba(120,80,40,.14)} .card svg{width:118px;height:118px;display:block;margin:0 auto} .card b{display:block;font-size:15px;color:#4B2E16;margin-top:8px} .card i{display:block;font-size:11px;color:#9A7A58;font-style:normal;margin-top:3px}</style>';
  document.body.appendChild(d);
}, html);
await p.waitForTimeout(500);
await p.screenshot({path:'skin_sheet.png',fullPage:false});
await b.close();})();
