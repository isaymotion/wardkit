import sys
from playwright.sync_api import sync_playwright
app,port=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.5,color_scheme='light')
    pg.goto(f'http://localhost:{port}/{app}/#/'); pg.wait_for_timeout(1500)
    for i,y in enumerate([0,700,1400]):
        pg.evaluate(f'window.scrollTo(0,{y})'); pg.wait_for_timeout(400); pg.screenshot(path=f'/tmp/shots/scroll{i}.png')
    b.close()
