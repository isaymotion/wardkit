import json, os, sys
OUT = '/home/claude/wk-design/project'
os.makedirs(OUT, exist_ok=True)

APPS = {
 'Kaplan': dict(title='Kaplan Study', name='Kaplan', icon='/_blob/cdef18fd19e1ac6aabedfebc3cd296ff',
   night='#0E0F20', paper='#0C0D18', surface='#141524', tint='#191B2E', rule='#22243F', ink='#E8E9F3', ink2='#BDBED1', ink3='#9294AA',
   accent='#943EEA', accentInk='#FFFFFF', accentSoft='#2A1C47', accentText='#C9A6FF',
   eyebrow='Kaplan &amp; Sadock’s Synopsis · 12th edition', h1='Synopsis of Psychiatry, one chapter at a time',
   search='Search every chapter',
   cont=('Chapter 35', 'History of psychiatry', 'Not started · 6 tools'),
   extra=None,
   tools=[('#FF6B72','Study guide','Whole chapter'),('#FF9550','High yield','Must-know facts'),('#F2C14E','Diagnosis cards','Criteria, specifiers'),
          ('#4CCB8A','Clinical case cards','Single best answer'),('#6EA8FF','Pharmacology cards','Dosing, monitoring'),('#A68BFF','Foundations cards','Epidemiology, etiology')],
   lib=[('Practice exam','Timed, chapters you choose'),('Drugs','Pharmacology reference')],
   tabs=['Home','Chapters','Review','Drugs','More']),
 'Stahl': dict(title='Stahl', name='Stahl', icon='/_blob/f0832603a24a4826f10aa8d7d98ed29d',
   night='#0E2018', paper='#0C1813', surface='#14241D', tint='#192E25', rule='#223F33', ink='#E8F3EE', ink2='#BDD1C9', ink3='#92AAA0',
   accent='#72C496', accentInk='#0B1A13', accentSoft='#1B3A2B', accentText='#8FE0B2',
   eyebrow='Essential Psychopharmacology · 5th edition', h1='Stahl, one chapter at a time',
   search='Search chapters, drugs, receptors',
   cont=('Chapter 1', 'Chemical neurotransmission', 'Not started · 7 tools'),
   extra=('Daily warm-up', 'Six quick items, about five minutes', True),
   tools=[('#E98AAB','Study guide','Whole chapter'),('#E3B95A','High yield','Printable summary'),('#AC97E8','Mechanism cards','Receptors, actions'),
          ('#7FB1DE','Drug cards','Profiles, side effects'),('#72C496','Clinical cards','Choosing and switching'),('#EB9672','Board questions','Single best answer')],
   lib=[('Drug database','183 agents'),('Neurotransmitters','16 messengers, 105 targets'),('Mechanism reasoning','Drug → action → effect')],
   tabs=['Home','Chapters','Review','Library','More']),
 'DSM': dict(title='DSM-5-TR', name='DSM-5-TR', icon='/_blob/cfd511362634075e5f9d509e0ed6f4c4',
   night='#200E11', paper='#180C0E', surface='#241416', tint='#2E191D', rule='#3F2227', ink='#F3E8EA', ink2='#D1BDC0', ink3='#AA9296',
   accent='#EA863E', accentInk='#2B1708', accentSoft='#3D2216', accentText='#F5A974',
   eyebrow='DSM-5-TR · Sections II and III', h1='The DSM, one chapter at a time',
   search='Search disorders, criteria, codes',
   cont=('Chapter 1', 'Neurodevelopmental disorders', 'Not started · 8 tools'),
   extra=('Today’s 10 minutes', 'Due cards, board questions and a time drill', False),
   tools=[('#E88A9E','Study guide','Whole chapter'),('#E8B65A','High yield','Printable summary'),('#F08F4E','Criteria cards','Counts, time rules'),
          ('#B8A1E3','Differential cards','Look-alike diagnoses'),('#F27C6C','Board questions','Single best answer'),('#7CC3B6','Practice drills','Codes, specifiers')],
   lib=[('Disorder library','304 diagnoses'),('Diagnostic helpers','41 decision trees'),('Time-rule drill','60 seconds of “how long?”')],
   tabs=['Home','Chapters','Review','Library','More']),
}

