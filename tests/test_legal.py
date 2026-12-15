import os
BASE=os.environ.get('WK_BASE','http://localhost:8765/wardkit/')
OUT=os.environ.get('WK_OUT','/tmp')
import asyncio
from playwright.async_api import async_playwright
B=BASE
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        errs=[]
        for theme in ['light','dark']:
            ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme=theme)
            pg=await ctx.new_page(); pg.on('console',lambda m: m.type=='error' and errs.append(m.text)); pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto(B+'#/'); await pg.wait_for_timeout(600); await pg.screenshot(path=OUT+f'/wk_home_{theme}.png')
            await pg.goto(B+'#/legal'); await pg.wait_for_timeout(900)
            n=await pg.locator('details.pocket').count(); print(theme,'pocket cards inline:',n)
            await pg.locator('details.pocket').first.locator('summary').click(); await pg.wait_for_timeout(200)
            await pg.screenshot(path=OUT+f'/wk_legal_{theme}.png',full_page=True)
            await pg.click('[data-legal-post="ER"]'); await pg.wait_for_timeout(300)
            print(' ER situations:',await pg.locator('.row.sit').count())
            await pg.goto(B+'#/legal/restraint'); await pg.wait_for_timeout(700)
            print(' restraint cards:',await pg.locator('details.pocket').count(), 'open:',await pg.locator('details.pocket[open]').count())
            print(' links:',[await a.get_attribute('href') for a in await pg.locator('.mh-links a').all()])
            await pg.screenshot(path=OUT+f'/wk_restraint_{theme}.png',full_page=True)
            await pg.goto(B+'#/search/capacity'); await pg.wait_for_timeout(500)
            print(' search results:',await pg.locator('.result').count())
            await pg.goto(B+'#/legal/card/s13'); await pg.wait_for_timeout(600)
            print(' card view:',await pg.locator('details.pocket').count())
            await pg.goto(B+'#/meds'); await pg.wait_for_timeout(300)
            ks=await pg.evaluate("Object.keys(localStorage)"); print(' keys:',ks)
            await ctx.close()
        print('ERRORS',errs)
        await b.close()
asyncio.run(main())
