"""Boards for page 'MSE, Usap Tayo, Shea, PsychInterview, MHact' (before vs proposed home + top bar).
Writes /home/claude/wk-design/project/<App>{Before,Home}.dc.html and /tmp/preview/<App>Home.html (plain, for a local look)."""
import os, re
OUT = '/home/claude/wk-design/project'; PRE = '/tmp/preview'
os.makedirs(OUT, exist_ok=True); os.makedirs(PRE, exist_ok=True)
H = 1060

ICON = {
 'Home': '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" fill="currentColor"/>',
 'Chapters': '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
 'Practice': '<path d="M13 3L5 14h6l-1 7 8-11h-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
 'Glossary': '<rect x="5" y="4" width="14" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 9h6M9 13h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 'Progress': '<path d="M5 20V11M12 20V5M19 20v-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 'Psychiatry': '<path d="M12 5v14M12 6a4 4 0 0 0-7 3 4 4 0 0 0 1 6 3 3 0 0 0 6 2M12 6a4 4 0 0 1 7 3 4 4 0 0 1-1 6 3 3 0 0 1-6 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
 'Cards': '<rect x="4" y="8" width="13" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 5h10a2 2 0 0 1 2 2v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 'Records': '<path d="M8 6h12M8 12h12M8 18h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="6" r="1.4" fill="currentColor"/><circle cx="4" cy="12" r="1.4" fill="currentColor"/><circle cx="4" cy="18" r="1.4" fill="currentColor"/>',
 'How to use': '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/>',
 'Learn': '<path d="M3 6c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1zM12 7v13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
 'Tools': '<path d="M14.5 5.5a4 4 0 0 0 4.9 4.9L20 11l-9 9-3-3 9-9-.6-.6a4 4 0 0 0-4.9-4.9l2.5 2.5-1.5 1.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
 'More': '<circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/>',
}
SEARCH = '<svg width="{s}" height="{s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
CHEV = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="{d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
MENU = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
SUN = ('<svg width="46" height="58" viewBox="0 0 46 58" aria-hidden="true"><path d="M23 30v26" stroke="#6FBF8A" stroke-width="3" stroke-linecap="round"/>'
       '<path d="M23 46c-5-6-12-5-14-3 4 5 10 5 14 3z" fill="#6FBF8A"/>'
       + ''.join(f'<ellipse cx="23" cy="8" rx="5" ry="9" fill="#F2C14E" transform="rotate({a} 23 18)"/>' for a in range(0, 360, 36))
       + '<circle cx="23" cy="18" r="8" fill="#7A4A1E"/></svg>')


