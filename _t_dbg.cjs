const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/opt/browser/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await b.newPage({viewport:{width:760,height:900}});
await p.goto('file:///home/user/Doubao/chats/38456482980692738/la-shi/cloud_compare.html');
const r=await p.evaluate(()=>{const c=document.querySelector('.cols');return [...c.children].map(e=>e.tagName+'.'+e.className)});
console.log(r);await b.close();})();
