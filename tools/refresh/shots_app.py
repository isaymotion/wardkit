import sys
from playwright.sync_api import sync_playwright
app=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for scheme in ['dark','light']:
        pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.5,color_scheme=scheme)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' and 'fonts' not in m.text and 'TUNNEL' not in m.text else None)
        pg.goto(f'http://localhost:8767/{app}/#/'); pg.wait_for_timeout(1500)
        pg.screenshot(path=f'/tmp/shots/{app}_{scheme}_home.png', full_page=False)
        pg.screenshot(path=f'/tmp/shots/{app}_{scheme}_homefull.png', full_page=True)
        pg.goto(f'http://localhost:8767/{app}/#/chapters'); pg.wait_for_timeout(800); pg.screenshot(path=f'/tmp/shots/{app}_{scheme}_ch.png')
        bb=pg.locator('#textSizeBtn').bounding_box(); pg.mouse.click(bb['x']+5,bb['y']+5); pg.wait_for_timeout(400); pg.screenshot(path=f'/tmp/shots/{app}_{scheme}_disp.png'); pg.keyboard.press('Escape')
        bb=pg.locator('#search-btn').bounding_box(); pg.mouse.click(bb['x']+5,bb['y']+5); pg.keyboard.type(sys.argv[2] if len(sys.argv)>2 else 'lithium'); pg.wait_for_timeout(600); pg.screenshot(path=f'/tmp/shots/{app}_{scheme}_search.png'); pg.click('#search-cancel')
        pg.click('[data-tab="menu"]'); pg.wait_for_timeout(500); pg.screenshot(path=f'/tmp/shots/{app}_{scheme}_more.png')
        print(scheme, 'home height', pg.evaluate('0'))
    print('ERRORS', errs[:6])
    b.close()
