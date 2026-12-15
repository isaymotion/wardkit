"""Stahl / DSM-5-TR (Companion family): Dec 2026 navigation refresh. Usage: companion_patch.py <repo> stahl|dsm"""
import re, sys
R, APPK = sys.argv[1], sys.argv[2]
STARTER_CSS = '/home/claude/skill/assets/starter/css/app.css'
KAPLAN_PATCH = '/home/claude/rollout/kaplan_patch.py'

def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:100], s.count(a))
        s = s.replace(a, b)
    open(path, 'w').write(s)

kp = open(KAPLAN_PATCH).read()
SEARCH_BTN = kp[kp.index("SEARCH_BTN = '''") + 16: kp.index("'''", kp.index("SEARCH_BTN = '''") + 16)]
EN = kp[kp.index('EN = """') + 8: kp.index('"""', kp.index('EN = """') + 8)]
TL = kp[kp.index('TL = """') + 8: kp.index('"""', kp.index('TL = """') + 8)]

# ---------- index.html ----------
s = open(R + '/index.html').read()
anchor = '''<div id="suggest" class="suggest" role="listbox" hidden></div>'''
i = s.index(anchor); j = s.index('</div>', i + len(anchor)) + 6
s = s[:i] + anchor + '\n' + SEARCH_BTN + s[j:]
assert 'search-btn' in s
a = s.index('<nav class="tabbar"'); b = s.index('</nav>', a) + 6
ICO = lambda d: '<span class="tabbar__ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'
old_tabs = s[a:b]
review_badge = re.search(r'<span class="badge" data-badge="[a-z-]*review[a-z-]*" hidden></span>', old_tabs).group(0) if re.search(r'data-badge="[a-z-]*review', old_tabs) else ''
s = s[:a] + '''<nav class="tabbar" id="tabbar" aria-label="Quick navigation" data-i18n-attr="aria-label:nav.quick">
    <a href="#/" data-tab="home">''' + ICO('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>') + '''</span><span data-i18n="nav.home">Home</span></a>
    <a href="#/chapters" data-tab="chapters">''' + ICO('<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10"/>') + '''</span><span data-i18n="nav.chaptersTab">Chapters</span></a>
    <a href="#/review" data-tab="review">''' + ICO('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 3h8"/>') + review_badge + '''</span><span data-i18n="nav.reviewTab">Review</span></a>
    <a href="#/library" data-tab="library">''' + ICO('<path d="M5 4v16M10 4v16M15 5l4 14.5"/>') + '''</span><span data-i18n="nav.libraryTab">Library</span></a>
    <button type="button" id="tab-chapters" data-tab="menu" aria-controls="sidenav" aria-expanded="false"><span class="tabbar__ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg><span class="badge" data-badge="news" hidden></span></span><span data-i18n="menu.more">More</span></button>
  </nav>''' + s[b:]
open(R + '/index.html', 'w').write(s)

# ---------- strings ----------
s = open(R + '/data/strings.js').read()
for anchor, add in [("    'skin.title': 'Colour',\n", EN), ("    'skin.title': 'Kulay',\n", TL)]:
    assert s.count(anchor) == 1; s = s.replace(anchor, anchor + add)
for k, en, tl in [('nav.reviewTab', 'Review', 'Review'), ('nav.libraryTab', 'Library', 'Aklatan')]:
    if "'" + k + "'" not in s:
        s = s.replace("    'nav.chaptersTab': 'Chapters',\n", "    'nav.chaptersTab': 'Chapters',\n    '" + k + "': '" + en + "',\n", 1)
        s = s.replace("    'nav.chaptersTab': 'Mga kabanata',\n", "    'nav.chaptersTab': 'Mga kabanata',\n    '" + k + "': '" + tl + "',\n", 1)
open(R + '/data/strings.js', 'w').write(s)

