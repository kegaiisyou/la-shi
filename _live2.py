import asyncio, time
from playwright.async_api import async_playwright
URL="https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?v="+str(int(time.time()))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/local/bin/chromium")
        pg=await b.new_page(viewport={"width":390,"height":844},device_scale_factor=2)
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto(URL, wait_until="domcontentloaded", timeout=60000)
        await pg.wait_for_timeout(2500)
        await pg.evaluate("window.__openBattle()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="L0.png")
        box=await pg.locator("#bHold").bounding_box()
        x=box["x"]+box["width"]/2; y=box["y"]+box["height"]/2
        await pg.mouse.move(x,y); await pg.mouse.down(); await pg.wait_for_timeout(1650); await pg.mouse.up()
        await pg.wait_for_timeout(1000)
        await pg.screenshot(path="L1.png")
        await pg.click("#bTake"); await pg.wait_for_timeout(700)
        await pg.screenshot(path="L2.png")
        print("errs:",errs); await b.close()
asyncio.run(main())
