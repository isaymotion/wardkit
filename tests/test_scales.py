import os
BASE=os.environ.get('WK_BASE','http://localhost:8765/wardkit/')
OUT=os.environ.get('WK_OUT','/tmp')
import asyncio
from playwright.async_api import async_playwright
B=BASE
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        for theme in ['light','dark']:
            ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme=theme)
            await ctx.grant_permissions(['clipboard-read','clipboard-write'])
            pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.goto(B+'#/scales'); await pg.wait_for_timeout(500)
            await pg.screenshot(path=OUT+f'/sc_list_{theme}.png')
            await pg.goto(B+'#/scales/phq9'); await pg.wait_for_timeout(400)
            for n,v in [(1,2),(2,2),(3,1),(4,2),(5,1),(6,2),(7,1),(8,1),(9,1)]:
                await pg.locator(f'input[name="i{n}"][value="{v}"]').evaluate('e=>e.click()')
            print(theme,'total',await pg.text_content('#sc-total'),'|',await pg.text_content('#sc-band'),'| flags',await pg.locator('.flag').count())
            await pg.locator('#sc-copy').evaluate('e=>e.click()'); await pg.wait_for_timeout(200)
            print(' clip:',(await pg.evaluate('navigator.clipboard.readText()'))[:160])
            await pg.fill('#sc-label','Juan Dela Cruz'); await pg.locator('#sc-save').evaluate('e=>e.click()')
            print(' name check:',await pg.text_content('#sc-save-status'))
            await pg.fill('#sc-label','MW-B12'); await pg.fill('#sc-date','2026-12-01'); await pg.locator('#sc-save').evaluate('e=>e.click()')
            await pg.fill('#sc-date','2026-12-08'); await pg.locator('input[name="i1"][value="0"]').evaluate('e=>e.click()'); await pg.locator('#sc-save').evaluate('e=>e.click()')
            await pg.fill('#sc-date','2026-12-15'); await pg.locator('input[name="i2"][value="0"]').evaluate('e=>e.click()'); await pg.locator('input[name="i4"][value="0"]').evaluate('e=>e.click()'); await pg.locator('#sc-save').evaluate('e=>e.click()')
            await pg.wait_for_timeout(200)
            print(' trend rows',await pg.locator('#sc-trend tbody tr').count())
            await pg.screenshot(path=OUT+f'/sc_form_{theme}.png')
            await pg.locator('#sc-trend').scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
            await pg.screenshot(path=OUT+f'/sc_trend_{theme}.png')
            await pg.goto(B+'#/scales/aims'); await pg.wait_for_timeout(300)
            for n,v in [(1,2),(2,2)]: await pg.locator(f'input[name="i{n}"][value="{v}"]').evaluate('e=>e.click()')
            print(' aims flags',await pg.locator('.flag').count(), await pg.text_content('#sc-band'))
            await pg.goto(B+'#/scales/ymrs'); await pg.wait_for_timeout(300)
            print(' ymrs opts item5',await pg.locator('input[name="i5"]').count())
            await pg.goto(B+'#/scales/saved'); await pg.wait_for_timeout(300)
            print(' saved tables',await pg.locator('.saved').count())
            print(' keys',await pg.evaluate("Object.keys(localStorage)"))
            await ctx.close()
        print('ERR',errs); await b.close()
asyncio.run(main())
