const {chromium}=require('playwright-core');
const URL='https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/main.2026.12.02.21.html';
(async()=>{
const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
await p.goto(URL,{waitUntil:'commit'});
const seq=[];
for(let i=0;i<14;i++){
  await p.waitForTimeout(300);
  const v=await p.evaluate(()=>{const e=document.getElementById('bootQn');return e?e.textContent:'-';}).catch(()=>'x');
  seq.push(v);
  if(i===0) await p.screenshot({path:'qq1.png'});
  if(v==='2') await p.screenshot({path:'qq2.png'});
  if(v==='1') await p.screenshot({path:'qq3.png'});
}
console.log('序列:',seq.join(','));
await b.close();})();
