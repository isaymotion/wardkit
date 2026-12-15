import asyncio, sys
from playwright.async_api import async_playwright
import os; B=os.environ.get('MM_URL','http://localhost:8790/')
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(); ctx=await br.new_context(viewport={'width':390,'height':844},device_scale_factor=2,accept_downloads=True)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.on('requestfailed',lambda r: errs.append(r.url));pg.on('response',lambda r: errs.append(r.url) if r.status>=400 else None)
        await pg.goto(B+'#/track/portfolio'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/pftest_empty.png')
        # case with a name -> rejected
        await pg.goto(B+'#/track/portfolio/cases/new'); await pg.wait_for_timeout(300)
        await pg.fill('input[name=code]','Juan Dela Cruz'); await pg.click('#pf-form button[type=submit]')
        print('name err:', await pg.text_content('#pf-err'))
        await pg.fill('input[name=code]','JDC'); await pg.click('#pf-form button[type=submit]')
        print('initials err:', await pg.text_content('#pf-err'))
        for code,post,typ,pt in [('mw-b12','MW','new',True),('FW-03','FW','cont',False),('ER-77','ER','new',False)]:
            await pg.goto(B+'#/track/portfolio/cases/new'); await pg.wait_for_timeout(200)
            await pg.fill('input[name=code]',code); await pg.select_option('select[name=post]',post)
            await pg.evaluate("v=>document.querySelector('input[name=type][value='+v+']').click()",typ)
            if pt: await pg.evaluate("()=>document.querySelector('input[name=pt]').click()")
            await pg.click('#pf-form button[type=submit]'); await pg.wait_for_timeout(200)
        print('cases list:', await pg.eval_on_selector_all('.pf-row strong','e=>e.map(x=>x.textContent)'))
        # supervision: new + continuing this month, new last month
        import datetime; d=datetime.date.today(); last=(d.replace(day=1)-datetime.timedelta(days=1)).isoformat()
        for dt,k in [(d.isoformat(),'new'),(d.isoformat(),'cont'),(last,'new')]:
            await pg.goto(B+'#/track/portfolio/supervision/new'); await pg.wait_for_timeout(200)
            await pg.fill('input[name=date]',dt); await pg.fill('input[name=who]','Dr. Supervisor')
            await pg.evaluate("v=>document.querySelector('input[name=kind][value='+v+']').click()",k)
            await pg.fill('textarea[name=obj]','Differential of first-episode psychosis'); await pg.fill('textarea[name=know]','K'); 
            await pg.click('#pf-form button[type=submit]'); await pg.wait_for_timeout(200)
        await pg.click('.pf-row'); await pg.wait_for_timeout(200)
        print('copy btn:', await pg.is_visible('#pf-copy'))
        await pg.screenshot(path='/tmp/pftest_supform.png', full_page=True)
        # journal with NNT
        await pg.goto(B+'#/track/portfolio/journal/new'); await pg.wait_for_timeout(200)
        await pg.fill('input[name=title]','Clozapine vs other antipsychotics in TRS'); await pg.fill('input[name=cer]','40'); await pg.fill('input[name=eer]','20')
        await pg.wait_for_timeout(100); print('nnt:', await pg.text_content('#pf-nnt-out'))
        await pg.evaluate("()=>document.querySelector('input[name=good][value=good]').click()"); await pg.wait_for_timeout(100)
        print('nnh(good):', await pg.text_content('#pf-nnt-out'))
        await pg.screenshot(path='/tmp/pftest_jc.png', full_page=True)
        await pg.click('#pf-form button[type=submit]'); await pg.wait_for_timeout(200)
        # talk + mentor
        await pg.goto(B+'#/track/portfolio/talks/new-talk'); await pg.wait_for_timeout(200)
        await pg.select_option('select[name=kind]','gr'); await pg.fill('input[name=title]','Catatonia in the ER'); await pg.fill('input[name=score]','82')
        await pg.click('#pf-form button[type=submit]'); await pg.wait_for_timeout(200)
        await pg.goto(B+'#/track/portfolio/talks/new-mentor'); await pg.wait_for_timeout(200)
        await pg.fill('input[name=who]','Dr. Mentor'); await pg.click('#pf-form button[type=submit]'); await pg.wait_for_timeout(200)
        print('talks page rows:', await pg.eval_on_selector_all('.pf-row strong','e=>e.map(x=>x.textContent)'))
        await pg.goto(B+'#/track/portfolio'); await pg.wait_for_timeout(400)
        print('stats:', await pg.eval_on_selector_all('.pf-stat','e=>e.map(x=>x.innerText.replace(/\\n/g," | "))'))
        print('months ok/part/miss:', [await pg.locator('.pf-mon.'+c).count() for c in ['is-ok','is-part','is-miss','is-future']])
        await pg.screenshot(path='/tmp/pftest_sum_light.png', full_page=True)
        await pg.fill('#pf-mycode','Maria Santos'); await pg.click('#pf-csv'); await pg.wait_for_timeout(200)
        print('code err:', await pg.text_content('#pf-code-err'))
        await pg.fill('#pf-mycode','R1-2027-04')
        async with pg.expect_download() as dl: await pg.click('#pf-csv')
        f=await (await dl.value).path(); csv=open(f,encoding='utf-8-sig').read(); print(csv)
        for bad in ['MW-B12','FW-03','Dr. Supervisor','Differential','Clozapine','Catatonia','Dr. Mentor']: assert bad not in csv, bad
        print('CSV has no codes/names/free text')
        await pg.emulate_media(color_scheme='dark'); await pg.evaluate("()=>{localStorage.setItem('mrm:v1:theme',JSON.stringify('dark'))}")
        await pg.reload(); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/pftest_sum_dark.png', full_page=True)
        await pg.goto(B+'#/track/portfolio/cases'); await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/pftest_cases_dark.png')
        await pg.goto(B+'#/track'); await pg.wait_for_timeout(300); print('checklist ok:', await pg.locator('.trk-intro, .trk-sum').count())
        keys=await pg.evaluate("()=>Object.keys(localStorage).filter(k=>k.indexOf('pf.')>0)"); print('keys',sorted(keys))
        print('ERR', errs)
        await br.close()
asyncio.run(main())
