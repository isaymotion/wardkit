"""MMWGH Manual navigation refresh boards (16 Dec 2026).
Writes /home/claude/wk-design/project/MMWGH*.dc.html and /tmp/preview/MMWGH*.html."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cgen
from cgen import app_board, before, OUT, PRE

cgen.ICON.update({
 'Answers': '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/>',
 'Quiz': '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 12.5l2.8 2.8L16.5 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
 'My residency': '<path d="M10 6h10M10 12h10M10 18h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M3.5 6l1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
 'Saved': '<path d="M6 4h12v17l-6-4-6 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
})

ICON = '/_blob/f29c7bb5cc8750e729587a5c39d07592'
COMMON = dict(
  title='MMWGH Manual', name='MMWGH', nameSize=19, icon=ICON,
  eyebrow='MMWGH · Version 4 · effective Aug 31, 2026',
  h1='What does the manual say?',
  search='Search the manual, answers and quiz',
  cont=('Continue reading · §8', 'Teaching, Learning, Supervision &amp; Mentoring', 'You were at 8.6 Clinical supervision', None, 'Continue reading', 'Contents: 13 sections · 9 appendices'),
  duo=[('First year checklist', '<b style="font-size: 22px">0%</b> done'), ('Portfolio', '<b style="font-size: 22px">0</b> cases logged')],
  tiles=('Study and look up', [
    ('{c1}', 'Quick answers', '346 answers, linked to the manual'), ('{c2}', 'Quiz', '324 questions'),
    ('{c3}', 'Saved', '0 bookmarks · 0 notes'), ('{c4}', 'My residency', 'Checklist · Portfolio · Research'),
    ('{c5}', 'Fill-in forms', 'Appendix 3 evaluation forms'), ('{c6}', 'Appendices', '9 appendices')]),
  lib=('Jump to a section', [('§6 Curriculum', 'Year by year'), ('§7 Academic policies', 'Promotion, conduct'), ('§8 Teaching', 'Supervision, mentoring'), ('§9 Clinical training', 'Case exposure')]),
  news='1.18.0 Residency Portfolio',
  tabs=[('Home', ''), ('Answers', ''), ('Quiz', ''), ('My residency', ''), ('More', '')],
)
LIGHT = dict(COMMON, scheme='light', beforeBg='#F4FAFB', before='/_blob/c17fa6827565405409142496dde68ec4',
  night='#1C676E', nightInk='#EFFAFB', paper='#F4FAFB', surface='#FFFFFF', tint='#E5F4F5', rule='#D2E8E9',
  ink='#142829', ink2='#3D595C', ink3='#5E7678', accent='#1D4EAF', accentInk='#FFFFFF', accentSoft='#E3EBFA', accentText='#1D4EAF',
  tabBg='#FFFFFF', tabInk='#5E7678', tabOnInk='#1D4EAF')
DARK = dict(COMMON, scheme='dark', before='/_blob/95a9c4e44fbe1632164143db2cd52e05',
  night='#0E1F20', nightInk='#EBF4F4', paper='#0C1718', surface='#142324', tint='#192D2E', rule='#223D3F',
  ink='#E8F2F3', ink2='#BDCFD1', ink3='#92A8AA', accent='#3E77EA', accentInk='#08142B', accentSoft='#17294A', accentText='#8FB2F5',
  tabInk='#C2D4D6')
DOTS_L = ['#1C676E', '#1D4EAF', '#B7791F', '#2E7D4F', '#7B5EA7', '#C8364B']
DOTS_D = ['#6FC7CF', '#8FB2F5', '#F2C14E', '#6FD39A', '#B79CFF', '#FF8F9C']

def dots(a, d):
    a = dict(a); tl, tiles = a['tiles']
    a['tiles'] = (tl, [(d[i],) + t[1:] for i, t in enumerate(tiles)])
    return a

boards = {
  'MMWGHBefore': before(LIGHT), 'MMWGHBeforeDark': before(DARK),
}
for key, a in (('MMWGHHome', dots(LIGHT, DOTS_L)), ('MMWGHHomeDark', dots(DARK, DOTS_D))):
    dc, plain = app_board(a)
    open(f'{OUT}/{key}.dc.html', 'w').write(dc)
    open(f'{PRE}/{key}.html', 'w').write(plain)
for k, v in boards.items():
    open(f'{OUT}/{k}.dc.html', 'w').write(v)

# ---- Options board: the candidate home cards, lettered, for her to pick ----
a = LIGHT
card = f'background: {a["surface"]}; border: 1px solid {a["rule"]}; border-radius: 16px'
def opt(letter, name, note, body):
    return f'''    <div style="display: flex; flex-direction: column; gap: 6px">
      <p style="margin: 0; font-size: 13px; font-weight: 800; color: {a["night"]}"><span style="display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: {a["night"]}; color: #FFFFFF; font-size: 12px; margin-right: 6px">{letter}</span>{name}</p>
      <p style="margin: 0; font-size: 13px; color: {a["ink3"]}">{note}</p>
{body}
    </div>'''
def mini(k, t, s, cta=None):
    c = f'<span style="height: 40px; border-radius: 20px; background: {a["accent"]}; color: #FFFFFF; font-weight: 700; font-size: 15px; display: grid; place-items: center">{cta}</span>' if cta else ''
    return f'''      <div style="flex: 1; min-width: 0; {card}; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px">
        <span style="font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: {a["accentText"]}">{k}</span>
        <span style="font-size: 16px; font-weight: 700; line-height: 1.25">{t}</span>
        <span style="font-size: 13px; color: {a["ink3"]}">{s}</span>{c}
      </div>'''
opts = [
  opt('A', 'Resume card', 'Last section read (already saved on the device). A new user sees Start reading · §1.',
      mini('Continue reading · §8', 'Teaching, Learning, Supervision &amp; Mentoring', 'You were at 8.6 Clinical supervision', 'Continue reading')),
  opt('B', 'Today card', 'Next calendar event, only after the private data file is imported. Otherwise it falls back to C.',
      mini('Today · Fri, Dec 18', 'Grand Rounds, 1:00 PM', 'From the department calendar')),
  opt('C', 'My residency progress', 'Checklist % for the year you chose, plus a Portfolio count (supervision months met).',
      f'''      <div style="display: flex; gap: 8px">{mini("First year", "0% done", "Checklist")}{mini("Portfolio", "0 cases", "1 of 2 months met")}</div>'''),
  opt('D', 'Tiles with a status line', 'Quick answers 346 · Quiz 324 · Saved (n) · My residency (x%) · Forms · Appendices 9.',
      f'''      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">{mini("", "Quick answers", "346 answers")}{mini("", "Quiz", "324 questions")}</div>'''),
  opt('E', 'Jump to a section row', 'Swipe row of the most-used sections (6–9). The full 13-section list stays on Contents.',
      f'''      <div style="display: flex; gap: 8px">{mini("", "§6 Curriculum", "Year by year")}{mini("", "§8 Teaching", "Supervision")}</div>'''),
  opt('F', 'Keep the full Sections list', 'Today it sits under the tiles; with the hub it would make Home very long.',
      mini('Sections', '1 Revision History · 2 Brief History · 3 Mission…', '13 rows plus Appendices')),
]
inner = f'''<div style="width: 390px; height: 1240px; box-sizing: border-box; background: {a["paper"]}; color: {a["ink"]}; font-family: Figtree, system-ui, sans-serif; padding: 20px 16px; display: flex; flex-direction: column; gap: 18px; overflow: hidden">
    <h1 style="margin: 0; font-family: Fraunces, Georgia, serif; font-weight: 700; font-size: 22px">Home cards to choose from</h1>
{chr(10).join(opts)}
</div>'''
dc = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>MMWGH Manual home card options</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap" rel="stylesheet">
<style>
body{{margin:0}}
</style>
</helmet>
{inner}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":390,"height":1240}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
open(f'{OUT}/MMWGHOptions.dc.html', 'w').write(dc)
open(f'{PRE}/MMWGHOptions.html', 'w').write(f'<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0">{inner}</body></html>')
print(sorted(f for f in os.listdir(OUT) if f.startswith('MMWGH')))
