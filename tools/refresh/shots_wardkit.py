from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for scheme in ['dark','light']:
        pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.5,color_scheme=scheme)
        pg.goto('http://localhost:8765/wardkit/#/'); pg.wait_for_timeout(700)
        pg.evaluate("localStorage.setItem('wardkit:v1:scales.draft.phq9', JSON.stringify({1:2,2:1,3:0}))"); pg.reload(); pg.wait_for_timeout(700)
        pg.screenshot(path=f'/tmp/shots/n_{scheme}_home.png')
        pg.goto('http://localhost:8765/wardkit/#/scales/phq9'); pg.wait_for_timeout(600); pg.screenshot(path=f'/tmp/shots/n_{scheme}_phq.png')
        bb=pg.locator('#textSizeBtn').bounding_box(); pg.mouse.click(bb['x']+5,bb['y']+5); pg.wait_for_timeout(400); pg.screenshot(path=f'/tmp/shots/n_{scheme}_display.png')
        pg.keyboard.press('Escape')
        bb=pg.locator('#search-btn').bounding_box(); pg.mouse.click(bb['x']+5,bb['y']+5); pg.keyboard.type('restrain'); pg.wait_for_timeout(500); pg.screenshot(path=f'/tmp/shots/n_{scheme}_search.png')
        pg.click('#search-cancel'); pg.wait_for_timeout(200)
        pg.click('#tab-menu'); pg.wait_for_timeout(500); pg.screenshot(path=f'/tmp/shots/n_{scheme}_more.png')
    b.close()