# ---------- js/app.js: shell ----------
J = R + '/js/app.js'
edit(J, [
 ("var radios = document.querySelectorAll('input[name=\"theme\"]');",
  "var radios = document.querySelectorAll('input[name=\"theme\"],input[name=\"panelTheme\"]');"),
 ("""      panel.innerHTML = '<p class="text-size-panel__title">' + esc(t('textsize.title')) + '</p><div class="seg">' + TEXT_SIZES.map(function (z, i) {""",
  """      var th = document.documentElement.getAttribute('data-theme') || 'auto';
      panel.innerHTML = '<div class="sheet__grip" aria-hidden="true"></div><div class="sheet__head"><h2 class="sheet__title">' + esc(t('display.title')) + '</h2><button type="button" class="btn sheet__done" data-close-panel>' + esc(t('display.done')) + '</button></div>' +
        '<p class="text-size-panel__title">' + esc(t('textsize.title')) + '</p><div class="seg">' + TEXT_SIZES.map(function (z, i) {"""),
 ("""      }).join('') + '</div>' + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');
    }""",
  """      }).join('') + '</div>' +
        '<p class="text-size-panel__title">' + esc(t('theme.title')) + '</p><div class="seg">' + ['auto', 'light', 'dark'].map(function (m) {
          return '<label><input type="radio" name="panelTheme" value="' + m + '"' + (th === m ? ' checked' : '') + '><span>' + esc(t('theme.' + m)) + '</span></label>';
        }).join('') + '</div>' + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');
    }"""),
 ("""    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });""",
  """    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });
    panel.addEventListener('click', function (e) { if (e.target.closest('[data-close-panel]')) { close(); btn.focus(); } });
    panel.addEventListener('change', function (e) { if (e.target.name === 'panelTheme') setTheme(e.target.value); });
    window.openDisplayPanel = function () { setTimeout(open, 0); };"""),
 ("""    body.innerHTML = html;
    markNav();""",
  """    html += '<div class="nav-group nav-group--more"><ul>' +
      '<li><button type="button" class="nav-item" data-more="display"><span class="nav-item__aa" aria-hidden="true">A<small>A</small></span><span>' + esc(t('more.display')) + '</span></button></li>' +
      '<li><button type="button" class="nav-item" data-more="backup"><svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0l-4-4m4 4l4-4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(t('more.backup')) + '</span></button></li>' +
      '</ul></div>';
    body.innerHTML = html;
    markNav();"""),
 ("""  sidenav.addEventListener('click', function (e) { var a = e.target.closest('a');""",
  """  sidenav.addEventListener('click', function (e) {
    var m = e.target.closest('[data-more]');
    if (!m) return;
    closeDrawer();
    if (m.getAttribute('data-more') === 'display' && window.openDisplayPanel) window.openDisplayPanel();
    if (m.getAttribute('data-more') === 'backup') { var bk = document.getElementById('backup'); if (bk) bk.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  sidenav.addEventListener('click', function (e) { var a = e.target.closest('a');"""),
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
 ("""      case 'library': return renderLibrary();""", """      case 'library': return renderLibrary();
      case 'chapters': return renderHome('chapters');"""),
 ("  function renderHome() {", "  function renderHome(page) {"),
])

# ---------- js/app.js: home ----------
s = open(J).read()
a = s.index("    var html =\n      '<section class=\"hero\">")
b = s.index("    setView('home', html);")
old = s[a:b]
k = old.index("'<section class=\"wrap home-section\"><h2>Chapters</h2>")
chap_sections = old[k:].rstrip()
assert chap_sections.endswith("';")
chap_sections = chap_sections.replace("'<section class=\"wrap home-section\"><h2>Chapters</h2>", "'<section class=\"wrap home-section\">", 1)
pre = old[old.index("'</div></section>' +\n", old.index("'<section class=\"hero\">")) + len("'</div></section>' +\n"):k]
# pre is e.g. "      iosHintHTML() + newsStrip + warmCardHTML() + todayPanel + progressHTML(chs) +\n"
progress = "progressHTML(chs) + " if 'progressHTML(chs)' in pre else ''
ios = "iosHintHTML() + " if 'iosHintHTML()' in pre else ''
eyebrow = {'stahl': 'Essential Psychopharmacology · 5th edition', 'dsm': 'DSM-5-TR · Sections II and III'}[APPK]
h1 = {'stahl': 'Stahl, one chapter at a time', 'dsm': 'The DSM, one chapter at a time'}[APPK]
book = {'stahl': 'Stahl’s Essential Psychopharmacology, 5th edition', 'dsm': 'the DSM-5-TR'}[APPK]
if APPK == 'stahl':
    second = r"""'<a class="duo__card" href="#/warmup"><span class="duo__k">Daily warm-up</span><span class="duo__s">Six quick items, about five minutes</span><span class="duo__week" aria-hidden="true">' + warmWeek().map(function (x, i) { return '<span class="' + (x ? 'is-done' : '') + (weekStart() + i === today() ? ' is-today' : '') + '">' + 'MTWTFSS'.charAt(i) + '</span>'; }).join('') + '</span></a>'"""
    lib_filter = "lib"
else:
    second = r"""'<a class="duo__card" href="#/today"><span class="duo__k">Today’s 10 minutes</span><span class="duo__s" id="home-streak">Due cards, board questions and a time drill</span></a>'"""
    lib_filter = "lib.replace(/<a class=\"tool c-hy\" href=\"#\\/today\">[\\s\\S]*?<\\/a>/, '')"
