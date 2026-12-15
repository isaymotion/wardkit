"""Kaplan Study: Dec 2026 navigation refresh (same standard as Ward Kit 0.4.1, components.md section 0)."""
import sys
R = sys.argv[1]
STARTER_CSS = '/home/claude/skill/assets/starter/css/app.css'

def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:100], s.count(a))
        s = s.replace(a, b)
    open(path, 'w').write(s)

SEARCH_BTN = '''      <button type="button" class="search__cancel" id="search-cancel" data-i18n="search.cancel">Cancel</button>
    </div>
    <button type="button" class="icon-btn search-btn" id="search-btn" aria-label="Search" data-i18n-attr="aria-label:search.label;title:search.label" title="Search" aria-controls="q"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>'''

# ---------- index.html ----------
s = open(R + '/index.html').read()
s = s.replace('''      <div id="suggest" class="suggest" role="listbox" hidden></div>
    </div>''', '''      <div id="suggest" class="suggest" role="listbox" hidden></div>
''' + SEARCH_BTN, 1)
assert 'search-btn' in s
s = s.replace('<span class="brand__name">Kaplan Study <span', '<span class="brand__name">Kaplan<span class="brand__long"> Study</span> <span', 1)
assert 'brand__long' in s
a = s.index('<nav class="tabbar"'); b = s.index('</nav>', a) + 6
ICO = lambda d: '<span class="tabbar__ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'
s = s[:a] + '''<nav class="tabbar" id="tabbar" aria-label="Quick navigation" data-i18n-attr="aria-label:nav.quick">
  <a href="#/" data-tab="home">''' + ICO('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>') + '''</span><span data-i18n="nav.home">Home</span></a>
  <a href="#/chapters" data-tab="chapters">''' + ICO('<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10"/>') + '''</span><span data-i18n="nav.chaptersTab">Chapters</span></a>
  <a href="#/review" data-tab="review">''' + ICO('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 3h8"/>') + '''<span class="badge" data-badge="review" hidden></span></span><span data-i18n="nav.reviewTab">Review</span></a>
  <a href="#/drugs" data-tab="drugs">''' + ICO('<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)"/><path d="M9.4 8.3l5.2 7.4"/>') + '''</span><span data-i18n="nav.drugs">Drugs</span></a>
  <button type="button" id="tab-menu" data-tab="menu" aria-controls="sidenav" aria-expanded="false"><span class="tabbar__ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg><span class="badge" data-badge="news" hidden></span></span><span data-i18n="menu.more">More</span></button>
</nav>''' + s[b:]
open(R + '/index.html', 'w').write(s)

# ---------- strings ----------
EN = """    'display.title': 'Display',
    'display.label': 'Display: text size, theme and colour',
    'display.done': 'Done',
    'menu.more': 'More',
    'search.cancel': 'Cancel',
    'more.display': 'Display',
    'more.backup': 'Back up your data',
    'nav.chaptersTab': 'Chapters',
"""
TL = """    'display.title': 'Display',
    'display.label': 'Display: laki ng teksto, tema at kulay',
    'display.done': 'Tapos na',
    'menu.more': 'Iba pa',
    'search.cancel': 'Kanselahin',
    'more.display': 'Display',
    'more.backup': 'I-back up ang data',
    'nav.chaptersTab': 'Mga kabanata',
"""
s = open(R + '/data/strings.js').read()
for anchor, add in [("    'skin.title': 'Colour',\n", EN), ("    'skin.title': 'Kulay',\n", TL)]:
    assert s.count(anchor) == 1; s = s.replace(anchor, anchor + add)
open(R + '/data/strings.js', 'w').write(s)

