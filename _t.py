import asyncio
from playwright.async_api import async_playwright
HTML="file:///home/user/Doubao/chats/38456482980692738/la-shi/game.html"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/local/bin/chromium")
        pg=await b.new_page(viewport={"width":390,"height":844},device_scale_factor=2)
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(1300)
        await pg.evaluate("window.__openBattle && window.__openBattle()")
        await pg.wait_for_timeout(420)
        await pg.screenshot(path="g1.png")
        box=await pg.locator("#bHold").bounding_box()
        x=box["x"]+box["width"]/2; y=box["y"]+box["height"]/2
        await pg.mouse.move(x,y); await pg.mouse.down()
        await pg.wait_for_timeout(800); await pg.screenshot(path="g2.png")
        await pg.wait_for_timeout(700); await pg.screenshot(path="g3.png")
        await pg.mouse.up(); await pg.wait_for_timeout(1200); await pg.screenshot(path="g4.png")
        print("errs:",errs); await b.close()
asyncio.run(main())
