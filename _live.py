import asyncio
from playwright.async_api import async_playwright
URL="https://la-shi-d9g35yrnaef3ef5b9-1359624150.tcloudbaseapp.com/?v=bt1"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/local/bin/chromium")
        pg=await b.new_page(viewport={"width":390,"height":844},device_scale_factor=2)
        errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
        await pg.goto(URL, wait_until="domcontentloaded"); await pg.wait_for_timeout(2200)
        await pg.screenshot(path="live0.png")
        print("hook:", await pg.evaluate("typeof window.__openBattle"))
        await pg.evaluate("window.__openBattle && window.__openBattle()")
        await pg.wait_for_timeout(450)
        await pg.screenshot(path="live1.png")
        box=await pg.locator("#bHold").bounding_box()
        await pg.mouse.move(box["x"]+box["width"]/2, box["y"]+box["height"]/2)
        await pg.mouse.down(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path="live2.png")
        await pg.mouse.up(); await pg.wait_for_timeout(1300)
        await pg.screenshot(path="live3.png")
        print("errs:",errs); await b.close()
asyncio.run(main())