def app_board(a):
    card = f'background: {a["surface"]}; border: 1px solid {a["rule"]}; border-radius: 16px'
    lab = lambda s, m='0': f'<p style="margin: {m}; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: {a["ink3"]}">{s}</p>'
    btn = lambda lbl, d, extra='': f'<button aria-label="{lbl}"{extra} style="width: 38px; height: 40px; border: 0; border-radius: 50%; background: rgba(255,255,255,0.08); color: {a["nightInk"]}; display: grid; place-items: center; flex-shrink: 0{"; opacity: 0.35" if extra else ""}">{CHEV.format(d=d)}</button>'
    top = f'''  <header style="height: 56px; flex-shrink: 0; background: {a["night"]}; display: flex; align-items: center; gap: 4px; padding: 0 4px 0 6px; border-bottom: 1px solid {a["rule"]}">
    <button aria-label="Open menu" style="width: 40px; height: 44px; border: 0; background: transparent; color: {a["nightInk"]}; display: grid; place-items: center; flex-shrink: 0">{MENU}</button>
    {btn("Back", "M15 5l-7 7 7 7")}
    {btn("Forward", "M9 5l7 7-7 7", " disabled")}
    <a href="#" aria-label="{a["title"]}, home" style="display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; margin-left: 6px; color: {a["nightInk"]}">
      <img src="{a["icon"]}" alt="" style="width: 30px; height: 30px; border-radius: 8px; display: block; flex-shrink: 0">
      {"" if a.get("iconOnly") else f'<span style="font-family: Fraunces, Georgia, serif; font-weight: 700; font-size: {a.get("nameSize", 19)}px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{a["name"]}</span>'}
    </a>
    {a.get("extraBtns", "")}<button aria-label="Search" style="width: 42px; height: 44px; border: 0; border-radius: 12px; background: transparent; color: {a["nightInk"]}; display: grid; place-items: center; flex-shrink: 0">{SEARCH.format(s=22)}</button>
    <button aria-label="Display: text size, theme and colour" style="width: 42px; height: 44px; border: 0; border-radius: 12px; background: transparent; color: {a["nightInk"]}; font: 800 17px/1 Figtree, sans-serif; letter-spacing: -0.02em; flex-shrink: 0">A<span style="font-size: 12px">A</span></button>
  </header>'''
    parts = []
    # heading
    deco = f'<span style="flex-shrink: 0">{SUN}</span>' if a.get('sunflower') else ''
    parts.append(f'''    <div style="display: flex; gap: 12px; align-items: flex-end">
      <div style="flex: 1; display: flex; flex-direction: column; gap: 4px">
        {lab(a["eyebrow"])}
        <h1 style="margin: 0; font-family: Fraunces, Georgia, serif; font-weight: 600; font-size: 25px; line-height: 1.2">{a["h1"]}</h1>
      </div>{deco}
    </div>''')
    parts.append(f'''    <label style="height: 48px; flex-shrink: 0; border-radius: 14px; background: {a["surface"]}; border: 1px solid {a["rule"]}; display: flex; align-items: center; gap: 10px; padding: 0 14px; color: {a["ink3"]}">
      {SEARCH.format(s=20)}
      <input aria-label="Search" placeholder="{a["search"]}" style="flex: 1; min-width: 0; background: transparent; border: 0; color: {a["ink"]}; font: 16px Figtree, sans-serif; outline: none">
    </label>''')
    # resume / continue card
    k, title, sub, pct, cta, sec = a['cont']
    secl = f'<a href="#" style="font-size: 15px; font-weight: 600; color: {a["accentText"]}; text-align: center; padding: 4px 0">{sec}</a>' if sec else ''
    bar = f'<div style="height: 6px; border-radius: 3px; background: {a["tint"]}"><div style="width: {pct}%; height: 6px; border-radius: 3px; background: {a["accent"]}"></div></div>' if pct is not None else ''
    parts.append(f'''    <div style="{card}; padding: 16px; display: flex; flex-direction: column; gap: 12px">
      <div style="display: flex; flex-direction: column; gap: 2px">
        <span style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: {a["accentText"]}">{k}</span>
        <span style="font-size: 19px; font-weight: 700; line-height: 1.25">{title}</span>
        <span style="font-size: 14px; color: {a["ink3"]}">{sub}</span>
      </div>
      {bar}
      <a href="#" style="height: 46px; border-radius: 23px; background: {a["accent"]}; color: {a["accentInk"]}; font-size: 16px; font-weight: 700; display: grid; place-items: center">{cta}</a>{secl}
    </div>''')
    if a.get('duo'):
        cells = ''.join(f'''
      <a href="#" style="flex: 1; {card}; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; color: {a["ink"]}">
        <span style="font-size: 13px; font-weight: 700; color: {a["ink3"]}">{t}</span>
        <span style="font-size: 15px; font-weight: 600; line-height: 1.3">{v}</span>
      </a>''' for t, v in a['duo'])
        parts.append(f'    <div style="display: flex; gap: 10px">{cells}\n    </div>')
    # tiles
    tl, tiles = a['tiles']
    def tile(t):
        c, n, d = t[:3]
        wide = len(t) > 3 and t[3] in ('wide', 'primary')
        dot = f'<span style="width: 10px; height: 10px; border-radius: 50%; background: {c}; flex-shrink: 0"></span>' if c else ''
        pad = 'padding-left: 18px; ' if c else ''
        span = 'grid-column: 1 / -1; ' if wide else ''
        cs = f'background: {a["accentSoft"]}; border: 1px solid {a["accent"]}; border-radius: 16px' if t[3:] == ('primary',) else card
        return f'''
        <a href="#" style="{span}{cs}; padding: 12px; display: flex; flex-direction: column; gap: 4px; color: {a["ink"]}">
          <span style="display: flex; align-items: center; gap: 8px">{dot}<span style="font-size: 15px; font-weight: 700; line-height: 1.2">{n}</span></span>
          <span style="font-size: 13px; line-height: 1.3; color: {a["ink3"]}; {pad}">{d}</span>
        </a>'''
    parts.append(f'''    <div style="display: flex; flex-direction: column; gap: 8px">
      {lab(tl, "4px 0 0")}
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">{"".join(tile(t) for t in tiles)}
      </div>{a.get("tilesFoot", "")}
    </div>''')
    if a.get('lib'):
        ll, items = a['lib']
        lib = ''.join(f'''
        <a href="#" style="flex: 0 0 auto; width: 142px; {card}; padding: 12px; display: flex; flex-direction: column; gap: 2px; color: {a["ink"]}">
          <span style="font-size: 15px; font-weight: 700">{n}</span><span style="font-size: 13px; color: {a["ink3"]}">{d}</span>
        </a>''' for n, d in items)
        parts.append(f'''    <div style="display: flex; flex-direction: column; gap: 8px">
      {lab(ll, "4px 0 0")}
      <div style="display: flex; gap: 8px; overflow-x: auto">{lib}
      </div>
    </div>''')
    parts.append(f'''    <a href="#" style="display: flex; align-items: center; gap: 8px; font-size: 14px; color: {a["ink2"]}"><span style="width: 8px; height: 8px; border-radius: 50%; background: {a["accent"]}; flex-shrink: 0"></span><span><b style="color: {a["ink"]}">What’s new</b> · {a["news"]}</span></a>''')
    tabs = ''
    for i, (tname, badge) in enumerate(a['tabs']):
        on = i == 0
        pill = f'background: {a["accentSoft"]}; color: {a["accentText"]}; border-radius: 15px;' if on else ''
        b = f'<span style="position: absolute; top: -4px; right: 2px; min-width: 20px; height: 18px; border-radius: 9px; background: {a["accent"]}; color: {a["accentInk"]}; font-size: 11px; font-weight: 800; display: grid; place-items: center; padding: 0 5px; box-sizing: border-box">{badge}</span>' if badge else ''
        tabs += f'''
    <a href="#"{' aria-current="page"' if on else ''} style="display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 12px; font-weight: {700 if on else 600}; color: {a["nightInk"] if on else a["tabInk"]}; white-space: nowrap">
      <span style="width: 56px; height: 30px; {pill} display: grid; place-items: center; position: relative"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{ICON[tname]}</svg>{b}</span>{tname}</a>'''
    body = '\n'.join(parts)
    inner = f'''<div style="width: 390px; height: {H}px; box-sizing: border-box; background: {a["paper"]}; color: {a["ink"]}; font-family: Figtree, system-ui, sans-serif; display: flex; flex-direction: column; overflow: hidden">
{top}
  <main style="flex: 1; min-height: 0; padding: 18px 16px 16px; display: flex; flex-direction: column; gap: 14px">
{body}
  </main>
  <nav aria-label="Main" style="height: 76px; flex-shrink: 0; background: {a["night"]}; border-top: 1px solid {a["rule"]}; display: grid; grid-template-columns: repeat({len(a["tabs"])}, minmax(0, 1fr)); padding: 6px 4px 12px; box-sizing: border-box">{tabs}
  </nav>
</div>'''
    css = f'body{{margin:0}}\na{{color:{a["ink"]};text-decoration:none}}a:hover{{color:#FFFFFF}}'
    fonts = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap" rel="stylesheet">'
    dc = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{a["title"]} home, proposed</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{fonts}