# ---------- js/app.js ----------
J = R + '/js/app.js'
edit(J, [
 # theme radios also in the Display panel
 ("var radios = document.querySelectorAll('input[name=\"theme\"]');",
  "var radios = document.querySelectorAll('input[name=\"theme\"],input[name=\"panelTheme\"]');"),
 # Display panel: head + theme segment
 ("""      panel.innerHTML = '<p class="text-size-panel__title">' + esc(t('textsize.title')) + '</p><div class="seg">' + TEXT_SIZES.map(function (z, i) {""",
  """      var th = document.documentElement.getAttribute('data-theme') || 'auto';
      panel.innerHTML = '<div class="sheet__grip" aria-hidden="true"></div><div class="sheet__head"><h2 class="sheet__title">' + esc(t('display.title')) + '</h2><button type="button" class="btn sheet__done" data-close-panel>' + esc(t('display.done')) + '</button></div>' +
        '<p class="text-size-panel__title">' + esc(t('textsize.title')) + '</p><div class="seg">' + TEXT_SIZES.map(function (z, i) {"""),
 ("""        '<p class="text-size-panel__note">' + esc(t('textsize.ttsNone')) + '</p>') + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');""",
  """        '<p class="text-size-panel__note">' + esc(t('textsize.ttsNone')) + '</p>') +
        '<p class="text-size-panel__title">' + esc(t('theme.title')) + '</p><div class="seg">' + ['auto', 'light', 'dark'].map(function (m) {
          return '<label><input type="radio" name="panelTheme" value="' + m + '"' + (th === m ? ' checked' : '') + '><span>' + esc(t('theme.' + m)) + '</span></label>';
        }).join('') + '</div>' + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');"""),
 ("""      if (e.target.name === 'ttsRate') { store.set('ttsRate', e.target.value); TTS.rateChanged(); }""",
  """      if (e.target.name === 'ttsRate') { store.set('ttsRate', e.target.value); TTS.rateChanged(); }
      if (e.target.name === 'panelTheme') setTheme(e.target.value);"""),
 ("""    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });
    panel.addEventListener('change', function (e) {
      if (e.target.name === 'skin' && window.Skins)""",
  """    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });
    panel.addEventListener('click', function (e) { if (e.target.closest('[data-close-panel]')) { close(); btn.focus(); } });
    window.openDisplayPanel = function () { setTimeout(open, 0); };
    panel.addEventListener('change', function (e) {
      if (e.target.name === 'skin' && window.Skins)"""),
 # More sheet extras
 ("""    var st = sidenav.scrollTop;
    body.innerHTML = html;""",
  """    html += '<div class="nav-group nav-group--more"><ul>' +
      '<li><button type="button" class="nav-item" data-more="display"><span class="nav-item__aa" aria-hidden="true">A<small>A</small></span><span>' + esc(t('more.display')) + '</span></button></li>' +
      '<li><button type="button" class="nav-item" data-more="backup"><svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0l-4-4m4 4l4-4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(t('more.backup')) + '</span></button></li>' +
      '</ul></div>';
    var st = sidenav.scrollTop;
    body.innerHTML = html;"""),
 ("""  sidenav.addEventListener('click', function (e) { var a = e.target.closest('a');""",
  """  sidenav.addEventListener('click', function (e) {
    var m = e.target.closest('[data-more]');
    if (!m) return;
    closeDrawer();
    if (m.getAttribute('data-more') === 'display' && window.openDisplayPanel) window.openDisplayPanel();
    if (m.getAttribute('data-more') === 'backup') { var bk = document.getElementById('backup'); if (bk) bk.scrollIntoView({ behavior: 'smooth', block: 'start' }); else location.hash = '#/progress'; }
  });
  sidenav.addEventListener('click', function (e) { var a = e.target.closest('a');"""),
 # phone search overlay
 ("""  suggestBox.addEventListener('mousedown', function (e) { e.preventDefault(); });""",
  """  suggestBox.addEventListener('mousedown', function (e) { e.preventDefault(); });
  /* Phones: the search field lives behind the top bar's search icon and opens full screen */
  function isPhone() { return window.matchMedia('(max-width: 720px)').matches; }
  function openSearch() { document.body.classList.add('search-open'); qInput.focus(); if (qInput.value.trim()) openSuggest(qInput.value); }
  function closeSearch() { document.body.classList.remove('search-open'); closeSuggest(); }
  window.openSearch = function () { if (isPhone()) openSearch(); else { window.scrollTo(0, 0); qInput.focus(); qInput.select(); } };
  var searchBtn = document.getElementById('search-btn'), searchCancel = document.getElementById('search-cancel');
  if (searchBtn) searchBtn.addEventListener('click', function () { openSearch(); });
  if (searchCancel) searchCancel.addEventListener('click', function () { qInput.value = ''; closeSearch(); if (searchBtn) searchBtn.focus(); });
  qInput.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('search-open')) closeSearch(); });
  window.addEventListener('hashchange', function () { if (document.body.classList.contains('search-open')) closeSearch(); });"""),
 ("""e.preventDefault(); qInput.focus(); qInput.select(); }""", """e.preventDefault(); window.openSearch(); qInput.select(); }"""),
 # chapters route + crumb
 ("""      case 'review': return renderReview(p[1]);""", """      case 'review': return renderReview(p[1]);
      case 'chapters': return renderChapters();"""),
 ("""<p class="crumb"><a href="#/">All chapters</a></p>""", """<p class="crumb"><a href="#/chapters">All chapters</a></p>"""),
])

