import os
BASE=os.environ.get('WK_BASE','http://localhost:8765/wardkit/')
OUT=os.environ.get('WK_OUT','/tmp')
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
        pg=await ctx.new_page()
        await pg.goto(BASE+'#/scales/hamd'); await pg.wait_for_timeout(400)
        await pg.locator('input[name="i3"][value="2"]').evaluate('e=>e.click()')
        await pg.mouse.wheel(0,1400); await pg.wait_for_timeout(300); await pg.mouse.wheel(0,-60); await pg.wait_for_timeout(400)
        await pg.screenshot(path=OUT+f'/sc_mid.png')
        await b.close()
asyncio.run(main())
