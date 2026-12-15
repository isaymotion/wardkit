import os
BASE=os.environ.get('WK_BASE','http://localhost:8765/wardkit/')
OUT=os.environ.get('WK_OUT','/tmp')
import asyncio
from playwright.async_api import async_playwright
B=BASE
# Passing (v0.4.0): items 14, links >= 12, total "3 / 14 done", clip starts "Discharge checklist", name check rejects,
# saved rows 1 (re-save same label replaces), load restores 3 done, delete leaves 0, ERR []
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        for theme in ['light','dark']:
            ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme=theme)
            await ctx.grant_permissions(['clipboard-read','clipboard-write'])
            pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
            pg.on('dialog',lambda d: asyncio.ensure_future(d.accept()))
            await pg.goto(B+'#/discharge'); await pg.wait_for_timeout(600)
            print(theme,'items',await pg.locator('.dc__item').count(),'| links',await pg.locator('.dc__links a').count(),'| aid note',await pg.locator('.callout').count())
            await pg.screenshot(path=OUT+f'/dc_top_{theme}.png')
            for i in ['status','income','followup']: await pg.locator(f'input[name="dc-{i}"][value="done"]').evaluate('e=>e.click()')
            await pg.locator('input[name="dc-return"][value="na"]').evaluate('e=>e.click()')
            print(' total',await pg.text_content('#dc-total'),'|',await pg.text_content('#dc-open'))
            await pg.locator('#dc-copy').evaluate('e=>e.click()'); await pg.wait_for_timeout(200)
            print(' clip:',(await pg.evaluate('navigator.clipboard.readText()'))[:140])
            await pg.fill('#dc-label','Juan Dela Cruz'); await pg.locator('#dc-save').evaluate('e=>e.click()')
            print(' name check:',await pg.text_content('#dc-save-status'))
            await pg.fill('#dc-label','MW-B12'); await pg.locator('#dc-save').evaluate('e=>e.click()'); await pg.wait_for_timeout(300)
            await pg.fill('#dc-label','MW-B12'); await pg.locator('#dc-save').evaluate('e=>e.click()'); await pg.wait_for_timeout(300)
            print(' saved rows',await pg.locator('[data-dc-del]').count(),'|',await pg.text_content('#dc-save-status'))
            await pg.locator('#dc-clear').evaluate('e=>e.click()')
            await pg.locator('[data-dc-load]').first.evaluate('e=>e.click()'); await pg.wait_for_timeout(300)
            print(' after load',await pg.text_content('#dc-total'))
            await pg.locator('.scorebar').scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
            await pg.screenshot(path=OUT+f'/dc_bottom_{theme}.png')
            await pg.locator('[data-dc-del]').first.evaluate('e=>e.click()'); await pg.wait_for_timeout(300)
            print(' after delete',await pg.locator('[data-dc-del]').count())
            await pg.goto(B+'#/search/PESO'); await pg.wait_for_timeout(400)
            print(' search PESO hits',await pg.locator('a[href="#/discharge"]').count())
            print(' keys',sorted(k for k in await pg.evaluate("Object.keys(localStorage)") if 'discharge' in k))
            await ctx.close()
        print('ERR',errs)
        await b.close()
asyncio.run(main())
