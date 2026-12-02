const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.30.html?t='+Date.now();
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
async function run(withCred,label){
  const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  if(withCred){
    const cred=btoa(encodeURIComponent(JSON.stringify({u:'测试账号不存在',p:'x'})));
    await ctx.addInitScript(c=>{ try{ localStorage.setItem('ls_cred',c); }catch(e){} }, cred);
  }
  const p=await ctx.newPage();
  p.on('pageerror',e=>console.log(label,'ERR',String(e).slice(0,90)));
  const t0=Date.now();
  await p.goto(URL,{waitUntil:'commit'});
  let seenWait=false, waitTip='';
  for(let i=0;i<60;i++){
    const st=await p.evaluate(()=>{
      const el=document.getElementById('boot');
      if(!el) return {phase:'nodom'};
      return {phase: el.getAttribute('data-gone')==='1'?'gone':'boot',
              waiting: el.getAttribute('data-waiting')==='1',
              tip:(el.querySelector('.boot-tip')||{}).textContent||''};
    }).catch(()=>({phase:'err'}));
    if(st.waiting){ seenWait=true; waitTip=st.tip; }
    if(st.phase==='gone'){ console.log(label,'加载页耗时',(Date.now()-t0)+'ms','等待文案:',seenWait?waitTip:'(未出现)'); break; }
    await p.waitForTimeout(150);
  }
  await ctx.close();
}
await run(false,'无账号');
await run(true,'有账号');
await b.close();
})();