<style>
{css}
</style>
</helmet>
{inner}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":390,"height":{H}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
    plain = f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{inner}</body></html>'
    plain = plain.replace('/_blob/', 'http://localhost:8768/')
    return dc, plain


def before(a):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{a["title"]} home today</title>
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
<img src="{a["before"]}" alt="{a["title"]} home screen today, first screen, dark theme" style="width: 390px; height: 844px; display: block; object-fit: cover; object-position: top">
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

APPS = {
 'MSE': dict(title='MSE Trainer', name='MSE', icon='/_blob/6a968755b526df5cd86e414977f2f965', before='/_blob/d505d18b956f5b0434cb03fc991cff05',
   night='#200E18', nightInk='#F4EBF0', tabInk='#C2AEB9', paper='#180C13', surface='#24141D', tint='#2E1925', rule='#3F2233',
   ink='#F3E8EE', ink2='#D1BDC9', ink3='#AA92A0', accent='#EA3E3E', accentInk='#2B0808', accentSoft='#45161E', accentText='#FF9A9A',
   eyebrow='Mental status exam · Clinical interviewing', h1='Read the case. <i style="color: #FF9A9A">Name the finding.</i>',
   search='Search findings, techniques, terms',
   cont=('Session · 20 cases', 'Start a 20-case session', 'All domains · focus on misses · English and Tagalog', None, 'Start session', 'Custom session'),
   duo=[('Review misses', '0 to review'), ('Your progress', '<b style="font-size: 22px">0</b> / 1269 seen')],
   tiles=('Practice by topic', [('#E98AAB', 'Mental status', '10 domains'), ('#7FB1DE', 'Interviewing · Shea', '24 chapters'),
          ('#F2C14E', 'Tagalog cases', '56 cases, with audio'), ('#EB9672', 'Suicide and violence', 'Shea Ch. 17–18'),
          ('#72C496', 'MI and medication', 'Shea Ch. 22–23'), ('#B79CFF', 'Culture or pathology?', 'Filipino look-alikes')]),
   lib=('Reference', [('Glossary', '625 terms'), ('Weak spots', 'After a few cases'), ('Back up', 'Export or import')]),
   news='6.3.0 Colour themes', tabs=[('Home', ''), ('Practice', ''), ('Glossary', ''), ('Progress', ''), ('More', '')]),
 'UsapTayo': dict(title='Usap Tayo', name='Usap Tayo', icon='/_blob/0497f14710373dc1c4b3e1e87fb14778', before='/_blob/c57acbb399217b583b813f663cd77cbc',
   night='#0F1830', nightInk='#EBEEF4', tabInk='#B3BACB', paper='#0C0F18', surface='#141924', tint='#191F2E', rule='#222B3F',
   ink='#E8EBF3', ink2='#BDC3D1', ink3='#9299AA', accent='#E3B53F', accentInk='#1A1A0A', accentSoft='#3A3016', accentText='#F0C95E',
   eyebrow='Tagalog for clinicians', h1='Tagalog for everyday life and the psychiatric interview',
   search='Search words, phrases, lessons',
   cont=('Next lesson · A1', 'Sounds and spelling', 'Read Tagalog aloud correctly from day one · 0/85 lessons', 2, 'Start lesson', 'New here? Take the placement test'),
   duo=[('Today’s review', '<b style="font-size: 22px">0</b> cards due'), ('Daily mix · 5 min', 'Ten mixed questions')],
   tiles=('Psychiatry Tagalog', [('#F0C95E', 'Hallucinations', '“May bumubulong ba sa iyo?”'), ('#FF8F86', 'Suicide risk', 'From ideation to plan'),
          ('#9CC0FF', 'Admission MSE practice', 'Interview, then document'), ('#6FD39E', 'Case simulations', '7 cases')]),
   tilesFoot='<a href="#" style="font-size: 15px; font-weight: 600; color: #F0C95E; padding: 2px 0">All 44 sections and the ward tools ›</a>',
   lib=('Learn and drill', [('Lessons', '85 lessons, A1 up'), ('Dictionary', 'Words and phrases'), ('Verb trainer', '78 verbs'), ('Listen and reply', '72 prompts')]),
   news='3.21.0 Colour themes', tabs=[('Home', ''), ('Psychiatry', ''), ('Practice', ''), ('Cards', ''), ('More', 'New')]),
 'Shea': dict(title='Shea Trainer', name='Shea', icon='/_blob/21a44815c70fcec396350295b05dbeca', before='/_blob/309eca777d83a15d9229510b2b1d5398',
   night='#0E2017', nightInk='#EBF4F0', tabInk='#B4C9BE', paper='#0C1812', surface='#14241C', tint='#192E24', rule='#223F30',
   ink='#E8F3ED', ink2='#BDD1C7', ink3='#92AA9E', accent='#3EDBEA', accentInk='#08282B', accentSoft='#123A3A', accentText='#86EAF3', sunflower=True,
   eyebrow='Shea’s Psychiatric Interviewing · 3rd edition', h1='What would you say next?',
   search='Search chapters, terms, cases',
   cont=('Continue · Chapter 1', 'The Delicate Dance', 'Engagement and empathy · 0/6 practiced', 3, 'Start chapter 1', None),
   duo=[('Today’s review', '<b style="font-size: 22px">0</b> cards due'), ('A moment to try', 'Note taking during sensitive topics · Ch. 8')],
   tiles=('Ways to practice', [('#3EDBEA', 'Response practice', '87 patient moments'), ('#F2C14E', 'Simulated interviews', '19 branching cases'),
          ('#E98AAB', 'Technique drills', '13 drills'), ('#AC97E8', 'Flashcards', 'Chapter by chapter'),
          ('#72C496', 'Chapter quizzes', '18 chapters'), ('#EB9672', 'Sa Tagalog', 'Sims and drills')]),
   lib=('Library', [('Study guides', '18 chapters'), ('Bookmarks', 'Saved moments'), ('Progress', '0 of 87 answered')]),
   news='11.4.0 Colour themes', tabs=[('Home', ''), ('Chapters', ''), ('Practice', ''), ('Progress', ''), ('More', '')]),
 'PsychInterview': dict(title='PsychInterview', name='PsychInterview', iconOnly=True, extraBtns='<button aria-label="How to use" style="width: 40px; height: 44px; border: 0; border-radius: 12px; background: transparent; color: #E6EDF4; display: grid; place-items: center; flex-shrink: 0"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/></svg></button><button aria-label="Open Word file" style="width: 40px; height: 44px; border: 0; border-radius: 12px; background: transparent; color: #E6EDF4; display: grid; place-items: center; flex-shrink: 0"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>', icon='/_blob/6b8510ece987f08dc6fa0fdd875c0efc', before='/_blob/cebfb5adcbce1d2b3da0a7d6c09f9508',
   night='#0A1118', nightInk='#E6EDF4', tabInk='#A9B6C3', paper='#0E151D', surface='#141D27', tint='#1D2B3A', rule='#33465A',
   ink='#E6EDF4', ink2='#B3C0CD', ink3='#8E9DAE', accent='#8DB4E2', accentInk='#0E151D', accentSoft='#1F3247', accentText='#B9D3F0',
   eyebrow='6 records saved on this device', h1='Patient records',
   search='Search name, MRN or type',
   cont=('Continue · Case · Sample', 'Santos, Maria Clara R.', 'MRN SAMPLE-0001 · edited Dec 15, 4:48 PM', None, 'Open record', None),
   duo=None,
   tiles=('Start something new', [('', 'New case', 'Initial interview and MSE', 'primary'),
          ('#7FCBB9', 'Progress note', 'Follow-up visit'), ('#C9A6E8', 'Discharge summary', 'End of admission'),
          ('#9BD08A', 'OPD note', 'Consult or follow-up'), ('#E39A97', 'Handover sheet', 'Active inpatients'),
          ('#F2B84B', 'Medical certificate', 'Diagnosis, dates of care'), ('#8DB4E2', 'Clinical abstract', 'Claims, referrals'),
          ('#7FCBB9', 'Safety plan', 'Six steps home', 'wide')]),
   lib=None,
   news='A second sample patient, with OPD visits', tabs=[('Home', ''), ('Records', ''), ('More', '1')]),
 'MHAct': dict(title='MH Act and SDoMH Trainer', name='MH Act', icon='/_blob/8b1d1e70b6c61bcdee4f8bd886eab9c9', before='/_blob/117c0a0ae71114b120379efa30c6c4fd',
   night='#071815', nightInk='#E8F0E9', tabInk='#A4B9B1', paper='#0D1D1B', surface='#142C28', tint='#1A3631', rule='#294740',
   ink='#E8F0E9', ink2='#C6D6CF', ink3='#A4B9B1', accent='#72C5A2', accentInk='#071815', accentSoft='#1D3D34', accentText='#94DDBC',
   eyebrow='RA 11036 · Social determinants of mental health', h1='Rights-based care meets social action',
   search='Search the Act, IRR, cases, terms',
   cont=('Where to start', 'Run a case', 'The law and the social context together · 0/4 cases', 0, 'Start a case', None),
   duo=[('Wrong answers', '<b style="font-size: 22px">0</b> to review'), ('Quiz', '<b style="font-size: 22px">0</b> / 43 mastered')],
   tiles=('Learn and apply', [('#94DDBC', 'The Act and IRR', '10 chapters, 49 sections'), ('#9CC0FF', 'MHA pathways', 'Step by step'),
          ('#F2C14E', 'SDoMH cases', '0 / 8 completed'), ('#E98AAB', 'Flashcards', '0 / 81 known'),
          ('#EB9672', 'OSCE stations', '12 core, 7 SDoMH'), ('#B79CFF', 'Determinants', 'WHO and Gulbenkian')]),
   lib=('Bedside tools', [('15-day IRB', 'Review timeline'), ('Capacity', 'Assessment'), ('Pocket cards', 'For the ward'), ('Social screen', '8 items')]),
   news='New look and easier navigation', tabs=[('Home', ''), ('Learn', ''), ('Practice', ''), ('Tools', ''), ('More', '')]),
}

for k, a in APPS.items():
    dc, plain = app_board(a)
    open(f'{OUT}/{k}Home.dc.html', 'w').write(dc)
    open(f'{OUT}/{k}Before.dc.html', 'w').write(before(a))
    open(f'{PRE}/{k}Home.html', 'w').write(plain)
print(sorted(os.listdir(OUT)))
