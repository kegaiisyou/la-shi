import asyncio
from playwright.async_api import async_playwright
HTML="file:///home/user/Doubao/chats/38456482980692738/la-shi/game.html"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/local/bin/chromium")
        pg=await b.new_page(viewport={"width":390,"height":844},device_scale_factor=2)
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto(HTML, wait_until="domcontentloaded", timeout=60000); await pg.wait_for_timeout(2000)
        await pg.evaluate("window.__openBattle()"); await pg.wait_for_timeout(400)
        box=await pg.locator("#bHold").bounding_box()
        x=box["x"]+box["width"]/2; y=box["y"]+box["height"]/2
        await pg.mouse.move(x,y); await pg.mouse.down()
        await pg.wait_for_timeout(1700)
        await pg.mouse.up(); await pg.wait_for_timeout(900)
        await pg.screenshot(path="r1.png")
        await pg.click("#bTake"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="r2.png")
        print("errs:",errs); await b.close()
asyncio.run(main())
