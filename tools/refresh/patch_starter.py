"""Bring the isaymotion-app-design starter up to the 0.4.1 Ward Kit shell (Dec 2026 navigation refresh)."""
import re, shutil, sys
ST = sys.argv[1]            # .../assets/starter
WK = sys.argv[2]            # Ward Kit repo (source of js/skins.js and the patch helpers)

def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:90], s.count(a))
        s = s.replace(a, b)
    open(path, 'w').write(s)

# ---- 1. shared colour themes (js/skins.js) ----
shutil.copy(WK + '/js/skins.js', ST + '/js/skins.js')
edit(ST + '/js/app.js', [
 ("  applyTheme(getTheme());\n  (function () {",
  "  applyTheme(getTheme());\n  /* ===== Colour themes (js/skins.js, shared across the isaymotion apps) ===== */\n  if (window.Skins) Skins.init({ get: function () { return store.get('skin', 'app'); }, set: function (v) { if (v === 'app') store.del('skin'); else store.set('skin', v); } });\n  (function () {"),
 ("        segGroup('aboutTextSize', t('textsize.title'), sizes, String(store.get('textSize', '100'))) +\n",
  "        segGroup('aboutTextSize', t('textsize.title'), sizes, String(store.get('textSize', '100'))) +\n        (window.Skins ? Skins.pickerHTML(t('skin.title')) : '') +\n"),
 ("    else if (n === 'theme') setTheme(v);\n",
  "    else if (n === 'theme') setTheme(v);\n    else if (n === 'skin' && window.Skins) Skins.set(v);\n"),
 ("      }).join('') + '</div>';\n    }\n    function open()",
  "      }).join('') + '</div>' + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');\n    }\n    function open()"),
 ("    panel.addEventListener('change', function (e) {\n",
  "    panel.addEventListener('change', function (e) {\n      if (e.target.name === 'skin' && window.Skins) Skins.set(e.target.value);\n"),
])

# ---- 2. Display sheet, More-sheet extras, phone search overlay, crumb helper, icons (same code as Ward Kit 0.4.1) ----
src = open('/home/claude/patch_shell.py').read()
cut = src.index('# 4. Home')
helpers = src[:cut].replace("p = sys.argv[1]; s = open(p).read()", "p = ST + '/js/app.js'; s = open(p).read()")
exec(compile(helpers + "\nopen(p,'w').write(s)\n", 'helpers', 'exec'), {'ST': ST, 'sys': sys})

# icons + crumb helper
edit(ST + '/js/app.js', [
 ("    external: '", "    clock: '<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 7.5V12l3 2\"/>',\n    chevron: '<path d=\"M9 5l7 7-7 7\"/>',\n    back: '<path d=\"M15 5l-7 7 7 7\"/>',\n    external: '"),
])

# ---- 3. hub home ----
s = open(ST + '/js/app.js').read()
a = s.index("  VIEWS.home = function () {"); b = s.index("  VIEWS['whats-new'] = function () {")
s = s[:a] + r"""  /* Home: eyebrow + headline, search field, optional Resume card, hub tiles, one What's-new line.
     Resume: define window.RESUME = function () { return { href, title, meta } or null; } in your screens section
     (e.g. the last unfinished draft or chapter). Tile status line: give a NAV entry meta: 'text' or meta: function () { return 'text'; }.
     A NAV entry with soon: true renders as a dashed "coming" tile. */
  function crumb(href, label) { return '<p class="crumb"><a href="' + href + '">' + icon('back', 'crumb__ico') + esc(label) + '</a></p>'; }
  VIEWS.home = function () {
    var tiles = NAV.filter(function (n) { return n.tile !== false && n.href !== '#/'; });
    var latest = CHANGELOG[0], unseen = unseenNews().length;
    var resume = typeof window.RESUME === 'function' ? window.RESUME() : null;
    function meta(n) { var m = typeof n.meta === 'function' ? n.meta() : n.meta; return m ? '<span class="hub__m">' + esc(m) + '</span>' : ''; }
    return '<div class="wrap home2">' +
      '<div class="home2__head"><p class="home2__eyebrow">' + esc(META.tagline || '') + '</p><h1 class="home2__h">{{PURPOSE}}</h1></div>' +
      '<button type="button" class="home2__search" data-open-search><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>' + esc(t('search.placeholder')) + '</span></button>' +
      (resume ? '<a class="resume" href="' + esc(resume.href) + '"><span class="resume__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="resume__body"><span class="resume__k">' + esc(t('home.resume')) + '</span><span class="resume__t">' + esc(resume.title) + '</span>' + (resume.meta ? '<span class="resume__m">' + esc(resume.meta) + '</span>' : '') + '</span>' + icon('chevron', 'resume__go') + '</a>' : '') +
      (tiles.length
        ? '<div class="hubs">' + tiles.map(function (n) {
            return '<a class="hub' + (n.soon ? ' hub--soon' : '') + '" href="' + esc(n.href) + '">' + icon(n.soon ? 'clock' : n.icon, 'hub__ico') + '<span class="hub__t">' + esc(navLabel(n)) + '</span>' + meta(n) + '</a>';
          }).join('') + '</div>'
        : '<div class="empty"><h2>' + esc(t('home.emptyTitle')) + '</h2><p>' + esc(t('home.emptyText')) + '</p></div>') +
      (latest ? '<a class="home2__news" href="#/whats-new">' + (unseen ? '<span class="home2__dot" aria-hidden="true"></span>' : '') + '<span>' + esc(tf('home.newIn', { version: latest.version, title: latest.title })) + '</span><span class="home2__see">' + esc(t('home.see')) + '</span></a>' : '') +
    '</div>';
  };
  AFTER.home = function () {
    var b = document.querySelector('[data-open-search]');
    if (b) b.addEventListener('click', function () { if (window.openSearch) window.openSearch(); });
  };

""" + s[b:]
open(ST + '/js/app.js', 'w').write(s)

