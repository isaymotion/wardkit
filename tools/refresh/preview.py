import re
from playwright.sync_api import sync_playwright
M={'6a968755b526df5cd86e414977f2f965':'/home/claude/msetrainer/icons/icon-192.png','0497f14710373dc1c4b3e1e87fb14778':'/home/claude/tagalog/icons/icon-192.png',
 '21a44815c70fcec396350295b05dbeca':'/home/claude/sheatrainer/icons/icon-192.png','6b8510ece987f08dc6fa0fdd875c0efc':'/home/claude/case-psychinterview/icon-192.png','8b1d1e70b6c61bcdee4f8bd886eab9c9':'/home/claude/mhact/assets/icon-192.png'}
apps=['MSE','UsapTayo','Shea','PsychInterview','MHAct']
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':1060},device_scale_factor=1)
    for a in apps:
        h=open(f'/tmp/preview/{a}Home.html').read()
        for k,v in M.items(): h=h.replace('http://localhost:8768/'+k,'file://'+v)
        open(f'/tmp/preview/{a}_l.html','w').write(h)
        pg.goto(f'file:///tmp/preview/{a}_l.html'); pg.wait_for_timeout(300)
        # overflow check: main scrollHeight vs clientHeight; header elements widths
        r=pg.evaluate("""()=>{const m=document.querySelector('main');const n=document.querySelector('header a span');
          return {main:[m.scrollHeight,m.clientHeight], name:n?[n.scrollWidth,n.clientWidth]:null, hdr:[document.querySelector('header').scrollWidth]}}""")
        print(a,r)
        pg.screenshot(path=f'/tmp/preview/{a}.png')
    b.close()
