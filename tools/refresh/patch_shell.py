import sys
p = sys.argv[1]; s = open(p).read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a)); s = s.replace(a, b)

# 1. theme radios in the Display panel stay in sync
rep("var radios = document.querySelectorAll('input[name=\"theme\"]');   // the Theme segment on the About page",
    "var radios = document.querySelectorAll('input[name=\"theme\"],input[name=\"panelTheme\"]');   // Theme segments: About page and Display panel")

# 2. Display panel: text size + appearance + colour
rep("""      panel.setAttribute('aria-label', t('textsize.title'));
      panel.innerHTML = '<p class="text-size-panel__title">' + esc(t('textsize.title')) + '</p><div class="seg">' + TEXT_SIZES.map(function (z, i) {
        return '<label><input type="radio" name="textSize" value="' + z[0] + '"' + (cur === z[0] ? ' checked' : '') + '><span style="font-size:' + (0.82 + i * 0.1).toFixed(2) + 'rem">' + esc(t(z[1])) + '</span></label>';
      }).join('') + '</div>' + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');""",
"""      var th = document.documentElement.getAttribute('data-theme') || 'auto';
      panel.setAttribute('aria-label', t('display.title'));
      panel.innerHTML = '<div class="sheet__grip" aria-hidden="true"></div><div class="sheet__head"><h2 class="sheet__title">' + esc(t('display.title')) + '</h2><button type="button" class="btn sheet__done" data-close-panel>' + esc(t('display.done')) + '</button></div>' +
        '<p class="text-size-panel__title">' + esc(t('textsize.title')) + '</p><div class="seg">' + TEXT_SIZES.map(function (z, i) {
        return '<label><input type="radio" name="textSize" value="' + z[0] + '"' + (cur === z[0] ? ' checked' : '') + '><span style="font-size:' + (0.82 + i * 0.1).toFixed(2) + 'rem">' + esc(t(z[1])) + '</span></label>';
      }).join('') + '</div>' +
        '<p class="text-size-panel__title">' + esc(t('theme.title')) + '</p><div class="seg">' + ['auto', 'light', 'dark'].map(function (m) {
        return '<label><input type="radio" name="panelTheme" value="' + m + '"' + (th === m ? ' checked' : '') + '><span>' + esc(t('theme.' + m)) + '</span></label>';
      }).join('') + '</div>' + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');""")
rep("""      if (e.target.name === 'skin' && window.Skins) Skins.set(e.target.value);
      if (e.target.name === 'textSize')""", """      if (e.target.name === 'skin' && window.Skins) Skins.set(e.target.value);
      if (e.target.name === 'panelTheme') setTheme(e.target.value);
      if (e.target.name === 'textSize')""")
rep("""    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });""",
"""    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });
    panel.addEventListener('click', function (e) { if (e.target.closest('[data-close-panel]')) { close(); btn.focus(); } });
    window.openDisplayPanel = function () { setTimeout(open, 0); };""")

# 3. More sheet extras
rep("""    document.getElementById('sidenav-body').innerHTML = html;""",
"""    html += '<div class="nav-group nav-group--more"><ul>' +
      '<li><button type="button" class="nav-item" data-more="display"><span class="nav-item__aa" aria-hidden="true">A<small>A</small></span><span>' + esc(t('more.display')) + '</span></button></li>' +
      '<li><button type="button" class="nav-item" data-more="backup"><svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0l-4-4m4 4l4-4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(t('more.backup')) + '</span></button></li>' +
      '</ul></div>';
    document.getElementById('sidenav-body').innerHTML = html;""")
rep("""  sidenav.addEventListener('click', function (e) { var a = e.target.closest('a');""",
"""  sidenav.addEventListener('click', function (e) {
    var m = e.target.closest('[data-more]');
    if (!m) return;
    closeDrawer();
    if (m.getAttribute('data-more') === 'display' && window.openDisplayPanel) window.openDisplayPanel();
    if (m.getAttribute('data-more') === 'backup') { var bk = document.getElementById('backup'); if (bk) bk.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  sidenav.addEventListener('click', function (e) { var a = e.target.closest('a');""")

# phone search overlay
rep("""  suggestBox.addEventListener('mousedown', function (e) { e.preventDefault(); });""",
"""  suggestBox.addEventListener('mousedown', function (e) { e.preventDefault(); });
  /* Phones: the search field lives behind the top bar's search icon and opens full screen */
  function isPhone() { return window.matchMedia('(max-width: 720px)').matches; }
  function openSearch() { document.body.classList.add('search-open'); qInput.focus(); if (qInput.value.trim()) openSuggest(qInput.value); }
  function closeSearch() { document.body.classList.remove('search-open'); closeSuggest(); }
  window.openSearch = function () { if (isPhone()) openSearch(); else { qInput.focus(); qInput.select(); } };
  var searchBtn = document.getElementById('search-btn'), searchCancel = document.getElementById('search-cancel');
  if (searchBtn) searchBtn.addEventListener('click', function () { openSearch(); });
  if (searchCancel) searchCancel.addEventListener('click', function () { qInput.value = ''; closeSearch(); if (searchBtn) searchBtn.focus(); });
  qInput.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('search-open')) closeSearch(); });
  window.addEventListener('hashchange', function () { if (document.body.classList.contains('search-open')) closeSearch(); });""")