# ---- 4. strings ----
EN = """    'skin.title': 'Colour',
    'display.title': 'Display',
    'display.label': 'Display: text size, theme and colour',
    'display.done': 'Done',
    'menu.more': 'More',
    'search.cancel': 'Cancel',
    'more.display': 'Display',
    'more.backup': 'Back up your data',
    'home.resume': 'Resume',
    'home.newIn': 'New in {version}: {title}',
    'home.see': 'See',
"""
TL = """    'skin.title': 'Kulay',
    'display.title': 'Display',
    'display.label': 'Display: laki ng teksto, tema at kulay',
    'display.done': 'Tapos na',
    'menu.more': 'Iba pa',
    'search.cancel': 'Kanselahin',
    'more.display': 'Display',
    'more.backup': 'I-back up ang data',
    'home.resume': 'Ituloy',
    'home.newIn': 'Bago sa {version}: {title}',
    'home.see': 'Tingnan',
"""
s = open(ST + '/data/strings.js').read()
en_anchor = "    'textsize.title': 'Text size',\n"; tl_anchor = "    'textsize.title': 'Laki ng teksto',\n"
assert s.count(en_anchor) == 1 and s.count(tl_anchor) == 1
s = s.replace(en_anchor, en_anchor + EN).replace(tl_anchor, tl_anchor + TL)
open(ST + '/data/strings.js', 'w').write(s)

# ---- 5. index.html: search button + cancel, Aa label, tab bar, skins.js ----
s = open(ST + '/index.html').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a)); s = s.replace(a, b)
rep('''      <div id="suggest" class="suggest" role="listbox" hidden></div>
    </div>''', '''      <div id="suggest" class="suggest" role="listbox" hidden></div>
      <button type="button" class="search__cancel" id="search-cancel" data-i18n="search.cancel">Cancel</button>
    </div>
    <button type="button" class="icon-btn search-btn" id="search-btn" aria-label="Search" data-i18n-attr="aria-label:search.label;title:search.label" title="Search" aria-controls="q"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>''')
s = re.sub(r'aria-label="Text size" data-i18n-attr="aria-label:textsize\.title;title:textsize\.title" aria-expanded="false" aria-controls="textSizePanel" title="Text size"',
           'aria-label="Display: text size, theme and colour" data-i18n-attr="aria-label:display.label;title:display.label" aria-expanded="false" aria-controls="textSizePanel" title="Display: text size, theme and colour"', s)
assert 'aria-label:display.label' in s
a = s.index('<nav class="tabbar"'); a = s.rfind('<!--', 0, a); b = s.index('</nav>', a) + 6
s = s[:a] + '''<!-- Mobile bottom tab bar (shown <=1099px): Home, up to 3 of the app's main screens, then More (opens the menu sheet).
     Add each screen as <a href="#/x" data-tab="x"><span class="tabbar__ico"><svg …/></span><span>Label</span></a> between Home and More. -->
<nav class="tabbar" aria-label="Quick navigation" data-i18n-attr="aria-label:nav.quick">
  <a href="#/" data-tab="home"><span class="tabbar__ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg></span><span data-i18n="nav.home">Home</span></a>
  <!-- ===== app tabs here (up to 3) ===== -->
  <button type="button" id="tab-menu" data-tab="menu" aria-controls="sidenav" aria-expanded="false"><span class="tabbar__ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg><span class="badge" data-badge="news" hidden></span></span><span data-i18n="menu.more">More</span></button>
</nav>''' + s[b:]
rep('<script src="js/app.js"></script>', '<script src="js/skins.js"></script>\n<script src="js/app.js"></script>')
open(ST + '/index.html', 'w').write(s)

# ---- 6. CSS: same block as Ward Kit 0.4.1, tab bar column count follows the number of tabs ----
wk = open(WK + '/css/app.css').read()
block = wk[wk.index('/* ---------- Navigation refresh (0.4.1)'):]
block = block.replace('/* ---------- Navigation refresh (0.4.1): calm top bar, Display sheet, More sheet, hub home ---------- */',
                      '/* ---------- Navigation (Dec 2026 refresh, first shipped in Ward Kit 0.4.1): calm top bar, Display sheet, More sheet, hub home ---------- */')
block = block.replace('  .tabbar{grid-template-columns:repeat(5,1fr)}', '  .tabbar{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:1fr}')
open(ST + '/css/app.css', 'a').write('\n' + block)
print('starter patched')
