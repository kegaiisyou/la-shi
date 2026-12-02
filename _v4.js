const { chromium } = require('playwright-core');
const U = 'https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/index.html?x=' + Date.now();
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/browser/chrome', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  await pg.goto(U, { wait_until: 'domcontentloaded' });
  await pg.waitForTimeout(3000);
  const r = await pg.evaluate(async () => {
    const out = {};
    out.reg = await CloudAuth.register('豆豆测试' + Date.now() % 1000, '123456');
    return out;
  });
  console.log('reg>', JSON.stringify(r));
  const r2 = await pg.evaluate(async (u) => {
    const out = {};
    out.login = await CloudAuth.login(u, '123456');
    out.me = localStorage.getItem('ls_me');
    out.self = await CloudAuth.chatSelf();
    out.send = await CloudAuth.chatSend('我是登录账号测试');
    out.list = (await CloudAuth.chatList(3)).map(m => m.name + ':' + m.body);
    return out;
  }, r.reg.msg);
  console.log(JSON.stringify(r2, null, 1));
  await b.close();
})();