ICON = {
 'Home': '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" fill="currentColor"/>',
 'Chapters': '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
 'Review': '<rect x="4" y="8" width="16" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 5h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 'Drugs': '<rect x="3" y="8" width="18" height="8" rx="4" fill="none" stroke="currentColor" stroke-width="2" transform="rotate(-35 12 12)"/><path d="M9.2 7.6l5.6 8.8" stroke="currentColor" stroke-width="2"/>',
 'Library': '<path d="M5 4v16M10 4v16M15 5l4 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 'More': '<circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/>',
}
SEARCH_SVG = '<svg width="{s}" height="{s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
CHEV = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="{d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def board(k, a, H):
    hist = ''.join(f'<button aria-label="{lbl}"{dis} style="width: 40px; height: 40px; border: 0; border-radius: 50%; background: rgba(255,255,255,0.08); color: {a["ink"]}; display: grid; place-items: center; flex-shrink: 0{op}">{CHEV.format(d=d)}</button>'
                   for lbl, d, dis, op in [('Back', 'M15 5l-7 7 7 7', '', ''), ('Forward', 'M9 5l7 7-7 7', ' disabled', '; opacity: 0.35')])
    top = f'''  <header style="height: 56px; background: {a["night"]}; display: flex; align-items: center; gap: 4px; padding: 0 6px 0 8px; border-bottom: 1px solid {a["rule"]}">
    {hist}
    <a href="#" style="display: flex; align-items: center; gap: 9px; flex: 1; min-width: 0; margin-left: 6px; color: {a["ink"]}">
      <img src="{a["icon"]}" alt="" style="width: 30px; height: 30px; border-radius: 8px; display: block">
      <span style="font-family: Fraunces, Georgia, serif; font-weight: 700; font-size: 19px; white-space: nowrap">{a["name"]}</span>
    </a>
    <button aria-label="Search" style="width: 44px; height: 44px; border: 0; border-radius: 12px; background: transparent; color: {a["ink"]}; display: grid; place-items: center">{SEARCH_SVG.format(s=22)}</button>
    <button aria-label="Display: text size, theme and colour" style="width: 44px; height: 44px; border: 0; border-radius: 12px; background: transparent; color: {a["ink"]}; font: 800 17px/1 Figtree, sans-serif; letter-spacing: -0.02em">A<span style="font-size: 12px">A</span></button>
  </header>'''
    ch, title, sub = a['cont']
    card = f'background: {a["surface"]}; border: 1px solid {a["rule"]}; border-radius: 16px'
    cont = f'''    <div style="{card}; padding: 16px; display: flex; flex-direction: column; gap: 12px">
      <div style="display: flex; flex-direction: column; gap: 2px">
        <span style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: {a["accentText"]}">Continue · {ch}</span>
        <span style="font-size: 19px; font-weight: 700; line-height: 1.25">{title}</span>
        <span style="font-size: 14px; color: {a["ink3"]}">{sub}</span>
      </div>
      <div style="height: 6px; border-radius: 3px; background: {a["tint"]}"><div style="width: 4%; height: 6px; border-radius: 3px; background: {a["accent"]}"></div></div>
      <a href="#" style="height: 46px; border-radius: 23px; background: {a["accent"]}; color: {a["accentInk"]}; font-size: 16px; font-weight: 700; display: grid; place-items: center">Start {ch.lower().replace("chapter", "chapter")}</a>
    </div>'''
    review = f'''    <div style="display: flex; gap: 10px">
      <a href="#" style="flex: 1; {card}; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; color: {a["ink"]}">
        <span style="font-size: 13px; font-weight: 700; color: {a["ink3"]}">Today’s review</span>
        <span style="font-size: 15px; font-weight: 600"><b style="font-size: 22px">0</b> due · <b style="font-size: 22px">20</b> new</span>
      </a>'''
    if a['extra']:
        t, d, week = a['extra']
        dots = ''
        if week:
            dots = '<span style="display: flex; gap: 4px; margin-top: 4px">' + ''.join(
                f'<span style="width: 18px; height: 18px; border-radius: 50%; font-size: 10px; font-weight: 700; display: grid; place-items: center; border: 1px solid {a["accent"] if i == 1 else a["rule"]}; color: {a["ink2"]}">{c}</span>' for i, c in enumerate('MTWTFSS')) + '</span>'
        review += f'''
      <a href="#" style="flex: 1; {card}; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; color: {a["ink"]}">
        <span style="font-size: 13px; font-weight: 700; color: {a["ink3"]}">{t}</span>
        <span style="font-size: 13px; line-height: 1.3; color: {a["ink2"]}">{d}</span>{dots}
      </a>'''
    review += '\n    </div>'
    tiles = ''.join(f'''
      <a href="#" style="{card}; padding: 12px; display: flex; flex-direction: column; gap: 4px; color: {a["ink"]}">
        <span style="display: flex; align-items: center; gap: 8px"><span style="width: 10px; height: 10px; border-radius: 50%; background: {c}; flex-shrink: 0"></span><span style="font-size: 15px; font-weight: 700; line-height: 1.2">{n}</span></span>
        <span style="font-size: 13px; color: {a["ink3"]}; padding-left: 18px">{d}</span>
      </a>''' for c, n, d in a['tools'])
    lib = ''.join(f'''
      <a href="#" style="flex: 0 0 auto; width: 150px; {card}; padding: 12px; display: flex; flex-direction: column; gap: 2px; color: {a["ink"]}">
        <span style="font-size: 15px; font-weight: 700">{n}</span><span style="font-size: 13px; color: {a["ink3"]}">{d}</span>
      </a>''' for n, d in a['lib'])
    tabs = ''
    for i, tname in enumerate(a['tabs']):
        on = i == 0
        badge = f'<span style="position: absolute; top: -4px; right: 6px; min-width: 20px; height: 18px; border-radius: 9px; background: {a["accent"]}; color: {a["accentInk"]}; font-size: 11px; font-weight: 800; display: grid; place-items: center; padding: 0 4px; box-sizing: border-box">20</span>' if tname == 'Review' else ''
        pill = f'background: {a["accentSoft"]}; color: {a["accentText"]}; border-radius: 15px;' if on else ''
        tabs += f'''
    <a href="#"{' aria-current="page"' if on else ''} style="display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 12px; font-weight: {700 if on else 600}; color: {a["ink"] if on else a["ink3"]}">
      <span style="width: 56px; height: 30px; {pill} display: grid; place-items: center; position: relative"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{ICON[tname]}</svg>{badge}</span>{tname}</a>'''
    label = lambda s, m='0': f'<p style="margin: {m}; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: {a["ink3"]}">{s}</p>'
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{a["title"]} home, proposed</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap" rel="stylesheet">
<style>
body{{margin:0}}
a{{color:{a["ink"]};text-decoration:none}}a:hover{{color:#FFFFFF}}
</style>
</helmet>
<div style="width: 390px; height: {H}px; box-sizing: border-box; background: {a["paper"]}; color: {a["ink"]}; font-family: Figtree, system-ui, sans-serif; display: flex; flex-direction: column; overflow: hidden">
{top}
  <main style="flex: 1; padding: 18px 16px 20px; display: flex; flex-direction: column; gap: 14px">
    <div style="display: flex; flex-direction: column; gap: 4px">
      {label(a["eyebrow"])}
      <h1 style="margin: 0; font-family: Fraunces, Georgia, serif; font-weight: 600; font-size: 25px; line-height: 1.2">{a["h1"]}</h1>
    </div>
    <label style="height: 48px; border-radius: 14px; background: {a["surface"]}; border: 1px solid {a["rule"]}; display: flex; align-items: center; gap: 10px; padding: 0 14px; color: {a["ink3"]}">
      {SEARCH_SVG.format(s=20)}
      <input aria-label="Search" placeholder="{a["search"]}" style="flex: 1; min-width: 0; background: transparent; border: 0; color: {a["ink"]}; font: 16px Figtree, sans-serif; outline: none">
    </label>
{cont}
{review}
    <div style="display: flex; flex-direction: column; gap: 8px">
      {label("In this chapter", "4px 0 0")}
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">{tiles}
      </div>
    </div>
    <div style="display: flex; flex-direction: column; gap: 8px">
      {label("Library and practice", "4px 0 0")}
      <div style="display: flex; gap: 8px; overflow-x: auto">{lib}
      </div>
    </div>
  </main>
  <nav aria-label="Main" style="height: 76px; flex-shrink: 0; background: {a["night"]}; border-top: 1px solid {a["rule"]}; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); padding: 6px 4px 12px; box-sizing: border-box">{tabs}
  </nav>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":390,"height":{H}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''

BEFORE = {'Kaplan': '/_blob/51e8d1c77c4d079faf50b2a09ee75c84', 'Stahl': '/_blob/007c18d089c1bc7b5e609e213c1305cc', 'DSM': '/_blob/54eb874fa3a3414b7dba820d5bdddba4'}
def before(k):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{APPS[k]["title"]} home today</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
body{{margin:0}}
a{{color:#666}}a:hover{{color:#333}}
</style>
</helmet>
<div style="width: 390px; height: 844px; background: #000000; overflow: hidden">
<img src="{BEFORE[k]}" alt="{APPS[k]["title"]} home screen today, first screen" style="width: 390px; height: 844px; display: block; object-fit: cover; object-position: top">
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":390,"height":844}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''

H = 1000
for k, a in APPS.items():
    open(f'{OUT}/{k}Home.dc.html', 'w').write(board(k, a, H))
    open(f'{OUT}/{k}Before.dc.html', 'w').write(before(k))
print('written', sorted(os.listdir(OUT)))