# ---------- home: hub layout; chapter list, educators and how-to move to #/chapters ----------
s = open(J).read()
a = s.index("    var html =\n      '<section class=\"hero\">")
b = s.index("    setView('home', html);")
old = s[a:b]
edu = old[old.index("      '<section class=\"wrap home-section\"><h2>Chapters in the app</h2>"):].rstrip()
assert edu.endswith("'</div></section>';")
new_home = r"""    var ft = (function () { var k = []; DECKS.forEach(function (d) { k = k.concat(deckKeys(focus, d.key)); }); return tallyKeys(k); })();
    var contK = lastCh ? 'Continue · Chapter ' + lastCh.number : 'Start · Chapter ' + focus.number;
    var contHref = lastCh ? last.hash : '#/c/' + focus.id + '/guide';
    var contBtn = lastCh ? 'Continue ' + esc(lastMode ? lastMode.label.toLowerCase() : 'study') : 'Start chapter ' + focus.number;
    var tiles = MODES.map(function (m) {
      return '<a class="hub hub--mode c-' + m.css + '" href="' + modeHref(focus, m) + '"><span class="hub__t"><span class="hub__dot" aria-hidden="true"></span>' + esc(m.label) + '</span><span class="hub__m">' + esc(m.blurb) + '</span></a>';
    }).join('');
    var lib = todayPanel.slice(todayPanel.indexOf('<div class="tools">') + 19, todayPanel.lastIndexOf('</div>'));
    var html =
      '<div class="wrap home2 home2--study">' +
        '<div class="home2__head"><p class="home2__eyebrow">Kaplan &amp; Sadock’s Synopsis · 12th edition</p><h1 class="home2__h">Synopsis of Psychiatry, one chapter at a time</h1></div>' +
        '<button type="button" class="home2__search" data-open-search><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>' + esc(t('search.placeholder')) + '</span></button>' +
      '</div>' +
      newsStrip + backupNudge() +
      '<div class="wrap home2 home2--study">' +
        '<section class="cont" aria-label="' + esc(contK) + '"><p class="cont__k">' + esc(contK) + '</p><h2 class="cont__t"><a href="#/c/' + focus.id + '/guide">' + esc(focus.short || focus.title) + '</a></h2>' +
          '<p class="cont__m">' + (ft.total ? ft.mastered + ' of ' + ft.total + ' cards mastered · ' + (ft.total - ft.fresh) + ' started' : esc(focus.title)) + '</p>' +
          '<div class="cont__bar" aria-hidden="true"><span style="width:' + pct(ft.mastered, ft.total || 1) + '%"></span></div>' +
          '<a class="btn btn--solid cont__go" href="' + esc(contHref) + '">' + contBtn + '</a></section>' +
        '<div class="duo">' +
          '<a class="duo__card" href="#/review"><span class="duo__k">Today’s review</span><span class="duo__v"><b>' + s.due + '</b> due' + (s.newToday ? ' · <b>' + s.newToday + '</b> new' : '') + '</span></a>' +
          '<a class="duo__card" href="#/exam"><span class="duo__k">Practice exam</span><span class="duo__s">' + (lastExam ? 'Last score ' + pct(lastExam.score, lastExam.total) + '%' : 'Timed cases from the chapters you choose') + '</span></a>' +
        '</div>' +
        '<h2 class="home2__label">In this chapter</h2><div class="hubs hubs--modes">' + tiles + '</div>' +
        '<h2 class="home2__label">Library and practice</h2><div class="swipe">' + lib + '</div>' +
        '<a class="home2__more" href="#/chapters">All ' + chs.length + ' chapters, printable handouts and teaching mode</a>' +
      '</div>';
"""
s = s[:a] + new_home + s[b:]
# the chapters page: what used to sit at the bottom of Home
anchor = "  /* A quiet reminder, shown only to people with real progress"
chap = r"""  function renderChapters() {
    var chs = allChapters(), upd = updatedChapters();
""" + old[old.index("    var rows = chs.slice()") if "    var rows = chs.slice()" in old else 0:0] + r"""    var rows = chs.slice().sort(function (a, b) { return chNumCmp(a.number, b.number); }).map(CHAPTER_ROW).join('');
    var html = '<div class="wrap page"><header class="page__head"><h1>Chapters</h1><p>' + plural(chs.length, 'chapter') + ' from Kaplan &amp; Sadock’s Synopsis of Psychiatry, 12th edition.</p></header></div>' +
""" + edu + r"""
    setView('chapters', html);
    document.title = 'Chapters — Kaplan Study';
  }

"""
assert s.count(anchor) == 1
s = s.replace(anchor, chap + anchor)
# lift the chapter-row builder out of renderHome so both pages can use it
ra = s.index("    var rows = chs.slice().sort(function (a, b) { return chNumCmp(a.number, b.number); }).map(function (ch) {")
rb = s.index("    }).join('');", ra) + len("    }).join('');")
row_fn = s[ra:rb]
body = row_fn[row_fn.index("function (ch) {"):row_fn.rindex("}).join('');")] + "}"
s = s[:ra] + s[rb:]
s = s.replace("  function renderChapters() {", "  function CHAPTER_ROW(ch) {\n    var upd = updatedChapters();\n    return (" + body + ")(ch);\n  }\n  function renderChapters() {", 1)
s = s.replace("    setView('home', html);\n    document.title = APP_NAME;\n",
              "    setView('home', html);\n    document.title = APP_NAME;\n    var osb = main.querySelector('[data-open-search]');\n    if (osb) osb.addEventListener('click', function () { if (window.openSearch) window.openSearch(); });\n", 1)