rep("""!(e.target.matches && e.target.matches('input, textarea, select'))) { e.preventDefault(); qInput.focus(); qInput.select(); }""",
"""!(e.target.matches && e.target.matches('input, textarea, select'))) { e.preventDefault(); window.openSearch(); qInput.select(); }""")

# 4. Home
a = s.index("  VIEWS.home = function () {"); b = s.index("  VIEWS['whats-new'] = function () {")
s = s[:a] + r"""  VIEWS.home = function () {
    var scs = window.SCALES || [], latest = CHANGELOG[0], unseen = unseenNews().length;
    var resume = null;
    scs.forEach(function (sc) {
      if (resume || !sc.items) return;
      var d = store.get(draftKey(sc.id), null);
      if (!d || typeof d !== 'object') return;
      var ev = evaluate(sc, d);
      if (ev.answered) resume = { href: '#/scales/' + sc.id, title: sc.name, meta: ev.answered + ' of ' + ev.need + ' rated' };
    });
    if (!resume) {
      var dd = store.get('discharge.draft', null);
      if (dd && Object.keys(dd).length) { var c = dcCount(dd); resume = { href: '#/discharge', title: 'Discharge checklist', meta: (c.done + c.na) + ' of ' + c.total + ' ticked' }; }
    }
    var label = store.get('scales.lastLabel', '');
    var savedN = getResults().length, dcN = dcSaved().length;
    function tile(href, ico, title, meta) {
      return '<a class="hub" href="' + href + '">' + icon(ico, 'hub__ico') + '<span class="hub__t">' + esc(title) + '</span><span class="hub__m">' + esc(meta) + '</span></a>';
    }
    var coming = Object.keys(COMING).map(function (k) { return COMING[k].title.replace(' protocols', ''); }).join(' · ');
    return '<div class="wrap home2">' +
      '<div class="home2__head"><p class="home2__eyebrow">Psychiatry · ' + esc((window.HOSPITAL || {}).shortName || 'MMWGH') + '</p><h1 class="home2__h">What do you need on the ward?</h1></div>' +
      '<button type="button" class="home2__search" data-open-search><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Scales, MH Act situations, checklist…</span></button>' +
      (resume ? '<a class="resume" href="' + resume.href + '"><span class="resume__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="resume__body"><span class="resume__k">Resume</span><span class="resume__t">' + esc(resume.title) + (label ? ' · ' + esc(label) : '') + '</span><span class="resume__m">' + esc(resume.meta) + ' · draft on this device</span></span>' + icon('chevron', 'resume__go') + '</a>' : '') +
      '<div class="hubs">' +
        tile('#/legal', 'gavel', 'Legal', SITS.length + ' situations · MH Act') +
        tile('#/scales', 'gauge', 'Scales', scs.filter(function (x) { return x.items; }).length + ' scales' + (savedN ? ' · ' + savedN + ' saved' : '')) +
        tile('#/discharge', 'door', 'Discharge', dcItems().length + '-item checklist' + (dcN ? ' · ' + dcN + ' saved' : '')) +
        '<a class="hub hub--soon" href="#/protocols">' + icon('clock', 'hub__ico') + '<span class="hub__t">' + esc(coming) + '</span><span class="hub__m">Coming January 2027</span></a>' +
      '</div>' +
      (latest ? '<a class="home2__news" href="#/whats-new">' + (unseen ? '<span class="home2__dot" aria-hidden="true"></span>' : '') + '<span>New in ' + esc(latest.version) + ': ' + esc(latest.title) + '</span><span class="home2__see">See</span></a>' : '') +
    '</div>';
  };
  AFTER.home = function () {
    var b = document.querySelector('[data-open-search]');
    if (b) b.addEventListener('click', function () { if (window.openSearch) window.openSearch(); });
  };

""" + s[b:]

# 5. crumbs -> parent link
for old, new in [("""<p class="crumb"><a href="#/legal">Legal</a> / ' + esc(s.title) + '</p>""", """' + crumb('#/legal', 'Legal') + '"""),
                 ("""<p class="crumb"><a href="#/legal">Legal</a> / Pocket card</p>""", """' + crumb('#/legal', 'Legal') + '"""),
                 ("""<p class="crumb"><a href="#/scales">Scales</a> / ' + esc(sc.name) + '</p>""", """' + crumb('#/scales', 'Scales') + '"""),
                 ("""<p class="crumb"><a href="#/scales">Scales</a> / Saved results</p>""", """' + crumb('#/scales', 'Scales') + '""")]:
    rep(old, new)
rep("  function scaleById(id) {", "  function crumb(href, label) { return '<p class=\"crumb\"><a href=\"' + href + '\">' + icon('back', 'crumb__ico') + esc(label) + '</a></p>'; }\n  function scaleById(id) {")

# 6. icons used above
rep("""    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'""",
"""    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>'""")

# 7. 2x2 answer grid when every option label is short
rep("""          '<div class="opts">' + it.opts.map(function (o) {""",
"""          '<div class="opts' + (it.opts.length <= 6 && it.opts.every(function (o) { return String(o[1] || '').length <= 26; }) ? ' opts--grid' : '') + '">' + it.opts.map(function (o) {""")
open(p, 'w').write(s)
print('patched', p)