new_home = r"""    if (page === 'chapters') {
      var chHtml = '<div class="wrap page"><header class="page__head"><h1>Chapters</h1><p>Every chapter from """ + book + r""", with your progress.</p></header></div>' + """ + progress + chap_sections[:-1] + r""";
      setView('chapters', chHtml);
      document.title = 'Chapters — ' + APP;
      return;
    }
    var ft = (function () { var kk = []; DECKS.forEach(function (d) { kk = kk.concat(deckKeys(focus, d.key)); }); return tallyKeys(kk); })();
    var contK = lastCh ? 'Continue · Chapter ' + lastCh.number : 'Start · Chapter ' + focus.number;
    var contHref = lastCh ? last.hash : '#/c/' + focus.id + '/guide';
    var contBtn = lastCh ? 'Continue ' + esc(lastMode ? lastMode.label.toLowerCase() : 'study') : 'Start chapter ' + focus.number;
    var tiles = chapterModes(focus).map(function (m) {
      return '<a class="hub hub--mode c-' + m.css + '" href="' + modeHref(focus, m) + '"><span class="hub__t"><span class="hub__dot" aria-hidden="true"></span>' + esc(m.label) + '</span><span class="hub__m">' + esc(m.blurb) + '</span></a>';
    }).join('');
    var lib = todayPanel.slice(todayPanel.indexOf('<div class="tools">') + 19, todayPanel.lastIndexOf('</div>'));
    lib = """ + lib_filter + r""";
    var html =
      '<div class="wrap home2 home2--study">' +
        '<div class="home2__head"><p class="home2__eyebrow">""" + eyebrow + r"""</p><h1 class="home2__h">""" + h1 + r"""</h1></div>' +
        '<button type="button" class="home2__search" data-open-search><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>' + esc(t('search.placeholder')) + '</span></button>' +
      '</div>' +
      """ + ios + r"""newsStrip +
      '<div class="wrap home2 home2--study">' +
        '<section class="cont" aria-label="' + esc(contK) + '"><p class="cont__k">' + esc(contK) + '</p><h2 class="cont__t"><a href="#/c/' + focus.id + '/guide">' + esc(focus.short || focus.title) + '</a></h2>' +
          '<p class="cont__m">' + (ft.total ? ft.mastered + ' of ' + ft.total + ' cards and questions mastered · ' + (ft.total - ft.fresh) + ' started' : esc(focus.title)) + '</p>' +
          '<div class="cont__bar" aria-hidden="true"><span style="width:' + pct(ft.mastered, ft.total || 1) + '%"></span></div>' +
          '<a class="btn btn--solid cont__go" href="' + esc(contHref) + '">' + contBtn + '</a></section>' +
        '<div class="duo">' +
          '<a class="duo__card" href="#/review"><span class="duo__k">Today’s review</span><span class="duo__v"><b>' + s.due + '</b> due' + (s.newToday ? ' · <b>' + s.newToday + '</b> new' : '') + '</span></a>' +
          """ + second + r""" +
        '</div>' +
        '<h2 class="home2__label">In this chapter</h2><div class="hubs hubs--modes">' + tiles + '</div>' +
        '<h2 class="home2__label">Library and practice</h2><div class="swipe">' + lib + '</div>' +
        '<a class="home2__more" href="#/chapters">All chapters, your progress and how to study a chapter</a>' +
      '</div>';
"""
s = s[:a] + new_home + s[b:]
s = s.replace("    setView('home', html);\n", "    setView('home', html);\n    var osb = main.querySelector('[data-open-search]');\n    if (osb) osb.addEventListener('click', function () { if (window.openSearch) window.openSearch(); });\n", 1)
open(J, 'w').write(s)

# ---------- CSS ----------
st = open(STARTER_CSS).read()
block = st[st.index('/* ---------- Navigation (Dec 2026 refresh'):]
extra = kp[kp.index('extra = r"""') + 12: kp.index('"""', kp.index('extra = r"""') + 12)]
extra = extra.replace('/* Kaplan-specific parts of the refresh */\n@media (max-width:720px){.brand__long{display:none}}\n', '/* Study-app parts of the refresh (same as Kaplan) */\n')
extra += """.duo__week{display:flex;gap:3px;margin-top:4px}
.duo__week span{width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font:700 .62rem/1 var(--sans);border:1px solid var(--rule);color:var(--ink-3)}
.duo__week .is-done{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
.duo__week .is-today{border-color:var(--accent);color:var(--ink)}
"""
open(R + '/css/app.css', 'a').write('\n' + block + extra)
print('patched', APPK)