open(J, 'w').write(s)

# ---------- CSS ----------
st = open(STARTER_CSS).read()
block = st[st.index('/* ---------- Navigation (Dec 2026 refresh'):]
extra = r"""
/* Kaplan-specific parts of the refresh */
@media (max-width:720px){.brand__long{display:none}}
.home2--study{padding-bottom:0}
.home2--study+.home2--study{padding-top:12px;padding-bottom:28px}
.cont{display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:16px;background:var(--surface);border:1px solid var(--rule)}
.cont__k{margin:0;font:700 .75rem/1.2 var(--sans);letter-spacing:.07em;text-transform:uppercase;color:var(--accent)}
.cont__t{margin:0;font:700 1.2rem/1.25 var(--sans)}
.cont__t a{text-decoration:none}
.cont__m{margin:0;font-size:.9rem;color:var(--ink-3)}
.cont__bar{height:6px;border-radius:3px;background:var(--tint);margin:6px 0 8px;overflow:hidden}
.cont__bar span{display:block;height:100%;min-width:4px;border-radius:3px;background:var(--accent)}
.cont__go{align-self:stretch;justify-content:center;text-align:center}
.duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.duo__card{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:16px;background:var(--surface);border:1px solid var(--rule);text-decoration:none;color:var(--ink)}
.duo__card:hover{border-color:var(--ink-3)}
.duo__k{font:700 .82rem/1.2 var(--sans);color:var(--ink-3)}
.duo__v{font-size:.95rem}.duo__v b{font-size:1.35rem}
.duo__s{font-size:.85rem;line-height:1.3;color:var(--ink-2)}
.home2__label{margin:6px 0 -4px;font:700 .78rem/1.2 var(--sans);letter-spacing:.07em;text-transform:uppercase;color:var(--ink-3)}
.hubs--modes{gap:8px}
.hub--mode{min-height:0;padding:12px}
.hub--mode .hub__t{display:flex;align-items:center;gap:8px;font-size:.98rem}
.hub__dot{width:10px;height:10px;border-radius:50%;background:var(--c);flex-shrink:0}
.hub--mode .hub__m{padding-left:18px;font-size:.82rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.swipe{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px;margin:0 calc(-1 * clamp(16px,4vw,32px));padding-left:clamp(16px,4vw,32px);padding-right:clamp(16px,4vw,32px);scrollbar-width:thin}
.swipe>*{flex:0 0 min(220px,62vw);scroll-snap-align:start}
.swipe .tool__meta{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.home2__more{font-weight:700;color:var(--accent);text-decoration:none;padding:4px 2px}
@media (min-width:900px){.hubs--modes{grid-template-columns:repeat(3,minmax(0,1fr))}.swipe{flex-wrap:wrap;overflow:visible;margin:0;padding:0}.swipe>*{flex:1 1 260px}}
"""
open(R + '/css/app.css', 'a').write('\n' + block + extra)
print('kaplan patched')
