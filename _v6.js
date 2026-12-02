const { chromium } = require('playwright-core');
const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?x=' + Date.now();
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  await pg.goto(U, { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(3000);
  const out = await pg.evaluate(async () => {
    const o = {};
    o.reg = await CloudAuth.register('带薪拉屎', '123456');
    o.reg2 = await CloudAuth.register('带薪拉屎测试', '123456');
    o.login = await CloudAuth.login('带薪拉屎测试', '123456');
    o.me = localStorage.getItem('ls_me');
    o.self = await CloudAuth.chatSelf();
    o.send = await CloudAuth.chatSend('[t] 中文账号测试');
    o.list = (await CloudAuth.chatList(5)).map(m => m.name + ':' + m.body);
    return o;
  });
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
