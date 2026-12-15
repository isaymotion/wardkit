import sys
from playwright.sync_api import sync_playwright
apps=sys.argv[1:]
def click(pg,sel):
    bb=pg.locator(sel).first.bounding_box(); pg.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2)
with sync_playwright() as p:
    b=p.chromium.launch()
    for app in apps:
        errs=[]
        for sc in ['dark','light']:
            pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,color_scheme=sc)
            pg.on('pageerror',lambda e: errs.append(str(e)))
            pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and 'fonts' not in m.text and 'TUNNEL' not in m.text else None)
            home = '#home' if app=='MHact' else '#/'
            pg.goto(f'http://localhost:8780/{app}/{home}'); pg.wait_for_timeout(1500)
            pg.screenshot(path=f'/tmp/rvs/{app}_{sc}_1home.png')
            if sc=='light': continue
            pg.mouse.wheel(0,700); pg.wait_for_timeout(400); pg.screenshot(path=f'/tmp/rvs/{app}_{sc}_2scroll.png')
            pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300)
            click(pg,'#textSizeBtn'); pg.wait_for_timeout(500); pg.screenshot(path=f'/tmp/rvs/{app}_{sc}_3disp.png'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            click(pg,'#search-btn'); pg.keyboard.type('consent' if app=='MHact' else 'mood'); pg.wait_for_timeout(700); pg.screenshot(path=f'/tmp/rvs/{app}_{sc}_4search.png'); pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            more=pg.locator('.tabbar button, nav [data-tab="menu"], #tabMore, #tab-menu').last
            bb=more.bounding_box(); pg.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']/2); pg.wait_for_timeout(600); pg.screenshot(path=f'/tmp/rvs/{app}_{sc}_5more.png')
            pg.close()
        print(app,'ERR',errs[:4])
    b.close()
