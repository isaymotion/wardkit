import sys
from playwright.sync_api import sync_playwright
apps=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch()
    for app in apps:
        errs=[]
        for scheme in ['light','dark']:
            pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,color_scheme=scheme)
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(f'http://localhost:8767/{app}/'); pg.wait_for_timeout(2000)
            pg.screenshot(path=f'/tmp/shots/{app}_{scheme}_before.png')
            pg.screenshot(path=f'/tmp/shots/{app}_{scheme}_beforefull.png', full_page=True)
            pg.close()
        print(app, 'errors', errs[:3])
    b.close()
