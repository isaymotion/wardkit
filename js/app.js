/* Ward Kit - app shell: router, menu, search, theme, text size, language, backup, What's new.
   Plain ES5 in one IIFE, no build step. To add a screen: add one entry to VIEWS and one to NAV
   (see "APP VIEWS" below). Patterns come from the isaymotion Companion apps (Stahl / DSMVapp),
   MSEtrainer and sheatrainer. */
(function () {
  'use strict';

  /* ===== Storage (try/catch so the app works with storage blocked) ===== */
  var PREFIX = 'wardkit:v1:';
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(PREFIX + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ }
    },
    del: function (k) { try { localStorage.removeItem(PREFIX + k); } catch (e) {} }
  };

  /* ===== Key migration (for restyled apps whose storage PREFIX changed, so saved progress survives).
     map = { 'old:prefix:': 'sub-prefix' | function (rest, oldKey) { return 'new-suffix'; } }.
     Every localStorage key starting with an old prefix is copied under PREFIX, then the old key is removed.
     A string value is put in front of the rest of the key ('' just swaps the prefix); a function returns the new
     suffix (a falsy result skips that key). An existing key under PREFIX is never overwritten. ===== */
  function migrateKeys(map) {
    try {
      if (!map || typeof map !== 'object') return;
      var keys = [], i;
      for (i = 0; i < localStorage.length; i++) { var k0 = localStorage.key(i); if (k0) keys.push(k0); }
      Object.keys(map).forEach(function (oldP) {
        if (!oldP) return;
        var to = map[oldP], growing = PREFIX.indexOf(oldP) === 0;   // new prefix extends the old one: do not re-migrate
        keys.forEach(function (k) {
          if (k.indexOf(oldP) !== 0) return;
          if (growing && k.indexOf(PREFIX) === 0) return;
          var rest = k.slice(oldP.length), suffix = typeof to === 'function' ? to(rest, k) : (typeof to === 'string' ? to + rest : null);
          if (typeof suffix !== 'string' || !suffix) return;
          var nk = PREFIX + suffix;
          if (nk === k) return;
          try {
            if (localStorage.getItem(nk) == null) localStorage.setItem(nk, localStorage.getItem(k));
            localStorage.removeItem(k);
          } catch (e) { /* leave the old key in place */ }
        });
      });
    } catch (e) { /* storage unavailable */ }
  }
  if (window.MIGRATE_KEYS) migrateKeys(window.MIGRATE_KEYS);

  var META = window.APP_META || {};
  var CHANGELOG = window.APP_CHANGELOG || [];
  var ATTRIBUTION = META.attribution || '';
  var APP_NAME = META.name || document.title;
  var APP_LINKS = window.APP_LINKS || [];

  /* ===== Language: 'en' (default) or 'tl' (Tagalog). Shell UI strings live in data/strings.js. ===== */
  var STRINGS = window.STRINGS || {};
  var lang = store.get('lang', 'en') === 'tl' ? 'tl' : 'en';
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function t(key) {
    var s = STRINGS[lang] && has(STRINGS[lang], key) ? STRINGS[lang][key] : null;
    if (typeof s !== 'string' || !s) s = STRINGS.en && has(STRINGS.en, key) ? STRINGS.en[key] : null;
    return typeof s === 'string' && s ? s : key;
  }
  function tf(key, vars) { return t(key).replace(/\{(\w+)\}/g, function (m, k) { return vars && has(vars, k) ? String(vars[k]) : m; }); }
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[\[(.+?)\]\]/g, '<kbd>$1</kbd>'); }   // **bold** and [[key]] in strings
  function locale() { return lang === 'tl' ? 'fil' : undefined; }

  /* ===== Helpers ===== */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
    if (!m) return String(iso);
    return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(locale(), { month: 'long', day: 'numeric', year: 'numeric' });
  }

  var main = document.getElementById('main');
  var sidenav = document.getElementById('sidenav');
  var backdrop = document.getElementById('nav-backdrop');
  var menuBtn = document.getElementById('menu-btn');
  var tabMenu = document.getElementById('tab-menu');
  var qInput = document.getElementById('q');
  var suggestBox = document.getElementById('suggest');

  /* ===== Icons (inline SVG, 24x24, stroke = currentColor). NAV items refer to these by key. ===== */
  var ICONS = {
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8M12 16.8v.2"/>',
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    news: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h6M9 16h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    gavel: '<path d="M12 3v18M5 21h14M6 7h12M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z"/>',
    gauge: '<path d="M4 17a8 8 0 1 1 16 0M12 17l4-5M4 17h2M18 17h2M12 9V7"/>',
    pill: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)"/><path d="M9.4 8.3l5.2 7.4"/>',
    alert: '<path d="M12 4l9 16H3zM12 10v4M12 17v.5"/>',
    map: '<path d="M9 4l-5 2v14l5-2 6 2 5-2V4l-5 2zM9 4v14M15 6v14"/>',
    door: '<path d="M5 21V4h10v17M15 8h4v13M3 21h18M11 13v.5"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    screen: '<path d="M3 4.5h18M4.5 4.5V15h15V4.5M12 15v3M8 20.5l4-2.5 4 2.5"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || 'nav-ico') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || ICONS.star) + '</svg>';
  }

  /* ===== NAV: one entry per screen. Builds the sidenav (grouped by `group`) and the home tiles.
     {label, href, icon, group}  Optional: tile:false (keep off the home grid), badge:'news' (unseen What's new count),
     tkey:'nav.x' (label comes from data/strings.js). The "Other apps" group is added after these from window.APP_LINKS. ===== */
  var NAV = [
    { label: 'Home', tkey: 'nav.home', href: '#/', icon: 'home', group: 'Start', tile: false },
    { label: 'Legal', href: '#/legal', icon: 'gavel', group: 'Screens' },
    { label: 'Scales', href: '#/scales', icon: 'gauge', group: 'Screens' },
    { label: 'Meds', href: '#/meds', icon: 'pill', group: 'Screens' },
    { label: 'ACIU/ER protocols', href: '#/protocols', icon: 'alert', group: 'Screens' },
    { label: 'Present', href: '#/present', icon: 'screen', group: 'Screens' },
    { label: 'By post', href: '#/posts', icon: 'map', group: 'Screens' },
    { label: 'Discharge and social needs', href: '#/discharge', icon: 'door', group: 'Screens' },
    { label: 'Referrals and endorsement', href: '#/refer', icon: 'users', group: 'Screens' },
    /* ===== add your screens' NAV entries here, e.g. { label: 'Birthdays', href: '#/birthdays', icon: 'calendar', group: 'Screens' }, ===== */
    { label: 'How to Use', href: '#/how-to-use', icon: 'help', group: 'App', tile: false },
    { label: 'What’s new', tkey: 'nav.whatsNew', href: '#/whats-new', icon: 'news', group: 'App', tile: false, badge: 'news' },
    { label: 'About', tkey: 'nav.about', href: '#/about', icon: 'info', group: 'App', tile: false }
  ];
  var NAV_GROUPS = { Start: 'nav.start', Screens: 'nav.screens', App: 'nav.app' };   // group name -> strings key
  function navLabel(n) { return n.tkey ? t(n.tkey) : n.label; }

  /* ===== Search index: fill with {title, text, href, kind}. Rebuild it from your own data if you like.
     The shell's own entries (What's new, About) are added by shellIndex() so they follow the language. ===== */
  var SEARCH_INDEX = [
    /* { title: 'Example', text: 'Words people might search for.', href: '#/example', kind: 'Screen' } */
  ];
  function shellIndex() {
    return [
      { title: t('nav.whatsNew'), text: t('search.newsText'), href: '#/whats-new', kind: t('nav.app') },
      { title: t('nav.about'), text: t('search.aboutText'), href: '#/about', kind: t('nav.app') }
    ];
  }

  /* ===== Theme: auto (match device) / light / dark. No data-theme attribute = match device. ===== */
  var THEME_ICONS = {
    auto: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
    dark: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    light: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  var darkMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function getTheme() {
    var cur = store.get('theme', 'auto');
    return cur === 'light' || cur === 'dark' ? cur : 'auto';
  }
  function applyTheme(mode) {
    var root = document.documentElement;
    if (mode === 'light' || mode === 'dark') root.setAttribute('data-theme', mode); else root.removeAttribute('data-theme');
    var dark = mode === 'dark' || (mode !== 'light' && darkMQ && darkMQ.matches);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0E1D20' : '#1C606E');
    var btn = document.getElementById('theme-btn');
    if (btn) {
      var label = tf('theme.label', { name: t('theme.' + mode) });
      btn.innerHTML = THEME_ICONS[mode];
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }
    var opts = document.querySelectorAll('[data-theme-opt]');
    for (var i = 0; i < opts.length; i++) opts[i].setAttribute('aria-pressed', opts[i].getAttribute('data-theme-opt') === mode ? 'true' : 'false');
    var radios = document.querySelectorAll('input[name="theme"],input[name="panelTheme"]');   // Theme segments: About page and Display panel
    for (var j = 0; j < radios.length; j++) radios[j].checked = radios[j].value === mode;
  }
  function setTheme(mode) {
    if (mode !== 'light' && mode !== 'dark') mode = 'auto';
    if (mode === 'auto') store.del('theme'); else store.set('theme', mode);
    applyTheme(mode);
  }
  applyTheme(getTheme());
  /* ===== Colour themes (js/skins.js, shared across the isaymotion apps) ===== */
  if (window.Skins) Skins.init({ get: function () { return store.get('skin', 'app'); }, set: function (v) { if (v === 'app') store.del('skin'); else store.set('skin', v); } });
  (function () {
    var btn = document.getElementById('theme-btn');
    if (btn) btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'auto';
      setTheme({ auto: 'light', light: 'dark', dark: 'auto' }[cur]);
    });
    function onDeviceChange() { applyTheme(document.documentElement.getAttribute('data-theme') || 'auto'); }
    if (darkMQ) { if (darkMQ.addEventListener) darkMQ.addEventListener('change', onDeviceChange); else if (darkMQ.addListener) darkMQ.addListener(onDeviceChange); }
  })();

  /* ===== Header height -> --top ===== */
  function headerH() { var t = document.querySelector('.topbar'); return t ? t.offsetHeight : 64; }
  function setTopVar() { document.documentElement.style.setProperty('--top', headerH() + 'px'); }
  window.addEventListener('resize', setTopVar);
  setTopVar();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setTopVar);

  /* ===== Text size (Aa panel) ===== */
  var TEXT_SIZES = [['90', 'textsize.smaller'], ['100', 'textsize.default'], ['112.5', 'textsize.larger'], ['125', 'textsize.largest']];   // [value, strings key]
  function syncSizeRadios(v) {   // the text-size segment on the About page
    var radios = document.querySelectorAll('input[name="aboutTextSize"]');
    for (var i = 0; i < radios.length; i++) radios[i].checked = radios[i].value === v;
  }
  function applyTextSize(v) {
    var ok = TEXT_SIZES.some(function (z) { return z[0] === v; });
    document.documentElement.style.fontSize = ok && v !== '100' ? v + '%' : '';
    setTopVar();
  }
  (function () {
    var btn = document.getElementById('textSizeBtn');
    if (!btn) return;
    var panel = document.createElement('div');
    panel.className = 'text-size-panel'; panel.id = 'textSizePanel'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', t('textsize.title'));
    document.body.appendChild(panel);
    function build() {
      var cur = String(store.get('textSize', '100'));
      var th = document.documentElement.getAttribute('data-theme') || 'auto';
      panel.setAttribute('aria-label', t('display.title'));
      panel.innerHTML = '<div class="sheet__grip" aria-hidden="true"></div><div class="sheet__head"><h2 class="sheet__title">' + esc(t('display.title')) + '</h2><button type="button" class="btn sheet__done" data-close-panel>' + esc(t('display.done')) + '</button></div>' +
        '<p class="text-size-panel__title">' + esc(t('textsize.title')) + '</p><div class="seg">' + TEXT_SIZES.map(function (z, i) {
        return '<label><input type="radio" name="textSize" value="' + z[0] + '"' + (cur === z[0] ? ' checked' : '') + '><span style="font-size:' + (0.82 + i * 0.1).toFixed(2) + 'rem">' + esc(t(z[1])) + '</span></label>';
      }).join('') + '</div>' +
        '<p class="text-size-panel__title">' + esc(t('theme.title')) + '</p><div class="seg">' + ['auto', 'light', 'dark'].map(function (m) {
        return '<label><input type="radio" name="panelTheme" value="' + m + '"' + (th === m ? ' checked' : '') + '><span>' + esc(t('theme.' + m)) + '</span></label>';
      }).join('') + '</div>' + (window.Skins ? Skins.pickerHTML(t('skin.title')) : '');
    }
    function open() { build(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); var f = panel.querySelector('input:checked'); if (f) f.focus(); }
    function close() { if (panel.hidden) return; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) open(); else close(); });
    panel.addEventListener('click', function (e) { if (e.target.closest('[data-close-panel]')) { close(); btn.focus(); } });
    window.openDisplayPanel = function () { setTimeout(open, 0); };
    panel.addEventListener('change', function (e) {
      if (e.target.name === 'skin' && window.Skins) Skins.set(e.target.value);
      if (e.target.name === 'panelTheme') setTheme(e.target.value);
      if (e.target.name === 'textSize') { store.set('textSize', e.target.value); applyTextSize(e.target.value); syncSizeRadios(e.target.value); }
    });
    document.addEventListener('click', function (e) { if (!panel.hidden && !panel.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { close(); btn.focus(); } });
    window.addEventListener('hashchange', close);
  })();

  /* ===== In-app back/forward buttons (index-stamped history) ===== */
  var HIST_KEY = PREFIX + 'hist';
  var hist = (function () { try { return JSON.parse(sessionStorage.getItem(HIST_KEY)) || { cur: 0, max: 0 }; } catch (e) { return { cur: 0, max: 0 }; } })();
  function saveHist() { try { sessionStorage.setItem(HIST_KEY, JSON.stringify(hist)); } catch (e) {} }
  function stamp(i) { try { history.replaceState({ spIdx: i }, ''); } catch (e) {} }
  function syncHist() {
    var st = history.state;
    if (st && typeof st.spIdx === 'number') {
      hist.cur = st.spIdx;
      if (hist.cur > hist.max) hist.max = hist.cur;
    } else {
      hist.cur = hist.cur + 1;     // a new page: anything that was ahead is discarded
      hist.max = hist.cur;
      stamp(hist.cur);
    }
    saveHist(); paintHist();
  }
  function paintHist() {
    var b = document.getElementById('nav-back'), f = document.getElementById('nav-fwd');
    if (b) b.disabled = hist.cur <= 0;
    if (f) f.disabled = hist.cur >= hist.max;
  }
  (function initHist() {
    var st = history.state;
    if (st && typeof st.spIdx === 'number') { hist.cur = st.spIdx; if (hist.max < hist.cur) hist.max = hist.cur; }
    else { hist = { cur: 0, max: 0 }; stamp(0); }
    saveHist(); paintHist();
    var b = document.getElementById('nav-back'), f = document.getElementById('nav-fwd');
    if (b) b.addEventListener('click', function () { if (!b.disabled) history.back(); });
    if (f) f.addEventListener('click', function () { if (!f.disabled) history.forward(); });
  })();

  /* Alt+Left / Alt+Right (ignores typing in fields and other modifiers) */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    if (e.altKey && !typing && !e.ctrlKey && !e.metaKey && !e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      if (e.key === 'ArrowLeft') history.back(); else history.forward();
    }
  });

  /* ===== Scroll restoration (only on back/forward, not on ordinary link clicks) ===== */
  var scrollMemo = {}, scrollKey = location.hash || '#/', fromHistory = false, scrollPending = false;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('scroll', function () {
    if (scrollPending) return;
    scrollPending = true;
    setTimeout(function () { scrollPending = false; scrollMemo[scrollKey] = window.scrollY; }, 120);
  }, { passive: true });
  window.addEventListener('popstate', function (e) { fromHistory = !!(e.state && typeof e.state.spIdx === 'number'); });

  /* ===== Menu: docked sidebar on desktop, drawer on phones/tablets ===== */
  function isDrawerMode() { return window.matchMedia('(max-width: 1099px)').matches; }
  function setMenuExpanded(v) { [menuBtn, tabMenu].forEach(function (b) { if (b) b.setAttribute('aria-expanded', v ? 'true' : 'false'); }); }
  function openDrawer() {
    if (!isDrawerMode()) return;
    document.body.classList.add('drawer-open');
    backdrop.hidden = false;
    setMenuExpanded(true);
    var target = sidenav.querySelector('.sidenav__close');
    setTimeout(function () { if (target) target.focus(); }, 60);
  }
  function closeDrawer() {
    if (!document.body.classList.contains('drawer-open')) return;
    document.body.classList.remove('drawer-open');
    backdrop.hidden = true;
    setMenuExpanded(false);
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { openDrawer(); });
  if (tabMenu) tabMenu.addEventListener('click', function () { if (document.body.classList.contains('drawer-open')) closeDrawer(); else openDrawer(); });
  document.getElementById('nav-close').addEventListener('click', function () { closeDrawer(); if (menuBtn) menuBtn.focus(); });
  backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) { closeDrawer(); if (menuBtn) menuBtn.focus(); } });
  sidenav.addEventListener('click', function (e) {
    var m = e.target.closest('[data-more]');
    if (!m) return;
    closeDrawer();
    if (m.getAttribute('data-more') === 'display' && window.openDisplayPanel) window.openDisplayPanel();
    if (m.getAttribute('data-more') === 'backup') { var bk = document.getElementById('backup'); if (bk) bk.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  sidenav.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === location.hash) closeDrawer(); });
  /* ---------- Sidebar button: three views on iPad and desktop ----------
     Wide screens (sidebar docked, 1100px and up): sidebar shown -> sidebar hidden -> full screen -> shown.
     Tablets (721-1099px, where the sidebar is a drawer): normal -> full screen -> normal.
     Full screen hides the top bar, sidebar, bottom tabs and chapter contents rail so only the page shows.
     A small floating button in the top-right corner (or Esc) brings everything back, out of the way of
     the page's own buttons. Full screen is never remembered across reloads: the app
     always opens with its navigation in place. */
  var viewRoot = document.documentElement;
  var collapseBtn = document.getElementById('collapse-btn');
  var wideNav = window.matchMedia('(min-width: 1100px)');
  var ICON_PANEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9.5 5v14" stroke="currentColor" stroke-width="2"/></svg>';
  var ICON_EXPAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SHRINK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var focusExit = document.createElement('button');
  focusExit.type = 'button'; focusExit.className = 'focus-exit'; focusExit.id = 'focus-exit'; focusExit.hidden = true;
  focusExit.innerHTML = ICON_SHRINK;
  document.body.appendChild(focusExit);
  var collapsedBeforeFocus = false, focusIdle = null;
  function inFocus() { return viewRoot.classList.contains('focus-mode'); }
  function nextView() {
    if (inFocus()) return 'show';
    if (wideNav.matches && !viewRoot.classList.contains('nav-collapsed')) return 'hide';
    return 'focus';
  }
  function labelCollapse() {
    var n = nextView(), key = n === 'hide' ? 'sidebar.hide' : n === 'focus' ? 'sidebar.focus' : 'sidebar.show';
    collapseBtn.setAttribute('aria-label', t(key));
    collapseBtn.setAttribute('title', t(key));
    collapseBtn.setAttribute('aria-expanded', String(!viewRoot.classList.contains('nav-collapsed') && !inFocus()));
    collapseBtn.innerHTML = n === 'hide' ? ICON_PANEL : ICON_EXPAND;
    focusExit.setAttribute('aria-label', t('focus.exit'));
    focusExit.setAttribute('title', t('focus.exit') + ' (Esc)');
  }
  function topPx() { return parseFloat(viewRoot.style.getPropertyValue('--top')) || 0; }
  /* Keep the line you were reading in the same place while the bars come and go. */
  function keepPlace(change) {
    var main = document.getElementById('main') || document.body, el = null, before = 0, gap = 0;
    if (window.scrollY > 0) {
      var r = main.getBoundingClientRect(), y0 = topPx();
      el = document.elementFromPoint(Math.min(Math.max(r.left + r.width / 2, 1), window.innerWidth - 1), y0 + 12);
      if (el && el.closest('.topbar, .sidenav, .focus-exit, .tabbar')) el = null;
      if (el) { before = el.getBoundingClientRect().top; gap = before - y0; }
    }
    change();
    if (el && el.isConnected) {
      var diff = el.getBoundingClientRect().top - (topPx() + gap);
      if (Math.abs(diff) > 1) window.scrollTo({ top: window.scrollY + diff, behavior: 'instant' });
    }
  }
  var standaloneApp = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function enterBrowserFullscreen() {   // also hides the browser's own bars where the browser allows it
    if (standaloneApp || fsElement()) return;
    var go = viewRoot.requestFullscreen || viewRoot.webkitRequestFullscreen;
    if (!go) return;
    try { var p = go.call(viewRoot); if (p && p.catch) p.catch(function () {}); } catch (e) { /* not allowed here: in-app full screen still works */ }
  }
  function leaveBrowserFullscreen() {
    if (!fsElement()) return;
    var stop = document.exitFullscreen || document.webkitExitFullscreen;
    try { var p = stop.call(document); if (p && p.catch) p.catch(function () {}); } catch (e) { /* already left */ }
  }
  function wakeExit() {
    if (!inFocus()) return;
    focusExit.classList.remove('is-idle');
    clearTimeout(focusIdle);
    focusIdle = setTimeout(function () { focusExit.classList.add('is-idle'); }, 2500);
  }
  function setNavView(v) {
    keepPlace(function () {
      if (v === 'focus') {
        if (document.body.classList.contains('drawer-open') && typeof closeDrawer === 'function') closeDrawer();
        collapsedBeforeFocus = viewRoot.classList.contains('nav-collapsed');
        viewRoot.classList.add('focus-mode', 'nav-collapsed');
        focusExit.hidden = false;
      } else {
        var collapsed = v === 'hidden' || (v === 'restore' && collapsedBeforeFocus);
        viewRoot.classList.remove('focus-mode');
        viewRoot.classList.toggle('nav-collapsed', collapsed);
        store.set('navCollapsed', collapsed);
        focusExit.hidden = true;
        focusExit.classList.remove('is-idle');
      }
      setTopVar();
    });
    if (v === 'focus') { enterBrowserFullscreen(); wakeExit(); } else leaveBrowserFullscreen();
    labelCollapse();
  }
  /* Leaving full screen: back to "sidebar shown" on wide screens (end of the cycle); elsewhere, as it was. */
  function exitFocus() { setNavView(wideNav.matches ? 'shown' : 'restore'); }
  collapseBtn.addEventListener('click', function () {
    var n = nextView();
    setNavView(n === 'hide' ? 'hidden' : n === 'focus' ? 'focus' : 'shown');
  });
  focusExit.addEventListener('click', function () { exitFocus(); collapseBtn.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !inFocus() || document.body.matches('.drawer-open, .presenting, .is-teaching') || document.querySelector('dialog[open]')) return;
    exitFocus(); collapseBtn.focus();
  });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (!fsElement() && inFocus()) exitFocus(); });   // browser's own Esc / X
  });
  ['mousemove', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, wakeExit, { passive: true }); });
  if (wideNav.addEventListener) wideNav.addEventListener('change', labelCollapse); else if (wideNav.addListener) wideNav.addListener(labelCollapse);
  labelCollapse();
  /* Keyboard: Ctrl/Cmd+\ presses the sidebar button (shown -> hidden -> full screen -> shown). */
  document.addEventListener('keydown', function (e) {
    if (e.key !== '\\' || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (inFocus()) { e.preventDefault(); exitFocus(); }
    else if (collapseBtn.offsetParent !== null) { e.preventDefault(); collapseBtn.click(); }
  });

  /* APP_LINKS minus this app's own entry (matched on the repo slug at the end of the URL). Menu only: never tiles, search or tabs. */
  function otherApps() {
    if (!window.SHOW_OTHER_APPS) return [];   // off until she is ready to interlink the apps (data/app-meta.js)
    var me = String(META.repo || '').toLowerCase();
    return APP_LINKS.filter(function (a) {
      if (!a || !a.name || !/^https?:\/\//i.test(String(a.href || ''))) return false;
      var slug = String(a.href).replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop().toLowerCase();
      return !me || slug !== me;
    });
  }
  function currentKey() { var p = parts(); return p.length ? p[0] : 'home'; }
  function buildNav() {
    var cur = location.hash || '#/';
    if (cur === '#') cur = '#/';
    var groups = [], byName = {};
    NAV.forEach(function (n) {
      var g = n.group || 'Menu';
      if (!byName[g]) { byName[g] = { label: g, items: [] }; groups.push(byName[g]); }
      byName[g].items.push(n);
    });
    var html = groups.map(function (g) {
      return '<div class="nav-group"><div class="nav-label">' + esc(NAV_GROUPS[g.label] ? t(NAV_GROUPS[g.label]) : g.label) + '</div><ul>' + g.items.map(function (n) {
        var active = n.href === cur;
        return '<li><a class="nav-item' + (active ? ' is-active' : '') + '" href="' + esc(n.href) + '"' + (active ? ' aria-current="page"' : '') + '>' + icon(n.icon) + '<span>' + esc(navLabel(n)) + '</span>' +
          (n.badge ? '<span class="badge" data-badge="' + esc(n.badge) + '" hidden></span>' : '') + '</a></li>';
      }).join('') + '</ul></div>';
    }).join('');
    var others = otherApps();
    if (others.length) {
      html += '<div class="nav-group"><div class="nav-label">' + esc(t('nav.otherApps')) + '</div><ul>' + others.map(function (a) {
        return '<li><a class="nav-item" href="' + esc(a.href) + '" target="_blank" rel="noopener">' + icon('external') + '<span>' + esc(a.name) + '</span><span class="sr-only"> ' + esc(t('nav.newTab')) + '</span></a></li>';
      }).join('') + '</ul></div>';
    }
    html += '<div class="nav-group nav-group--more"><ul>' +
      '<li><button type="button" class="nav-item" data-more="display"><span class="nav-item__aa" aria-hidden="true">A<small>A</small></span><span>' + esc(t('more.display')) + '</span></button></li>' +
      '<li><button type="button" class="nav-item" data-more="backup"><svg class="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0l-4-4m4 4l4-4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + esc(t('more.backup')) + '</span></button></li>' +
      '</ul></div>';
    document.getElementById('sidenav-body').innerHTML = html;
    var tabs = document.querySelectorAll('.tabbar [data-tab]');
    var key = currentKey();
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-tab') === key;
      if (tabs[i].tagName === 'A') { tabs[i].classList.toggle('is-active', on); if (on) tabs[i].setAttribute('aria-current', 'page'); else tabs[i].removeAttribute('aria-current'); }
    }
  }

  /* ===== What's new: unseen badge keyed on the version string ===== */
  function latestNewsVersion() { return CHANGELOG.length ? String(CHANGELOG[0].version) : ''; }
  function seenNewsVersion() {
    var s = store.get('seenNews', null);
    if (s == null) { s = latestNewsVersion(); store.set('seenNews', s); }   // brand-new visitors start up to date
    return s;
  }
  function unseenNews() {
    var seen = seenNewsVersion(), out = [];
    for (var i = 0; i < CHANGELOG.length; i++) {
      if (String(CHANGELOG[i].version) === seen) return out;
      out.push(CHANGELOG[i]);
    }
    return out;
  }
  function updateNavBadges() {
    var n = unseenNews().length;
    var els = document.querySelectorAll('[data-badge="news"]');
    for (var i = 0; i < els.length; i++) { els[i].textContent = n; els[i].hidden = !n; }
  }

  /* ===== Search ===== */
  var sugIndex = -1, sugTimer = null, searchKind = '';
  function terms(q) { return String(q).toLowerCase().replace(/[^\p{L}\p{N}\-\s.]/gu, ' ').split(/\s+/).filter(function (t) { return t.length > 0; }); }
  function runSearch(q) {
    var ts = terms(q);
    if (!ts.length) return [];
    var out = [];
    shellIndex().concat(window.HowTo ? HowTo.searchEntries().map(function (e) { e.kind = 'Guide'; return e; }) : [], SEARCH_INDEX).forEach(function (e) {
      var t = String(e.title || '').toLowerCase(), x = String(e.text || '').toLowerCase(), score = 0, ok = true;
      ts.forEach(function (w) {
        var iT = t.indexOf(w), iX = x.indexOf(w);
        if (iT < 0 && iX < 0) { ok = false; return; }
        if (iT >= 0) score += iT === 0 ? 6 : 4;
        if (iX >= 0) score += 1;
      });
      if (ok) out.push({ e: e, score: score });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.map(function (r) { return r.e; });
  }
  function highlight(text, ts) {
    text = String(text == null ? '' : text);
    if (!ts.length) return esc(text);
    var re = new RegExp('(' + ts.map(escRe).join('|') + ')', 'gi');
    return text.split(re).map(function (seg, i) { return i % 2 ? '<mark>' + esc(seg) + '</mark>' : esc(seg); }).join('');
  }
  function snippet(text, ts, len) {
    text = String(text || '');
    if (text.length <= len) return text;
    var low = text.toLowerCase(), at = -1;
    for (var i = 0; i < ts.length && at < 0; i++) at = low.indexOf(ts[i]);
    var start = Math.max(0, (at < 0 ? 0 : at) - 40);
    return (start > 0 ? '…' : '') + text.slice(start, start + len) + (start + len < text.length ? '…' : '');
  }
  function openSuggest(q) {
    q = String(q || '').trim();
    if (!q) { closeSuggest(); return; }
    var ts = terms(q), res = runSearch(q), shown = res.slice(0, 6);
    sugIndex = -1;
    qInput.removeAttribute('aria-activedescendant');
    if (!shown.length) {
      suggestBox.innerHTML = '<div class="suggest__empty">' + esc(tf('search.noMatches', { q: q })) + '</div>';
    } else {
      suggestBox.innerHTML = shown.map(function (e, i) {
        return '<a class="suggest__item" role="option" id="sug-' + i + '" href="' + esc(e.href) + '" aria-selected="false"><span class="suggest__meta"><span class="kind">' + esc(e.kind || '') + '</span><span>' + highlight(e.title, ts) + '</span></span><span class="suggest__text">' + highlight(snippet(e.text, ts, 140), ts) + '</span></a>';
      }).join('') + '<a class="suggest__item suggest__all" role="option" id="sug-all" href="#/search/' + encodeURIComponent(q) + '" aria-selected="false">' + esc(tf(res.length === 1 ? 'search.seeAll1' : 'search.seeAllN', { n: res.length })) + '</a>';
    }
    suggestBox.hidden = false;
    qInput.setAttribute('aria-expanded', 'true');
  }
  function closeSuggest() {
    if (!suggestBox) return;
    suggestBox.hidden = true; sugIndex = -1;
    qInput.setAttribute('aria-expanded', 'false');
    qInput.removeAttribute('aria-activedescendant');
  }
  function moveSug(d) {
    var items = suggestBox.querySelectorAll('.suggest__item');
    if (!items.length) return;
    sugIndex = (sugIndex + d + items.length) % items.length;
    items.forEach(function (it, i) { it.setAttribute('aria-selected', String(i === sugIndex)); });
    qInput.setAttribute('aria-activedescendant', items[sugIndex].id);
    items[sugIndex].scrollIntoView({ block: 'nearest' });
  }
  qInput.addEventListener('input', function () {
    clearTimeout(sugTimer);
    sugTimer = setTimeout(function () { openSuggest(qInput.value); }, 110);
  });
  qInput.addEventListener('focus', function () { if (qInput.value.trim()) openSuggest(qInput.value); });
  qInput.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (suggestBox.hidden) openSuggest(qInput.value); moveSug(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSug(-1); }
    else if (e.key === 'Escape') { closeSuggest(); qInput.blur(); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      var items = suggestBox.querySelectorAll('.suggest__item');
      var target = sugIndex > -1 && items[sugIndex] ? items[sugIndex].getAttribute('href') : (qInput.value.trim() ? '#/search/' + encodeURIComponent(qInput.value.trim()) : null);
      closeSuggest();
      if (target) { if (location.hash === target) route(); else location.hash = target; qInput.blur(); }
    }
  });
  suggestBox.addEventListener('mousedown', function (e) { e.preventDefault(); });
  /* Phones: the search field lives behind the top bar's search icon and opens full screen */
  function isPhone() { return window.matchMedia('(max-width: 720px)').matches; }
  function openSearch() { document.body.classList.add('search-open'); qInput.focus(); if (qInput.value.trim()) openSuggest(qInput.value); }
  function closeSearch() { document.body.classList.remove('search-open'); closeSuggest(); }
  window.openSearch = function () { if (inFocus()) exitFocus(); if (isPhone()) openSearch(); else { qInput.focus(); qInput.select(); } };
  var searchBtn = document.getElementById('search-btn'), searchCancel = document.getElementById('search-cancel');
  if (searchBtn) searchBtn.addEventListener('click', function () { openSearch(); });
  if (searchCancel) searchCancel.addEventListener('click', function () { qInput.value = ''; closeSearch(); if (searchBtn) searchBtn.focus(); });
  qInput.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('search-open')) closeSearch(); });
  window.addEventListener('hashchange', function () { if (document.body.classList.contains('search-open')) closeSearch(); });
  qInput.addEventListener('blur', function () { setTimeout(closeSuggest, 120); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target.matches && e.target.matches('input, textarea, select'))) { e.preventDefault(); window.openSearch(); qInput.select(); }
  });

  /* ===== Views ===== */
  var VIEWS = {};
  VIEWS['how-to-use'] = function (id) { return HowTo.page(id); };   // js/tour.js + data/howto.js
  var AFTER = {};      // optional: AFTER.myScreen = function (arg) { ...wire events after render... }
  var TITLES = { home: '' };   // key -> page title (the shell's own titles come from SHELL_TITLES)
  var SHELL_TITLES = { 'whats-new': 'nav.whatsNew', about: 'nav.about', search: 'search.title' };

  VIEWS.home = function () {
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
    if (!resume && Refer.count()) resume = { href: '#/refer', title: 'Referral draft', meta: Refer.count() + ' on this device', plain: true };   // never the patient's name here
    var label = resume && resume.plain ? '' : store.get('scales.lastLabel', '');
    var savedN = getResults().length, dcN = dcSaved().length;
    function tile(href, ico, title, meta) {
      return '<a class="hub" href="' + href + '">' + icon(ico, 'hub__ico') + '<span class="hub__t">' + esc(title) + '</span><span class="hub__m">' + esc(meta) + '</span></a>';
    }
    var coming = Object.keys(COMING).map(function (k) { return COMING[k].title.replace(' protocols', ''); }).join(' · ');
    return '<div class="wrap home2">' +
      '<div class="home2__head"><p class="home2__eyebrow">Psychiatry · ' + esc((window.HOSPITAL || {}).shortName || 'MMWGH') + '</p><h1 class="home2__h">What do you need on the ward?</h1></div>' +
      '<button type="button" class="home2__search" data-open-search><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Medicines, orders, scales, MH Act…</span></button>' +
      (resume ? '<a class="resume" href="' + resume.href + '"><span class="resume__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="resume__body"><span class="resume__k">Resume</span><span class="resume__t">' + esc(resume.title) + (label ? ' · ' + esc(label) : '') + '</span><span class="resume__m">' + esc(resume.meta) + (resume.plain ? '' : ' · draft on this device') + '</span></span>' + icon('chevron', 'resume__go') + '</a>' : '') +
      '<div class="hubs">' +
        tile('#/protocols', 'alert', 'ACIU/ER', 'Orders, triage, referrals') +
        tile('#/refer', 'users', 'Referrals', 'Messages, endorsement, orders') +
        tile('#/meds', 'pill', 'Meds', MEDS.list.length + ' medicines and doses') +
        tile('#/legal', 'gavel', 'Legal', SITS.length + ' situations · MH Act') +
        tile('#/scales', 'gauge', 'Scales', scs.filter(function (x) { return x.items; }).length + ' scales' + (savedN ? ' · ' + savedN + ' saved' : '')) +
        tile('#/discharge', 'door', 'Discharge', dcItems().length + '-item checklist' + (dcN ? ' · ' + dcN + ' saved' : '')) +
        '<a class="hub hub--soon" href="#/posts">' + icon('clock', 'hub__ico') + '<span class="hub__t">' + esc(coming) + '</span><span class="hub__m">Coming later</span></a>' +
      '</div>' +
      (latest ? '<a class="home2__news" href="#/whats-new">' + (unseen ? '<span class="home2__dot" aria-hidden="true"></span>' : '') + '<span>New in ' + esc(latest.version) + ': ' + esc(latest.title) + '</span><span class="home2__see">See</span></a>' : '') +
    '</div>';
  };
  AFTER.home = function () {
    var b = document.querySelector('[data-open-search]');
    if (b) b.addEventListener('click', function () { if (window.openSearch) window.openSearch(); });
  };

  VIEWS['whats-new'] = function () {
    var unseen = {};
    unseenNews().forEach(function (e) { unseen[String(e.version)] = true; });
    var html = '<div class="wrap page news"><header class="page__head"><h1>' + esc(t('nav.whatsNew')) + '</h1><p>' + esc(t('news.intro1')) + '<span class="news__new">' + esc(t('news.new')) + '</span>' + esc(t('news.intro2')) + '</p></header>' +
      CHANGELOG.map(function (e) {
        var isNew = !!unseen[String(e.version)];
        return '<article class="news__entry' + (isNew ? ' is-new' : '') + '"><div class="news__date"><time datetime="' + esc(e.date) + '">' + esc(fmtDate(e.date)) + '</time><span class="news__ver">' + esc(tf('news.version', { v: e.version })) + '</span>' + (isNew ? '<span class="news__new">' + esc(t('news.new')) + '</span>' : '') + '</div>' +
          '<div class="news__body"><h2>' + esc(e.title) + '</h2>' + (e.summary ? '<p>' + esc(e.summary) + '</p>' : '') + '<ul>' +
          (e.items || []).map(function (it) {
            var ty = String(it.type || 'feature'), tyLabel = t('news.type.' + ty);
            if (tyLabel === 'news.type.' + ty) tyLabel = ty.charAt(0).toUpperCase() + ty.slice(1);
            return '<li><span class="news__type news__type--' + esc(ty) + '">' + esc(tyLabel) + '</span><span class="news__text">' + esc(it.text) + (it.href ? ' <a href="' + esc(it.href) + '">' + esc(t('news.open')) + '</a>' : '') + '</span></li>';
          }).join('') + '</ul></div></article>';
      }).join('') +
      '<p class="news__note">' + esc(t('news.note')) + '<a href="mailto:isaymotion@gmail.com">isaymotion@gmail.com</a>.</p></div>';
    store.set('seenNews', latestNewsVersion());   // opening the page marks everything as seen
    return html;
  };

  function segGroup(name, label, opts, cur) {   // opts: [[value, label], ...]; radios inside the shared .seg control
    return '<fieldset class="setting"><legend>' + esc(label) + '</legend><div class="seg">' + opts.map(function (o) {
      return '<label><input type="radio" name="' + esc(name) + '" value="' + esc(o[0]) + '"' + (cur === o[0] ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>';
    }).join('') + '</div></fieldset>';
  }
  VIEWS.about = function () {
    var sizes = TEXT_SIZES.map(function (z) { return [z[0], t(z[1])]; });
    return '<div class="wrap page"><header class="page__head"><h1>' + esc(t('nav.about')) + '</h1><p>' + esc(META.tagline || '') + '</p></header>' +
      '<div class="prose"><p><strong>' + esc(APP_NAME) + '</strong> · ' + esc(t('about.version')) + ' ' + esc(META.version || '') + '</p><p>' + esc(ATTRIBUTION) + '</p></div>' +
      '<h2>' + esc(t('about.settings')) + '</h2><div class="card">' +
        segGroup('lang', t('about.language'), [['en', t('about.langEn')], ['tl', t('about.langTl')]], lang) +
        segGroup('theme', t('theme.title'), [['auto', t('theme.auto')], ['light', t('theme.light')], ['dark', t('theme.dark')]], getTheme()) +
        segGroup('aboutTextSize', t('textsize.title'), sizes, String(store.get('textSize', '100'))) +
        (window.Skins ? Skins.pickerHTML(t('skin.title')) : '') +
      '</div>' +
      (window.GDocs && GDocs.ready ? '<h2>Google account</h2><div class="card" id="g-account">' + GDocs.accountHTML() + '</div>' : '') +
      '<h2>' + esc(t('about.tips')) + '</h2><div class="card"><ul class="prose" style="margin:0;padding-left:1.2em">' +
        [1, 2, 3, 4, 5].map(function (i) { return '<li>' + rich(t('about.tip' + i)) + '</li>'; }).join('') +
      '</ul></div></div>';
  };

  VIEWS.search = function (q) {
    q = String(q || '');
    var ts = terms(q), res = runSearch(q);
    var kinds = [];
    res.forEach(function (e) { var k = e.kind || ''; if (k && kinds.indexOf(k) < 0) kinds.push(k); });
    if (searchKind && kinds.indexOf(searchKind) < 0) searchKind = '';
    var shown = searchKind ? res.filter(function (e) { return e.kind === searchKind; }) : res;
    return '<div class="wrap page search-page"><header class="page__head"><h1>' + esc(t('search.title')) + '</h1><p>' +
        esc(q ? tf(shown.length === 1 ? 'search.count1' : 'search.countN', { n: shown.length, q: q }) : t('search.prompt')) + '</p></header>' +
      (kinds.length > 1 ? '<div class="filters" role="group" aria-label="' + esc(t('search.filterBy')) + '"><button type="button" class="filter" data-kind="" aria-pressed="' + (!searchKind) + '">' + esc(t('search.all')) + '</button>' +
        kinds.map(function (k) { return '<button type="button" class="filter" data-kind="' + esc(k) + '" aria-pressed="' + (searchKind === k) + '">' + esc(k) + '</button>'; }).join('') + '</div>' : '') +
      (shown.length
        ? '<div class="results">' + shown.map(function (e) {
            return '<div class="result"><a href="' + esc(e.href) + '"><span class="result__meta"><span class="kind">' + esc(e.kind || '') + '</span></span><span class="result__title">' + highlight(e.title, ts) + '</span><span class="result__text">' + highlight(snippet(e.text, ts, 220), ts) + '</span></a></div>';
          }).join('') + '</div>'
        : (q ? '<div class="empty"><h2>' + esc(t('search.noneTitle')) + '</h2><p>' + esc(t('search.noneText')) + '</p></div>' : ''))
      + '</div>';
  };
  AFTER.search = function (q) { if (qInput && document.activeElement !== qInput) qInput.value = q || ''; };

  function missingView() {
    return '<div class="wrap page"><div class="empty"><h2>' + esc(t('notfound.title')) + '</h2><p>' + esc(t('notfound.text')) + '</p><p><a class="btn btn--solid" href="#/">' + esc(t('notfound.home')) + '</a></p></div></div>';
  }

  /* ===== APP VIEWS: add your screens here =====
     1. Add a function to VIEWS that returns an HTML string:   VIEWS.birthdays = function (arg) { return '<div class="wrap page">...</div>'; };
        (arg = the part of the hash after the screen name, e.g. #/birthdays/march -> 'march'.) Use esc() on all data.
     2. Add one entry to NAV above (label, href '#/birthdays', icon key from ICONS, group).
     3. Optional: add rows to SEARCH_INDEX, an entry to TITLES, and AFTER.birthdays = function () { ... } to wire events.
     The Example screen below shows the reusable classes from css/app.css. Delete it when you no longer need it. */
  /* ===================================================================================
     WARD KIT SCREENS
     =================================================================================== */
  var HOSP = window.HOSPITAL || { posts: [] };
  var MH = window.MHACT || { base: 'https://isaymotion.github.io/MHact/', pocketPaths: [] };
  var SITS = window.LEGAL_SITUATIONS || [];
  var MHTABS = window.MHACT_TABS || {};
  function postName(code) { for (var i = 0; i < HOSP.posts.length; i++) if (HOSP.posts[i].code === code) return HOSP.posts[i].name; return code; }
  function mhHref(key) { return MH.base + '#' + encodeURIComponent(key); }
  function mhLink(key, cls) {
    var tab = MHTABS[key] || { label: key };
    return '<a class="' + (cls || 'btn') + '" href="' + esc(mhHref(key)) + '" target="_blank" rel="noopener">' + esc(tab.label) + ' ' + icon('external', 'btn-ico') + '</a>';
  }
  var AID_NOTE = '<div class="callout"><p class="callout__title">Educational and clinical aid</p>Not a substitute for MMWGH protocols, your consultant’s judgement or legal advice. Do not enter patient names or identifiers, except on the Referrals and endorsement pages; anything saved stays on this device unless you export it or save it to Google Docs.</div>';

  /* ----- MHact pocket cards, read at runtime from MHact's own pocket.js (same origin) ----- */
  var pocket = { state: 'idle', cards: null, waiters: [] };
  function loadPocket(cb) {
    if (pocket.state === 'ok' || pocket.state === 'fail') { cb(); return; }
    pocket.waiters.push(cb);
    if (pocket.state === 'loading') return;
    pocket.state = 'loading';
    var paths = (MH.pocketPaths || []).slice();
    function done(ok) {
      pocket.state = ok ? 'ok' : 'fail';
      if (ok) {
        pocket.cards = window.POCKET_CARDS;
        pocket.cards.forEach(function (c) {
          SEARCH_INDEX.push({ title: 'Pocket card: ' + c.title, text: (c.lines || []).join(' ') + ' ' + (c.src || ''), href: '#/legal/card/' + c.id, kind: 'Legal' });
        });
      }
      var w = pocket.waiters; pocket.waiters = []; w.forEach(function (f) { f(); });
    }
    function next() {
      if (window.POCKET_CARDS && window.POCKET_CARDS.length) { done(true); return; }
      var p = paths.shift();
      if (!p) { done(false); return; }
      var s = document.createElement('script');
      s.src = p; s.async = true;
      s.onload = function () { next(); };
      s.onerror = function () { next(); };
      document.head.appendChild(s);
    }
    next();
  }
  function findCard(id) { var cs = pocket.cards || []; for (var i = 0; i < cs.length; i++) if (cs[i].id === id) return cs[i]; return null; }
  function pocketCardHTML(c, open) {
    return '<details class="card pocket"' + (open ? ' open' : '') + ' id="pc-' + esc(c.id) + '"><summary><span class="pocket__title">' + esc(c.title) + '</span><span class="pocket__src">' + esc(c.src || '') + '</span></summary>' +
      '<ul class="pocket__lines">' + (c.lines || []).map(function (l) {
        var practice = /^Practice:\s*/.test(l);
        return '<li class="' + (practice ? 'is-practice' : 'is-law') + '"><span class="pocket__tag">' + (practice ? 'Practice' : 'Law') + '</span><span>' + esc(practice ? l.replace(/^Practice:\s*/, '') : l) + '</span></li>';
      }).join('') + '</ul>' +
      '<p class="pocket__foot"><a href="' + esc(mhHref('pocket')) + '" target="_blank" rel="noopener">Open in MHact ' + icon('external', 'btn-ico') + '</a></p></details>';
  }
  function pocketBlock(ids, openFirst) {   // placeholder filled after loadPocket
    return '<div class="pocket-slot" data-ids="' + esc((ids || []).join(',')) + '" data-open="' + (openFirst ? '1' : '') + '"><p class="muted">Loading pocket cards from MHact…</p></div>';
  }
  function fillPocketSlots() {
    var slots = main.querySelectorAll('.pocket-slot');
    if (!slots.length) return;
    loadPocket(function () {
      Array.prototype.forEach.call(main.querySelectorAll('.pocket-slot'), function (slot) {
        var ids = slot.getAttribute('data-ids'), open = slot.getAttribute('data-open') === '1';
        if (pocket.state !== 'ok') {
          slot.innerHTML = '<div class="callout callout--caution"><p class="callout__title">Pocket cards not available offline yet</p>Open MHact once while online, or open Ward Kit online so it can keep a copy. <a href="' + esc(mhHref('pocket')) + '" target="_blank" rel="noopener">Open MHact pocket cards</a></div>';
          return;
        }
        var list = ids ? ids.split(',').map(findCard).filter(Boolean) : pocket.cards;
        slot.innerHTML = list.map(function (c, i) { return pocketCardHTML(c, open && i === 0); }).join('') || '<p class="muted">No matching pocket card.</p>';
      });
    });
  }

  /* ----- Legal tab ----- */
  var legalPost = store.get('legal.post', '');
  TITLES.legal = 'Legal';
  VIEWS.legal = function (sub, id) {
    if (sub === 'card' && id) return legalCardView(id);
    if (sub && sub !== 'card') return legalSituationView(sub);
    var shown = legalPost ? SITS.filter(function (s) { return s.posts.indexOf(legalPost) >= 0; }) : SITS;
    var groups = {};
    Object.keys(MHTABS).forEach(function (k) { var g = MHTABS[k].group; (groups[g] = groups[g] || []).push(k); });
    return '<div class="wrap page legal"><header class="page__head"><h1>Legal</h1><p>Mental Health Act (RA 11036) and IRR on the ward. The law text lives in <strong>MHact</strong>, the single checked source; Ward Kit shows its pocket cards and sends you to the right MHact tool.</p></header>' +
      AID_NOTE +
      '<h2>What’s happening?</h2>' +
      '<div class="filters" role="group" aria-label="Filter by post"><button type="button" class="filter" data-legal-post="" aria-pressed="' + (!legalPost) + '">All posts</button>' +
        HOSP.posts.map(function (p) { return '<button type="button" class="filter" data-legal-post="' + esc(p.code) + '" aria-pressed="' + (legalPost === p.code) + '">' + esc(p.code) + '</button>'; }).join('') + '</div>' +
      (legalPost ? '<p class="muted">Showing situations common on ' + esc(postName(legalPost)) + '.</p>' : '') +
      '<div class="sit-list">' + shown.map(function (s) {
        return '<a class="row sit" href="#/legal/' + esc(s.id) + '">' + icon('gavel', 'sit__ico') + '<span><h3>' + esc(s.title) + '</h3><p>' + esc(s.when) + '</p></span><span class="sit__go" aria-hidden="true">›</span></a>';
      }).join('') + '</div>' +
      '<h2>Pocket cards</h2><p class="muted">From MHact, kept in sync automatically. Lines tagged <span class="pocket__tag">Law</span> state the Act or IRR; <span class="pocket__tag pocket__tag--practice">Practice</span> lines are clinical reasoning, not law.</p>' +
      pocketBlock(null, false) +
      '<h2>Open MHact</h2>' +
      ['Tools', 'Read', 'Practise'].map(function (g) {
        return '<div class="mh-group"><h3>' + esc(g) + '</h3><div class="mh-links">' + (groups[g] || []).map(function (k) { return mhLink(k); }).join('') + '</div></div>';
      }).join('') +
      '</div>';
  };
  function legalSituationView(id) {
    var s = null; SITS.forEach(function (x) { if (x.id === id) s = x; });
    if (!s) return missingView();
    return '<div class="wrap page legal">' + crumb('#/legal', 'Legal') + '' +
      '<header class="page__head"><h1>' + esc(s.title) + '</h1><p>' + esc(s.when) + '</p></header>' +
      '<h2>Do it in MHact</h2><div class="mh-links mh-links--main">' + s.keys.map(function (k, i) { return mhLink(k, i === 0 ? 'btn btn--solid' : 'btn'); }).join('') + '</div>' +
      (s.note ? '<div class="callout"><p class="callout__title">Clinical half</p>' + esc(s.note) + '</div>' : '') +
      '<h2>Pocket card' + (s.cards.length > 1 ? 's' : '') + '</h2>' + pocketBlock(s.cards, true) +
      (s.posts.length ? '<p class="muted">Comes up most on: ' + s.posts.map(function (p) { return esc(postName(p)); }).join(', ') + '.</p>' : '') +
      AID_NOTE + '</div>';
  }
  function legalCardView(id) {
    return '<div class="wrap page legal">' + crumb('#/legal', 'Legal') + '' +
      '<header class="page__head"><h1>Pocket card</h1><p>From MHact.</p></header>' + pocketBlock([id], true) + AID_NOTE + '</div>';
  }
  AFTER.legal = function () { fillPocketSlots(); };
  main.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-legal-post]') : null;
    if (!b) return;
    legalPost = b.getAttribute('data-legal-post'); store.set('legal.post', legalPost);
    route({ keepScroll: true });
  });
  SITS.forEach(function (s) { SEARCH_INDEX.push({ title: s.title, text: s.when + ' ' + (s.note || '') + ' ' + s.keys.map(function (k) { return (MHTABS[k] || {}).label || k; }).join(' '), href: '#/legal/' + s.id, kind: 'Legal' }); });

  /* ----- Scales tab ----- */
  var SCALES = window.SCALES || [];
  var SCALE_LINKS = window.SCALE_LINKS || [];
  function crumb(href, label) { return '<p class="crumb"><a href="' + href + '">' + icon('back', 'crumb__ico') + esc(label) + '</a></p>'; }
  function scaleById(id) { for (var i = 0; i < SCALES.length; i++) if (SCALES[i].id === id) return SCALES[i]; return null; }
  function itemMax(it) { var m = 0; it.opts.forEach(function (o) { if (o[0] > m) m = o[0]; }); return m; }
  function itemMin(it) { var m = Infinity; it.opts.forEach(function (o) { if (o[0] < m) m = o[0]; }); return m; }
  function scoredItems(sc) { return sc.items.filter(function (it) { return it.total !== false; }); }
  function scaleMax(sc) { return scoredItems(sc).reduce(function (a, it) { return a + itemMax(it); }, 0); }
  function scaleMin(sc) { return scoredItems(sc).reduce(function (a, it) { return a + itemMin(it); }, 0); }
  function bandFor(sc, total) { for (var i = 0; i < sc.bands.length; i++) if (total >= sc.bands[i].min && total <= sc.bands[i].max) return sc.bands[i].label; return ''; }
  function draftKey(id) { return 'scales.draft.' + id; }
  function getResults() { var r = store.get('scales.results', []); return Array.isArray(r) ? r : []; }
  function cleanLabel(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 24); }
  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function looksLikeName(s) { return /^[A-Za-zÑñ.'-]{2,}( [A-Za-zÑñ.'-]{2,})+$/.test(s); }   // two or more words of letters only

  function evaluate(sc, ans) {
    var total = 0, answered = 0, need = scoredItems(sc).length, flags = [];
    scoredItems(sc).forEach(function (it) { if (has(ans, it.n)) { total += Number(ans[it.n]); answered++; } });
    (sc.flags || []).forEach(function (f) { if (has(ans, f.item) && Number(ans[f.item]) >= f.min && flags.indexOf(f.text) < 0) flags.push(f.text); });
    if (sc.rule === 'schooler-kane') {
      var two = 0, three = 0;
      [1, 2, 3, 4, 5, 6, 7].forEach(function (n) { var v = Number(ans[n] || 0); if (v >= 2) two++; if (v >= 3) three++; });
      if (two >= 2 || three >= 1) flags.push('Ratings meet the Schooler-Kane threshold for probable tardive dyskinesia. Confirm at least 3 months of antipsychotic exposure and rule out other causes before diagnosing.');
    }
    return { total: total, answered: answered, need: need, complete: answered === need, band: answered === need ? bandFor(sc, total) : '', flags: flags };
  }
  function resultText(sc, ans, ev) {
    var parts = [sc.name + ' (' + todayISO() + '): total ' + ev.total + '/' + scaleMax(sc) + (ev.band ? ', ' + ev.band : '') + (ev.complete ? '' : ' [incomplete: ' + ev.answered + '/' + ev.need + ' items]') + '.'];
    parts.push('Items: ' + sc.items.filter(function (it) { return has(ans, it.n); }).map(function (it) { return it.n + '=' + ans[it.n]; }).join(', ') + '.');
    ev.flags.forEach(function (f) { parts.push('Note: ' + f); });
    return parts.join(' ');
  }

  /* ----- Google Docs copies (js/gdocs.js does the sign-in and the upload). Code labels only, never names. ----- */
  var GDOC_FOOT = '<p><em>Made with Ward Kit. Educational and clinical aid, not a substitute for MMWGH protocols.</em></p>';
  function docTable(head, rows) {
    return '<table><tr>' + head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') + '</tr>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }
  function scaleDoc(sc, ans, ev) {
    return { title: sc.name + ' result ' + todayISO(), html: '<h1>' + esc(sc.full) + ' (' + esc(sc.name) + ')</h1><p>Exported ' + esc(fmtDate(todayISO())) + '</p>' +
      '<p><strong>Total: ' + ev.total + ' / ' + scaleMax(sc) + (ev.band ? ', ' + esc(ev.band) : '') + '</strong>' + (ev.complete ? '' : ' (incomplete: ' + ev.answered + ' of ' + ev.need + ' items rated)') + '</p>' +
      ev.flags.map(function (f) { return '<p><strong>Note:</strong> ' + esc(f) + '</p>'; }).join('') +
      docTable(['Item', 'Score', 'Rating'], sc.items.map(function (it) {
        var on = has(ans, it.n), o = on ? it.opts.filter(function (x) { return x[0] === Number(ans[it.n]); })[0] : null;
        return [it.n + '. ' + it.title + (it.total === false ? ' (not scored)' : ''), on ? ans[it.n] : '', o ? o[1] || '' : 'Not rated'];
      })) + (sc.verified ? '' : '<p>Item wording and severity bands are pending Dr. Navarro’s review.</p>') + '<p>Source: ' + esc(sc.source) + '</p>' + GDOC_FOOT };
  }
  function savedDoc(label) {
    var rows = getResults().filter(function (r) { return r.label === label; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.at - b.at; });
    return { title: label + ' scale results ' + todayISO(), html: '<h1>Scale results: ' + esc(label) + '</h1><p>Exported ' + esc(fmtDate(todayISO())) + '</p>' +
      docTable(['Date', 'Scale', 'Total', 'Band'], rows.map(function (r) { var sc = scaleById(r.scale); return [r.date, sc ? sc.name : r.scale, r.total + (sc ? ' / ' + scaleMax(sc) : '') + (r.complete ? '' : ' (incomplete)'), r.band || '']; })) + GDOC_FOOT };
  }
  function dcDoc(ans) {
    var c = dcCount(ans), names = { done: 'Done', na: 'N/A', open: 'Open' };
    return { title: 'Discharge checklist ' + todayISO(), html: '<h1>Discharge and social needs checklist</h1><p>Exported ' + esc(fmtDate(todayISO())) + '. <strong>' + c.done + ' of ' + c.total + ' done' + (c.na ? ', ' + c.na + ' N/A' : '') + ', ' + c.open.length + ' open.</strong></p>' +
      DC.sections.map(function (s) { return '<h2>' + esc(s.title) + '</h2>' + docTable(['Item', 'Status', 'Refer to'], s.items.map(function (it) { return [it.text, names[ans[it.id]] || 'Open', it.refer || '']; })); }).join('') +
      '<p>Not yet in this checklist: ' + esc(DC.pending) + '</p>' + GDOC_FOOT };
  }
  function guideDoc() {   // the guide page on screen, with its warnings, without buttons, calculators and in-app links
    var pg = main.querySelector('.gd').cloneNode(true), title = pg.querySelector('h1').textContent;
    Array.prototype.forEach.call(pg.querySelectorAll('button, .crumb, .gd__tool, .mh-links, .gd__inline, [data-copy-status], svg, .gd__save, .g-present'), function (n) { n.remove(); });
    Array.prototype.forEach.call(pg.querySelectorAll('h2'), function (n) { if (n.textContent === 'Related') n.remove(); });
    Array.prototype.forEach.call(pg.querySelectorAll('a[href^="#"]'), function (n) { n.replaceWith(document.createTextNode(n.textContent)); });
    Array.prototype.forEach.call(pg.querySelectorAll('.callout__title'), function (n) { n.innerHTML = '<strong>' + n.innerHTML + '</strong>'; });
    return { title: title + ' (Ward Kit guide)', html: pg.innerHTML + '<p>Exported ' + esc(fmtDate(todayISO())) + ' from Ward Kit ' + esc(META.version || '') + '.</p>' };
  }
  main.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-gdoc]') : null; if (!b || !window.GDocs) return;
    var k = b.getAttribute('data-gdoc');
    if (k === 'label') GDocs.save(savedDoc(b.getAttribute('data-label')));
    else if (k === 'guide') GDocs.save(guideDoc());
  });

  TITLES.scales = 'Scales';
  VIEWS.scales = function (id, sub, label) {
    if (id === 'saved') return scalesSavedView(sub);
    if (id) return scaleFormView(id);
    var res = getResults();
    return '<div class="wrap page"><header class="page__head"><h1>Scales</h1><p>Score at the bedside, see the band and any red flags, copy the result into your note, and follow a patient’s trend under a code label.</p></header>' +
      AID_NOTE +
      '<div class="sit-list">' + SCALES.map(function (sc) {
        return '<a class="row sit" href="#/scales/' + esc(sc.id) + '"><span class="scale-badge">' + esc(sc.name) + '</span><span><h3>' + esc(sc.full) + '</h3><p>' + esc(sc.use) + '</p></span><span class="sit__go" aria-hidden="true">›</span></a>';
      }).join('') + '</div>' +
      '<h2>Saved results</h2>' + (res.length ? '<p><a class="btn" href="#/scales/saved">Open saved results (' + res.length + ')</a></p>' : '<p class="muted">None yet. Saved results stay on this device and are included in the backup file.</p>') +
      '<h2>Licensed scales (link only)</h2>' + SCALE_LINKS.map(function (l) {
        return '<p><a href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(l.name) + ' ' + icon('external', 'btn-ico') + '</a><br><span class="muted">' + esc(l.note) + '</span></p>';
      }).join('') + '</div>';
  };

  function scaleFormView(id) {
    var sc = scaleById(id);
    if (!sc) return missingView();
    var ans = store.get(draftKey(id), {}) || {};
    var labels = []; getResults().forEach(function (r) { if (labels.indexOf(r.label) < 0) labels.push(r.label); });
    var lastLabel = store.get('scales.lastLabel', '');
    return '<div class="wrap page scale" data-scale="' + esc(sc.id) + '">' + crumb('#/scales', 'Scales') + '' +
      '<header class="page__head"><h1>' + esc(sc.name) + '</h1><p>' + esc(sc.full) + '. ' + esc(sc.use) + '</p></header>' +
      (sc.verified ? '' : '<div class="callout callout--caution"><p class="callout__title">Pending Dr. Navarro’s review</p>Item wording and severity bands are not yet signed off. Check against the original form before relying on them.</div>') +
      '<div class="card scale__meta"><p><strong>Rater:</strong> ' + esc(sc.rater) + '</p><p><strong>Time frame:</strong> ' + esc(sc.period) + '</p></div>' +
      '<form class="scale__form" autocomplete="off" onsubmit="return false">' + sc.items.map(function (it) {
        return '<fieldset class="item' + (it.total === false ? ' item--extra' : '') + '" id="item-' + it.n + '"><legend><span class="item__n">' + it.n + '</span><span class="item__t">' + esc(it.title) + (it.total === false ? ' <span class="muted">(not scored)</span>' : '') + '</span></legend>' +
          (it.hint ? '<p class="item__hint">' + esc(it.hint) + '</p>' : '') +
          '<div class="opts' + (it.opts.length <= 6 && it.opts.every(function (o) { return String(o[1] || '').length <= 26; }) ? ' opts--grid' : '') + '">' + it.opts.map(function (o) {
            var on = has(ans, it.n) && Number(ans[it.n]) === o[0];
            return '<label class="opt"><input type="radio" name="i' + it.n + '" value="' + o[0] + '"' + (on ? ' checked' : '') + '><span class="opt__s">' + o[0] + '</span><span class="opt__l">' + esc(o[1] || '—') + '</span></label>';
          }).join('') + '</div></fieldset>';
      }).join('') + '</form>' +
      '<div class="scoremini" aria-hidden="true"><span class="scoremini__t" id="sm-total"></span><span class="scoremini__b" id="sm-band"></span><a class="scoremini__f" id="sm-flags" href="#" hidden></a></div>' +
      '<div class="scorebar" id="sc-result" aria-live="polite"><div class="scorebar__main"><span class="scorebar__total" id="sc-total"></span><span class="scorebar__band" id="sc-band"></span></div><div class="scorebar__flags" id="sc-flags"></div>' +
        '<div class="scorebar__actions"><button type="button" class="btn btn--solid" id="sc-copy">Copy result</button>' + (window.GDocs ? GDocs.button('id="sc-gdoc"') : '') + '<button type="button" class="btn" id="sc-clear">Clear</button></div><p class="scorebar__status muted" id="sc-status" role="status"></p></div>' +
      '<h2>Save to a code label</h2><div class="card save">' +
        '<label class="field" for="sc-label"><span>Code label (no names, initials or hospital numbers). Example: MW-B12 or ACIU1-03.</span><input id="sc-label" maxlength="24" list="sc-labels" value="' + esc(lastLabel) + '" placeholder="e.g. MW-B12"></label>' +
        '<datalist id="sc-labels">' + labels.map(function (l) { return '<option value="' + esc(l) + '">'; }).join('') + '</datalist>' +
        '<label class="field" for="sc-date"><span>Date rated</span><input type="date" id="sc-date" value="' + todayISO() + '"></label>' +
        '<p><button type="button" class="btn btn--solid" id="sc-save">Save result</button></p><p class="muted" id="sc-save-status" role="status"></p>' +
        '<div id="sc-trend"></div></div>' +
      '<h2>Source</h2><div class="prose small"><p>' + esc(sc.source) + '</p><p><strong>Use:</strong> ' + esc(sc.licence) + '</p>' +
        (sc.bandsSource ? '<p><strong>Bands:</strong> ' + esc(sc.bandsSource) + '</p>' : '') + (sc.change ? '<p><strong>Change:</strong> ' + esc(sc.change) + '</p>' : '') + '</div></div>';
  }

  function trendSVG(sc, rows) {   // one series; values over dates. Hover/tap on a point shows date and total (title + focus).
    var W = 320, H = 140, pl = 34, pr = 12, pt = 12, pb = 26, mn = scaleMin(sc), mx = scaleMax(sc);
    var n = rows.length, x = function (i) { return pl + (n === 1 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (n - 1)); };
    var y = function (v) { return pt + (H - pt - pb) * (1 - (v - mn) / Math.max(1, mx - mn)); };
    var grid = [mn, Math.round((mn + mx) / 2), mx].map(function (v) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="tr-grid"/><text x="' + (pl - 6) + '" y="' + (y(v) + 4) + '" class="tr-ax" text-anchor="end">' + v + '</text>'; }).join('');
    var path = rows.map(function (r, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(r.total).toFixed(1); }).join(' ');
    var pts = rows.map(function (r, i) {
      return '<g class="tr-pt" tabindex="0"><title>' + esc(r.date + ': ' + r.total + (r.band ? ' (' + r.band + ')' : '')) + '</title><circle cx="' + x(i) + '" cy="' + y(r.total) + '" r="12" class="tr-hit"/><circle cx="' + x(i) + '" cy="' + y(r.total) + '" r="4.5" class="tr-dot"/></g>';
    }).join('');
    var first = rows[0], last = rows[n - 1];
    var xl = '<text x="' + x(0) + '" y="' + (H - 6) + '" class="tr-ax" text-anchor="' + (n === 1 ? 'middle' : 'start') + '">' + esc(first.date.slice(5)) + '</text>' + (n > 1 ? '<text x="' + x(n - 1) + '" y="' + (H - 6) + '" class="tr-ax" text-anchor="end">' + esc(last.date.slice(5)) + '</text>' : '');
    return '<svg class="trend" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(sc.name + ' totals over time') + '">' + grid + '<path d="' + path + '" class="tr-line"/>' + pts + xl + '</svg>';
  }
  function renderTrend(sc, label) {
    var box = document.getElementById('sc-trend'); if (!box) return;
    label = cleanLabel(label);
    if (!label) { box.innerHTML = ''; return; }
    var rows = getResults().filter(function (r) { return r.scale === sc.id && r.label === label; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.at - b.at; });
    if (!rows.length) { box.innerHTML = '<p class="muted">No saved ' + esc(sc.name) + ' results for ' + esc(label) + ' yet.</p>'; return; }
    var base = rows[0].total, last = rows[rows.length - 1].total, mn = scaleMin(sc);
    var pct = base - mn > 0 ? Math.round(100 * (base - last) / (base - mn)) : null;
    box.innerHTML = '<h3 class="tr-h">' + esc(label) + ' · ' + esc(sc.name) + ' trend</h3>' + trendSVG(sc, rows) +
      (rows.length > 1 && pct !== null ? '<p class="muted">Change from first saved: ' + (pct >= 0 ? pct + '% lower' : (-pct) + '% higher') + (mn ? ' (counted from the scale floor of ' + mn + ')' : '') + '.</p>' : '') +
      '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Total</th><th>Band</th></tr></thead><tbody>' + rows.slice().reverse().map(function (r) {
        return '<tr><td>' + esc(r.date) + '</td><td>' + r.total + (r.complete ? '' : ' *') + '</td><td>' + esc(r.band || '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' + (rows.some(function (r) { return !r.complete; }) ? '<p class="muted small">* saved with items missing</p>' : '');
  }

  AFTER.scales = function (id) {
    var sc = scaleById(id); if (!sc) return;
    var form = main.querySelector('.scale__form');
    var ans = store.get(draftKey(id), {}) || {};
    function refresh() {
      var ev = evaluate(sc, ans);
      document.getElementById('sc-total').textContent = ev.total + ' / ' + scaleMax(sc);
      document.getElementById('sc-band').textContent = ev.complete ? (ev.band || 'Complete') : ev.answered + ' of ' + ev.need + ' items rated';
      document.getElementById('sm-total').textContent = ev.total + '/' + scaleMax(sc);
      document.getElementById('sm-band').textContent = ev.complete ? (ev.band || 'Complete') : ev.answered + '/' + ev.need + ' rated';
      var smf = document.getElementById('sm-flags'); smf.hidden = !ev.flags.length; smf.textContent = '⚠ ' + ev.flags.length + ' flag' + (ev.flags.length > 1 ? 's' : '');
      document.getElementById('sc-flags').innerHTML = ev.flags.map(function (f) { return '<p class="flag">' + icon('alert', 'btn-ico') + ' ' + esc(f) + '</p>'; }).join('');
    }
    form.addEventListener('change', function (e) {
      var m = /^i(\d+)$/.exec(e.target.name || ''); if (!m) return;
      ans[m[1]] = Number(e.target.value); store.set(draftKey(id), ans); refresh();
    });
    document.getElementById('sc-copy').addEventListener('click', function () {
      var txt = resultText(sc, ans, evaluate(sc, ans)), st = document.getElementById('sc-status');
      function ok() { st.textContent = 'Copied. Paste it into your note.'; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { st.textContent = txt; });
      else st.textContent = txt;
    });
    var gd = document.getElementById('sc-gdoc');
    if (gd) gd.addEventListener('click', function () {
      var ev = evaluate(sc, ans);
      if (!ev.answered) { document.getElementById('sc-status').textContent = 'Rate at least one item first.'; return; }
      document.getElementById('sc-status').textContent = '';
      GDocs.save(scaleDoc(sc, ans, ev));
    });
    document.getElementById('sc-clear').addEventListener('click', function () {
      ans = {}; store.del(draftKey(id));
      Array.prototype.forEach.call(form.querySelectorAll('input:checked'), function (i) { i.checked = false; });
      document.getElementById('sc-status').textContent = 'Cleared.'; refresh();
    });
    document.getElementById('sm-flags').addEventListener('click', function (e) { e.preventDefault(); document.getElementById('sc-result').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    var lab = document.getElementById('sc-label');
    lab.addEventListener('input', function () { renderTrend(sc, lab.value); });
    document.getElementById('sc-save').addEventListener('click', function () {
      var st = document.getElementById('sc-save-status'), l = cleanLabel(lab.value), ev = evaluate(sc, ans);
      if (!l) { st.textContent = 'Add a code label first.'; lab.focus(); return; }
      if (looksLikeName(l)) { st.textContent = 'That looks like a name. Use a code such as MW-B12 instead.'; lab.focus(); return; }
      if (!ev.answered) { st.textContent = 'Rate at least one item first.'; return; }
      var date = document.getElementById('sc-date').value || todayISO();
      var rows = getResults();
      rows.push({ scale: sc.id, label: l, date: date, at: Date.now(), total: ev.total, band: ev.band, complete: ev.complete, items: JSON.parse(JSON.stringify(ans)) });
      store.set('scales.results', rows); store.set('scales.lastLabel', l);
      st.textContent = 'Saved for ' + l + ' on ' + date + (ev.complete ? '.' : ' (incomplete).');
      renderTrend(sc, l);
    });
    refresh(); renderTrend(sc, lab.value);
  };

  function scalesSavedView() {
    var rows = getResults(), by = {};
    rows.forEach(function (r) { (by[r.label] = by[r.label] || []).push(r); });
    var labels = Object.keys(by).sort();
    return '<div class="wrap page">' + crumb('#/scales', 'Scales') + '<header class="page__head"><h1>Saved results</h1><p>Stored only on this device, under code labels. Delete a label when the patient is discharged.</p></header>' +
      (labels.length ? labels.map(function (l) {
        var list = by[l].slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
        return '<div class="card saved"><div class="saved__head"><h2>' + esc(l) + '</h2><button type="button" class="link-btn" data-del-label="' + esc(l) + '">Delete label</button></div><p>' + (window.GDocs ? GDocs.button('data-gdoc="label" data-label="' + esc(l) + '"') : '') + '</p>' +
          '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Scale</th><th>Total</th><th>Band</th></tr></thead><tbody>' + list.map(function (r) {
            var sc = scaleById(r.scale) || { name: r.scale, id: r.scale };
            return '<tr><td>' + esc(r.date) + '</td><td><a href="#/scales/' + esc(sc.id) + '">' + esc(sc.name) + '</a></td><td>' + r.total + (r.complete ? '' : ' *') + '</td><td>' + esc(r.band || '') + '</td></tr>';
          }).join('') + '</tbody></table></div></div>';
      }).join('') : '<div class="empty"><h2>Nothing saved</h2><p>Score a scale and save it under a code label.</p></div>') + '</div>';
  }
  main.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-del-label]') : null;
    if (!b) return;
    var l = b.getAttribute('data-del-label');
    if (!window.confirm('Delete all saved results for ' + l + '?')) return;
    store.set('scales.results', getResults().filter(function (r) { return r.label !== l; }));
    route({ keepScroll: true });
  });
  SCALES.forEach(function (sc) {
    SEARCH_INDEX.push({ title: sc.name + ': ' + sc.full, text: sc.use + ' ' + sc.items.map(function (it) { return it.title; }).join(' '), href: '#/scales/' + sc.id, kind: 'Scale' });
  });

  /* ----- Discharge and social needs (v0.4.0): checklist, copy line, save under a code label ----- */
  var DC = window.DISCHARGE || { sections: [] };
  var DC_STATES = [['open', 'Open'], ['done', 'Done'], ['na', 'N/A']];
  function dcItems() { var a = []; DC.sections.forEach(function (s) { s.items.forEach(function (it) { a.push(it); }); }); return a; }
  function dcSaved() { var r = store.get('discharge.saved', []); return Array.isArray(r) ? r : []; }
  function dcCount(ans) {
    var all = dcItems(), done = 0, na = 0, open = [];
    all.forEach(function (it) { var v = ans[it.id]; if (v === 'done') done++; else if (v === 'na') na++; else open.push(it); });
    return { total: all.length, done: done, na: na, open: open };
  }
  function dcText(ans, date) {
    var c = dcCount(ans);
    return 'Discharge checklist (' + (date || todayISO()) + '): ' + c.done + '/' + c.total + ' done' + (c.na ? ', ' + c.na + ' N/A' : '') + '.' +
      (c.open.length ? ' Open: ' + c.open.map(function (it) { return it.text; }).join('; ') + '.' : ' All items done or not applicable.');
  }
  function dcLinks(it) {
    var out = (it.mh || []).map(function (k) { return '<a href="' + esc(mhHref(k)) + '" target="_blank" rel="noopener">MHact: ' + esc((MHTABS[k] || {}).label || k) + '</a>'; });
    (it.cards || []).forEach(function (c) { out.push('<a href="#/legal/card/' + esc(c) + '" data-dc-card="' + esc(c) + '">Pocket card</a>'); });
    return out.length ? '<p class="dc__links">' + out.join(' · ') + '</p>' : '';
  }
  TITLES.discharge = 'Discharge and social needs';
  VIEWS.discharge = function () {
    var ans = store.get('discharge.draft', {}) || {};
    var labels = []; dcSaved().concat(getResults()).forEach(function (r) { if (labels.indexOf(r.label) < 0) labels.push(r.label); });
    var saved = dcSaved().slice().sort(function (a, b) { return b.at - a.at; });
    return '<div class="wrap page dc"><header class="page__head"><h1>Discharge and social needs</h1><p>Work through the checklist before the discharge date, copy the summary into your note, and keep it under a code label until the patient goes home.</p></header>' +
      AID_NOTE +
      '<div class="callout callout--caution"><p class="callout__title">Not yet in this checklist</p>' + esc(DC.pending) + ' <a href="#/protocols/discharge">See the discharge orders in the first-year guide</a>.</div>' +
      '<form class="dc__form" autocomplete="off" onsubmit="return false">' + DC.sections.map(function (s) {
        return '<h2>' + esc(s.title) + '</h2><p class="muted">' + esc(s.intro) + '</p><div class="dc__list">' + s.items.map(function (it) {
          var v = ans[it.id] || 'open';
          return '<div class="card dc__item" id="dc-' + esc(it.id) + '"><p class="dc__t">' + esc(it.text) + '</p>' +
            (it.refer ? '<p class="dc__refer"><strong>Refer:</strong> ' + esc(it.refer) + '</p>' : '') + dcLinks(it) +
            '<div class="seg" role="radiogroup" aria-label="' + esc(it.text) + '">' + DC_STATES.map(function (st) {
              return '<label><input type="radio" name="dc-' + esc(it.id) + '" value="' + st[0] + '"' + (v === st[0] ? ' checked' : '') + '><span>' + st[1] + '</span></label>';
            }).join('') + '</div></div>';
        }).join('') + '</div>';
      }).join('') + '</form>' +
      '<div class="scorebar" id="dc-result" aria-live="polite"><div class="scorebar__main"><span class="scorebar__total" id="dc-total"></span><span class="scorebar__band" id="dc-open"></span></div>' +
        '<div class="scorebar__actions"><button type="button" class="btn btn--solid" id="dc-copy">Copy summary</button>' + (window.GDocs ? GDocs.button('id="dc-gdoc"') : '') + '<button type="button" class="btn" id="dc-clear">Clear</button></div><p class="scorebar__status muted" id="dc-status" role="status"></p></div>' +
      '<h2>Save to a code label</h2><div class="card save">' +
        '<label class="field" for="dc-label"><span>Code label (no names, initials or hospital numbers). Example: MW-B12 or ACIU1-03.</span><input id="dc-label" maxlength="24" list="dc-labels" value="' + esc(store.get('scales.lastLabel', '')) + '" placeholder="e.g. MW-B12"></label>' +
        '<datalist id="dc-labels">' + labels.map(function (l) { return '<option value="' + esc(l) + '">'; }).join('') + '</datalist>' +
        '<label class="field" for="dc-date"><span>Date</span><input type="date" id="dc-date" value="' + todayISO() + '"></label>' +
        '<p><button type="button" class="btn btn--solid" id="dc-save">Save checklist</button></p><p class="muted" id="dc-save-status" role="status"></p></div>' +
      '<h2>Saved checklists</h2>' + (saved.length ? '<div class="table-wrap"><table><thead><tr><th>Label</th><th>Date</th><th>Done</th><th>Still open</th><th></th></tr></thead><tbody>' + saved.map(function (r) {
          var c = dcCount(r.items || {});
          return '<tr><td>' + esc(r.label) + '</td><td>' + esc(r.date) + '</td><td>' + c.done + '/' + c.total + (c.na ? ' (' + c.na + ' N/A)' : '') + '</td><td>' + (c.open.length ? esc(c.open.map(function (it) { return it.text; }).join('; ')) : '—') + '</td>' +
            '<td><button type="button" class="link-btn" data-dc-load="' + r.at + '">Load</button> <button type="button" class="link-btn" data-dc-del="' + r.at + '">Delete</button></td></tr>';
        }).join('') + '</tbody></table></div><p class="muted small">Stored only on this device and in the backup file. Delete a checklist once the patient has gone home.</p>'
        : '<p class="muted">None yet. Saved checklists stay on this device and are included in the backup file.</p>') +
      '</div>';
  };
  AFTER.discharge = function () {
    var form = main.querySelector('.dc__form'); if (!form) return;
    var ans = store.get('discharge.draft', {}) || {};
    function refresh() {
      var c = dcCount(ans);
      document.getElementById('dc-total').textContent = c.done + ' / ' + c.total + ' done';
      document.getElementById('dc-open').textContent = c.open.length ? c.open.length + ' open' + (c.na ? ', ' + c.na + ' N/A' : '') : 'Ready' + (c.na ? ' (' + c.na + ' N/A)' : '');
    }
    form.addEventListener('change', function (e) {
      var m = /^dc-(\w+)$/.exec(e.target.name || ''); if (!m) return;
      if (e.target.value === 'open') delete ans[m[1]]; else ans[m[1]] = e.target.value;
      store.set('discharge.draft', ans); refresh();
    });
    document.getElementById('dc-copy').addEventListener('click', function () {
      var txt = dcText(ans), st = document.getElementById('dc-status');
      function ok() { st.textContent = 'Copied. Paste it into your note.'; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { st.textContent = txt; });
      else st.textContent = txt;
    });
    var gd = document.getElementById('dc-gdoc');
    if (gd) gd.addEventListener('click', function () { GDocs.save(dcDoc(ans)); });
    document.getElementById('dc-clear').addEventListener('click', function () {
      ans = {}; store.del('discharge.draft');
      Array.prototype.forEach.call(form.querySelectorAll('input[value="open"]'), function (i) { i.checked = true; });
      document.getElementById('dc-status').textContent = 'Cleared.'; refresh();
    });
    document.getElementById('dc-save').addEventListener('click', function () {
      var st = document.getElementById('dc-save-status'), lab = document.getElementById('dc-label'), l = cleanLabel(lab.value);
      if (!l) { st.textContent = 'Add a code label first.'; lab.focus(); return; }
      if (looksLikeName(l)) { st.textContent = 'That looks like a name. Use a code such as MW-B12 instead.'; lab.focus(); return; }
      if (!Object.keys(ans).length) { st.textContent = 'Mark at least one item first.'; return; }
      var date = document.getElementById('dc-date').value || todayISO();
      var rows = dcSaved().filter(function (r) { return r.label !== l; });   // one checklist per label: saving again replaces it
      rows.push({ label: l, date: date, at: Date.now(), items: JSON.parse(JSON.stringify(ans)) });
      store.set('discharge.saved', rows); store.set('scales.lastLabel', l);
      route({ keepScroll: true });
      var s2 = document.getElementById('dc-save-status'); if (s2) s2.textContent = 'Saved for ' + l + ' on ' + date + '.';
    });
    var cardLinks = main.querySelectorAll('[data-dc-card]');
    if (cardLinks.length) loadPocket(function () {
      if (!pocket.cards) return;
      Array.prototype.forEach.call(cardLinks, function (a) {
        var c = pocket.cards.filter(function (x) { return x.id === a.getAttribute('data-dc-card'); })[0];
        if (c) a.textContent = 'Pocket card: ' + c.title;
      });
    });
    refresh();
  };
  main.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-dc-load],[data-dc-del]') : null;
    if (!t) return;
    var at = Number(t.getAttribute('data-dc-load') || t.getAttribute('data-dc-del'));
    var row = dcSaved().filter(function (r) { return r.at === at; })[0]; if (!row) return;
    if (t.hasAttribute('data-dc-del')) {
      if (!window.confirm('Delete the saved checklist for ' + row.label + '?')) return;
      store.set('discharge.saved', dcSaved().filter(function (r) { return r.at !== at; }));
    } else {
      store.set('discharge.draft', JSON.parse(JSON.stringify(row.items || {}))); store.set('scales.lastLabel', row.label);
    }
    route({ keepScroll: !t.hasAttribute('data-dc-load') });
  });
  dcItems().forEach(function (it) {
    SEARCH_INDEX.push({ title: 'Discharge: ' + it.text, text: (it.refer || '') + ' discharge checklist social needs', href: '#/discharge', kind: 'Discharge' });
  });

  /* ----- ACIU/ER protocols and Meds (v0.8.0): the first-year guide, data/guide.js ----- */
  var GD = window.GUIDE || { groups: [], pages: [], meds: { classes: [], list: [], equiv: { groups: [] } } };
  var MEDS = GD.meds;
  function gText(s) { return rich(s); }
  function gCheck(txt) { return '<div class="callout callout--caution"><p class="callout__title">To confirm</p>' + gText(txt) + '</div>'; }
  function gBanner(short) {
    return GD.verified ? '' : short ? '<div class="callout callout--caution"><p class="callout__title">Pending Dr. Navarro’s review</p>From a senior’s guide, not an approved protocol. Check with your senior or consultant.</div>' : '<div class="callout callout--caution"><p class="callout__title">Pending Dr. Navarro’s review</p>From a senior resident’s first-year guide, not an approved MMWGH protocol. Check doses and orders with your senior or consultant. Items marked “To confirm” are blank, unclear or different from the drug label.</div>';
  }
  function gMixBanner(from) { return '<div class="callout callout--caution"><p class="callout__title">Pending Dr. Navarro’s review</p>' + from + ' This is not an approved MMWGH protocol. Check doses and orders with your senior or consultant.</div>'; }
  function gFoot() { return '<h2>Source</h2><div class="prose small"><p>' + esc(GD.source || '') + '</p></div>' + AID_NOTE; }
  function gList(items) {
    return '<ul class="gd__ul">' + items.map(function (i) {
      return typeof i === 'string' ? '<li>' + gText(i) + '</li>' : '<li>' + gText(i.t) + '<ul>' + i.sub.map(function (x) { return '<li>' + gText(x) + '</li>'; }).join('') + '</ul></li>';
    }).join('') + '</ul>';
  }
  function gBlock(b) {
    if (b.h) return '<h2>' + esc(b.h) + '</h2>';
    if (b.p) return '<p>' + gText(b.p) + '</p>';
    if (b.ul) return gList(b.ul);
    if (b.note) return '<div class="callout">' + gText(b.note) + '</div>';
    if (b.check) return gCheck(b.check);
    if (b.table) return '<div class="table-wrap' + (b.table.head.length > 3 ? ' gd__stack' : '') + '"><table><thead><tr>' + b.table.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + b.table.rows.map(function (r) {
      return '<tr>' + r.map(function (c, i) { return i ? '<td data-label="' + esc(b.table.head[i]) + '">' + gText(c) + '</td>' : '<th scope="row">' + gText(c) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    if (b.tool) return gTool(b.tool);
    if (b.extra) return '<section class="gd__extra"><p class="gd__tag">' + esc(b.extra.tag || 'Suggested addition, not in the senior’s guide') + '</p><h3>' + esc(b.extra.title) + '</h3>' + b.extra.blocks.map(function (x) {
      return x.links ? '<p class="gd__inline">' + x.links.map(function (l) { return '<a href="' + esc(l[0]) + '">' + esc(l[1]) + '</a>'; }).join('') + '</p>' : gBlock(x); }).join('') + gSrc(b.extra.src) + '</section>';
    if (b.refer) return '<section class="card gd__order"><h3>' + esc(b.refer.title) + '</h3>' + (b.refer.text ? '<p>' + gText(b.refer.text) + '</p>' : '') + '<div class="rf__pick">' + b.refer.to.map(function (l) { return '<a class="btn" href="#/refer/' + esc(l[0]) + '">' + esc(l[1]) + '</a>'; }).join('') + '</div></section>';
    if (b.links) return '<h2>Related</h2><div class="mh-links">' + b.links.map(function (l) { return '<a class="btn" href="' + esc(l[0]) + '">' + esc(l[1]) + '</a>'; }).join('') + '</div>';
    if (b.order) return '<section class="card gd__order"><div class="gd__orderhead"><h3>' + esc(b.order.title) + '</h3>' + (b.order.fill ? '<a class="btn" href="' + esc(b.order.fill) + '">Tick and edit</a>' : '') + '<button type="button" class="btn" data-copy-order="' + esc(b.order.id) + '" aria-label="Copy ' + esc(b.order.title.toLowerCase()) + '">Copy</button></div>' +
      '<ul class="gd__lines">' + b.order.lines.map(function (l) { return '<li' + (/^- /.test(l) ? ' class="is-sub"' : '') + '>' + esc(l.replace(/^- /, '')) + '</li>'; }).join('') + '</ul><p class="muted small" role="status" data-copy-status></p></section>';
    return '';
  }
  function gSrc(src) {
    return '<p class="muted small">' + (src && src.length ? 'Source: ' + src.map(function (x) { return '<a href="' + esc(x[0]) + '" target="_blank" rel="noopener">' + esc(x[1]) + '</a>'; }).join('; ') + '.' : 'General clinical practice, no single source. Check with your senior.') + '</p>';
  }
  /* Small calculators. Nothing typed here is saved. OPU and reassessment days: Monday to Friday except Thursday (from the guide). */
  function gTool(k) {
    if (k === 'anc') return '<section class="card gd__tool" data-tool="anc"><h3>ANC calculator</h3><p class="muted small">ANC = WBC × neutrophils % × 10. Nothing you type is saved.</p><div class="gd__fields"><label class="field"><span>WBC (×10⁹/L)</span><input type="number" inputmode="decimal" min="0" step="any" data-in="wbc"></label><label class="field"><span>Neutrophils or segmenters (%)</span><input type="number" inputmode="decimal" min="0" max="100" step="any" data-in="neu"></label><label class="field"><span>Bands or stabs (%), if reported</span><input type="number" inputmode="decimal" min="0" max="100" step="any" data-in="band"></label></div><p role="status" data-out></p></section>';
    if (k === 'mentzer') return '<section class="card gd__tool" data-tool="mentzer"><h3>Mentzer index</h3><div class="gd__fields"><label class="field"><span>MCV (fL)</span><input type="number" inputmode="decimal" min="0" step="any" data-in="mcv"></label><label class="field"><span>RBC (million/µL, same as ×10¹²/L)</span><input type="number" inputmode="decimal" min="0" step="any" data-in="rbc"></label></div><p role="status" data-out></p></section>';
    return '<section class="card gd__tool" data-tool="' + k + '"><h3>' + (k === 'reassess' ? 'Find the reassessment date' : 'Find the follow-up date') + '</h3><div class="gd__fields"><label class="field"><span>' + (k === 'reassess' ? 'Date of transfer' : 'Date of discharge') + '</span><input type="date" data-in="date" value="' + todayISO() + '"></label></div><p role="status" data-out></p></section>';
  }
  function gOkDay(d) { var w = d.getDay(); return w !== 0 && w !== 6 && w !== 4; }
  function gDays(d) {   // the nearest allowed day; two when equally near (a Thursday)
    if (gOkDay(d)) return [d];
    for (var n = 1; n < 7; n++) {
      var out = [-n, n].map(function (k) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + k); }).filter(gOkDay);
      if (out.length) return out;
    }
    return [d];
  }
  function gMonthOn(d) {   // same day next month, or that month's last day (31 January -> end of February)
    var last = new Date(d.getFullYear(), d.getMonth() + 2, 0).getDate();
    return new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), last));
  }
  function ancText(wbc, neu, band) {   // cut-offs: ACIU rounds (2,000 and 1,500) beside the US clozapine label (1,500, 1,000 and 500)
    var w = parseFloat(wbc), n = parseFloat(neu), b = band === '' ? 0 : parseFloat(band);
    if (!(w > 0) || !(n >= 0) || !(b >= 0)) return 'Enter the WBC and the neutrophils.';
    if (w > 100) return 'Check the WBC. Enter it in ×10⁹/L: 5,000 per µL is 5.0.';
    var frac = n > 0 && n <= 1;   // some labs print 0.65 for 65%
    if (frac) { n *= 100; if (b <= 1) b *= 100; }
    if (n + b > 100) return 'Check the percentages. Together they cannot be above 100.';
    var a = Math.round(w * (n + b) * 10);
    var say = a < 500 ? ['Below 500: severe neutropenia', 'US label: **stop clozapine**, count daily, and get a hematology consult. Call your consultant now.']
      : a < 1000 ? ['500 to 999: moderate neutropenia', 'US label: **interrupt clozapine**, count daily, and get a hematology consult. Call your consultant now.']
      : a <= 1500 ? ['1,500 or below', 'Rounds: **shift to another medicine**. US label: below 1,500, repeat within 24 hours, then count 3 times a week. Call your consultant today.']
      : a < 2000 ? ['Below 2,000', 'Rounds: **repeat the CBC**, and consider another medicine. Tell your senior.']
      : ['2,000 or above', 'Above the cut-off given on rounds. Continue the usual schedule.'];
    return '<strong>ANC ' + a.toLocaleString('en-US') + ' per µL</strong>. ' + esc(say[0]) + '.<br>' + gText(say[1]) + (frac ? '<br><span class="muted">' + esc(neu) + ' was read as ' + Math.round(n * 10) / 10 + '%.</span>' : '') +
      '<br><span class="muted">Fever, sore throat or mouth sores on clozapine: urgent CBC, whatever the last count was.</span>';
  }
  function gRunTool(box) {
    var k = box.getAttribute('data-tool'), out = box.querySelector('[data-out]');
    function val(n) { return box.querySelector('[data-in="' + n + '"]').value; }
    if (k === 'anc') { out.innerHTML = ancText(val('wbc'), val('neu'), val('band')); return; }
    if (k === 'mentzer') {
      var a = parseFloat(val('mcv')), b = parseFloat(val('rbc'));
      if (!(a > 0 && b > 0)) { out.textContent = 'Enter both values.'; return; }
      if (b > 10 || a < 40 || a > 150) { out.textContent = 'Check the values: MCV is usually 60 to 120, and RBC 2 to 7.'; return; }
      var x = a / b;
      out.innerHTML = '<strong>' + (Math.floor(x * 10) / 10).toFixed(1) + '</strong>. ' + (x < 13 ? 'Below 13: request a PBS and refer to GMS. <button type="button" class="btn" data-mentzer="Mentzer index ' + (Math.floor(x * 10) / 10).toFixed(1) + ' (MCV ' + a + ' fL, RBC ' + b + ')">Write the GMS message</button>' : '13 or above: the guide gives no further step. Ask your senior.');
      return;
    }
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val('date'));
    if (!m) { out.textContent = 'Choose a date.'; return; }
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    function f(x) { return x.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }
    function line(label, t) {
      var o = gDays(t);
      return '<strong>' + label + ': ' + esc(o.map(f).join(' or ')) + '</strong>' + (gOkDay(t) ? '' : '<br><span class="muted">The exact day, ' + esc(f(t)) + ', is a Thursday or weekend.</span>');
    }
    out.innerHTML = (k === 'reassess' ? line('Reassess', new Date(d.getFullYear(), d.getMonth(), d.getDate() + 3))
      : line('1 month', gMonthOn(d)) + '<br>' + line('2 weeks (HAMA)', new Date(d.getFullYear(), d.getMonth(), d.getDate() + 14))) + '<br><span class="muted">Holidays are not checked.</span>';
  }
  AFTER.meds = AFTER.protocols = function () { Array.prototype.forEach.call(main.querySelectorAll('.gd__tool'), gRunTool); };
  main.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-mentzer]') : null; if (b) Refer.mentzer(b.getAttribute('data-mentzer')); });
  main.addEventListener('input', function (e) { var b = e.target.closest ? e.target.closest('.gd__tool') : null; if (b) gRunTool(b); });
  function gFlat(b) {   // plain words for search
    if (b.extra) return b.extra.title + ' ' + b.extra.blocks.map(gFlat).join(' ');
    if (b.table) return b.table.rows.map(function (r) { return r.join(' '); }).join(' ');
    if (b.tool === 'anc') return 'ANC calculator absolute neutrophil count WBC clozapine';
    if (b.tool === 'mentzer') return 'Mentzer index calculator MCV RBC';
    if (b.order) return b.order.title + ' ' + b.order.lines.join(' ');
    if (b.ul) return b.ul.map(function (i) { return typeof i === 'string' ? i : i.t + ' ' + i.sub.join(' '); }).join(' ');
    if (b.refer) return b.refer.title + ' ' + b.refer.to.map(function (l) { return l[1]; }).join(' ');
    return b.h || b.p || b.note || b.check || '';
  }
  function gPage(id) { for (var i = 0; i < GD.pages.length; i++) if (GD.pages[i].id === id) return GD.pages[i]; return null; }
  TITLES.protocols = 'ACIU/ER protocols';
  VIEWS.protocols = function (id) {
    if (id) {
      var pg = gPage(id); if (!pg) return missingView();
      return '<div class="wrap page gd">' + crumb('#/protocols', 'ACIU/ER protocols') + '<header class="page__head"><h1>' + esc(pg.title) + '</h1><p>' + esc(pg.sum) + '</p>' + presentLink('p-' + pg.id, pg.title) + (window.GDocs && GDocs.ready ? '<p class="gd__save">' + GDocs.button('data-gdoc="guide"') + '</p>' : '') + '</header>' +
        (pg.extra ? '<div class="callout callout--caution"><p class="callout__title">Suggested addition, not in the senior’s guide</p>Pending Dr. Navarro’s review. This is general information and not an MMWGH protocol. Call your senior or consultant.</div>' : pg.rounds ? gMixBanner('From ward rounds, expanded from Kaplan and other sources. Each box says where it came from.') : gBanner(true)) +
        '<div class="gd__body">' + pg.blocks.map(gBlock).join('') + '</div>' + (pg.extra ? '<h2>Source</h2>' + gSrc(pg.src) + AID_NOTE : pg.rounds ? '<h2>Source</h2><div class="prose small"><p>' + esc(GD.roundsSource) + '</p></div>' + AID_NOTE : gFoot()) + '</div>';
    }
    return '<div class="wrap page gd"><header class="page__head"><h1>ACIU/ER protocols</h1><p>What to do and what to write on duty at the ACIU and ER triage.</p>' + presentAll() + '</header>' + gBanner() +
      GD.groups.map(function (g) {
        return '<h2>' + esc(g[1]) + '</h2><div class="sit-list">' + GD.pages.filter(function (p) { return p.group === g[0]; }).map(function (p) {
          return '<a class="row sit" href="#/protocols/' + esc(p.id) + '">' + icon(p.icon, 'sit__ico') + '<span><h3>' + esc(p.title) + (p.extra ? ' <span class="gd__flag gd__flag--add">Added</span>' : p.rounds ? ' <span class="gd__flag gd__flag--add">Rounds</span>' : '') + '</h3><p>' + esc(p.sum) + '</p></span><span class="sit__go" aria-hidden="true">›</span></a>';
        }).join('') + '</div>';
      }).join('') +
      '<p><a class="btn" href="#/meds">Medicines and doses</a></p>' +
      '<p class="muted"><span class="gd__flag gd__flag--add">Added</span> marks pages that are not in the senior’s guide. <span class="gd__flag gd__flag--add">Rounds</span> marks pages from ward rounds, expanded from Kaplan.</p>' + AID_NOTE + '</div>';
  };
  main.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-copy-order]') : null; if (!b) return;
    var id = b.getAttribute('data-copy-order'), o = null, st = b.closest('.gd__order').querySelector('[data-copy-status]');
    GD.pages.concat(MEDS.list).forEach(function (p) { (p.blocks || []).forEach(function (x) { if (x.order && x.order.id === id) o = x.order; }); });
    if (!o) return;
    function bad() { st.textContent = 'Could not copy. Select the text above instead.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(o.lines.join('\n')).then(function () { st.textContent = 'Copied. Fill in the blanks and remove what does not apply.'; }, bad);
    else bad();
  });

  /* ----- Referrals, endorsement and admitting orders (v0.10.0): js/refer.js, wording in data/referrals.js ----- */
  function saveFile(text, name, done) {
    var file = null; try { file = new File([text], name, { type: 'application/json' }); } catch (e) {}
    if (isStandalone() && file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).then(function () { done(true); }, function () { done(false); }); return; }
    var url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000); done(true);
  }
  function isStandalone() { return !!(navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)); }
  Refer.init({ main: main, esc: esc, icon: icon, crumb: crumb, missingView: missingView, today: todayISO, version: META.version, saveFile: saveFile,
    standaloneIOS: function () { return !!navigator.standalone; }, rerender: function () { route({ keepScroll: true }); } });
  TITLES.refer = 'Referrals and endorsement';
  VIEWS.refer = function (id, preset) { return Refer.view(id, preset); };
  AFTER.refer = function () { Refer.after(); };
  Refer.index().forEach(function (r) { SEARCH_INDEX.push(r); });

  var medCls = '';
  function medById(id) { for (var i = 0; i < MEDS.list.length; i++) if (MEDS.list[i].id === id) return MEDS.list[i]; return null; }
  function medClsName(c) { for (var i = 0; i < MEDS.classes.length; i++) if (MEDS.classes[i][0] === c) return MEDS.classes[i][1]; return c; }
  function medBooks(b) {   // data/meds-more.js: textbook notes, kept apart from the guide and from rounds
    if (!b) return '';
    function row(label, a) { a = typeof a === 'string' ? [a] : a || []; return a.length ? '<div class="gd__row"><dt>' + label + '</dt><dd>' + (a.length > 1 ? gList(a) : gText(a[0])) + '</dd></div>' : ''; }
    var src = [];
    if (b.k) src.push(['https://isaymotion.github.io/KaplanStudy/#/drugs/' + b.k, 'Kaplan Study drug page']);
    if (b.s) src.push(['https://isaymotion.github.io/Stahl/#/drugs/' + b.s, 'Stahl drug page']);
    return '<h2>More from the books</h2><p class="muted small">Textbook ranges for study. They are not MMWGH orders.</p><dl class="card gd__med">' + row('Used for', b.use) + row('How it works', b.how) + row('Textbook dose', b.dose) + row('Side effects', b.se) + row('Monitor', b.mon) + row('Interactions', b.int) + row('Remember', b.tip) + '</dl>' + gSrc(src.concat(b.src || []));
  }
  function medBooksText(b) { return b ? [].concat(b.use, b.how, b.dose, b.se, b.mon, b.int, b.tip) : []; }
  TITLES.meds = 'Meds';
  VIEWS.meds = function (id) {
    if (id === 'equivalents') return equivView();
    var mp = (MEDS.pages || []).filter(function (x) { return x.id === id; })[0];
    if (mp) return '<div class="wrap page gd">' + crumb('#/meds', 'Meds') + '<header class="page__head"><h1>' + esc(mp.title) + '</h1><p>' + esc(mp.sum) + '</p>' + presentLink('m-' + mp.id, mp.title) + '</header>' + gMixBanner('Put together from ward rounds, the first-year guide, Kaplan, Stahl and drug labels.') +
      '<div class="gd__body">' + mp.blocks.map(gBlock).join('') + '</div><h2>Source</h2>' + gSrc(mp.src) + AID_NOTE + '</div>';
    if (id) {
      var m = medById(id); if (!m) return missingView();
      function row(label, a) { return '<div class="gd__row"><dt>' + label + '</dt><dd>' + (a.length ? (a.length > 1 ? gList(a) : gText(a[0])) : '<span class="muted">Not in the guide</span>') + '</dd></div>'; }
      return '<div class="wrap page gd">' + crumb('#/meds', 'Meds') + '<header class="page__head"><h1>' + esc(m.name) + '</h1><p>' + esc(medClsName(m.cls)) + '</p>' + presentLink('m-' + m.id, m.name) + '</header>' + gMixBanner('The first card is from a senior’s guide. Notes from rounds and from books are labelled below it.') +
        '<dl class="card gd__med">' + row('Dose', m.dose) + row('Available as', m.forms) + row('Notes', m.notes) + row('Adverse effects', m.ae) + '</dl>' +
        (m.rounds ? '<section class="gd__extra"><p class="gd__tag">From ACIU rounds, 1 January 2027</p>' + gList(m.rounds) + '</section>' : '') +
        (m.check || []).map(gCheck).join('') + (m.blocks || []).filter(function (x) { return !x.links; }).map(gBlock).join('') + medBooks(m.books) +
        (m.blocks || []).filter(function (x) { return x.links; }).map(gBlock).join('') + gFoot() + '</div>';
    }
    var cls = MEDS.classes.filter(function (c) { return !medCls || c[0] === medCls; });
    return '<div class="wrap page gd"><header class="page__head"><h1>Meds</h1><p>Doses, formats and adverse effects from the first-year guide, with notes from rounds, Kaplan and Stahl.</p>' + presentAll() + '</header>' + gBanner() +
      (MEDS.avoid ? '<h2>Medicines to avoid</h2><ul class="gd__ul">' + MEDS.avoid.map(function (a) { return '<li><strong>' + esc(a[0]) + ':</strong> <a href="#/meds/' + esc(a[2]) + '">' + esc(a[1]) + '</a>.</li>'; }).join('') + '</ul>' : '') +
      (MEDS.adjust ? '<h2>Adjusting doses</h2>' + gList(MEDS.adjust) : '') +
      ((MEDS.pages || []).length ? '<h2>Compare and look up</h2><div class="sit-list">' + MEDS.pages.map(function (p) { return '<a class="row sit" href="#/meds/' + esc(p.id) + '">' + icon(p.icon, 'sit__ico') + '<span><h3>' + esc(p.title) + '</h3><p>' + esc(p.sum) + '</p></span><span class="sit__go" aria-hidden="true">›</span></a>'; }).join('') + '</div>' : '') +
      '<div class="filters" role="group" aria-label="Filter by class"><button type="button" class="filter" data-med-cls="" aria-pressed="' + (!medCls) + '">All</button>' + MEDS.classes.map(function (c) {
        return '<button type="button" class="filter" data-med-cls="' + esc(c[0]) + '" aria-pressed="' + (medCls === c[0]) + '">' + esc(c[1]) + '</button>'; }).join('') + '</div>' +
      cls.map(function (c) {
        return '<h2>' + esc(c[1]) + '</h2><div class="sit-list">' + MEDS.list.filter(function (m) { return m.cls === c[0]; }).map(function (m) {
          return '<a class="row sit" href="#/meds/' + esc(m.id) + '">' + icon('pill', 'sit__ico') + '<span><h3>' + esc(m.name) + (m.check ? ' <span class="gd__flag">To confirm</span>' : '') + '</h3><p>' + (m.dose.length ? esc(m.dose.join('; ')) : 'No dose in the guide') + '</p></span><span class="sit__go" aria-hidden="true">›</span></a>';
        }).join('') + '</div>';
      }).join('') +
      '<h2>Tables</h2><div class="sit-list"><a class="row sit" href="#/meds/equivalents">' + icon('list', 'sit__ico') + '<span><h3>' + esc(MEDS.equiv.title) + '</h3><p>' + esc(MEDS.equiv.base) + '</p></span><span class="sit__go" aria-hidden="true">›</span></a></div>' + gFoot() + '</div>';
  };
  function equivView() {
    var q = MEDS.equiv;
    return '<div class="wrap page gd">' + crumb('#/meds', 'Meds') + '<header class="page__head"><h1>' + esc(q.title) + '</h1><p>' + esc(q.base) + '</p>' + presentLink('m-equivalents', q.title) + '</header>' + gBanner(true) + gCheck(q.check) +
      q.groups.map(function (g) {
        return '<h2>' + esc(g[0]) + '</h2><div class="table-wrap"><table><thead><tr><th>Medicine</th><th>Dose equivalent (mg)</th></tr></thead><tbody>' + g[1].map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      }).join('') + gFoot() + '</div>';
  }
  main.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-med-cls]') : null; if (!b) return;
    medCls = b.getAttribute('data-med-cls'); route({ keepScroll: true });
  });
  GD.pages.forEach(function (p) { SEARCH_INDEX.push({ title: p.title, text: (p.sum + ' ' + p.blocks.map(gFlat).join(' ')).replace(/\*\*/g, ''), href: '#/protocols/' + p.id, kind: 'Protocol' }); });
  if (MEDS.avoid) SEARCH_INDEX.push({ title: 'Medicines to avoid, adjusting doses', text: MEDS.avoid.map(function (a) { return a[0] + ': ' + a[1]; }).concat(MEDS.adjust || []).join(' ').replace(/\*\*/g, ''), href: '#/meds', kind: 'Med' });
  MEDS.list.forEach(function (m) { SEARCH_INDEX.push({ title: m.name, text: [medClsName(m.cls)].concat(m.dose, m.forms, m.notes, m.ae, m.rounds || [], medBooksText(m.books), (m.blocks || []).map(gFlat).filter(Boolean)).join('; ').replace(/\*\*/g, ''), href: '#/meds/' + m.id, kind: 'Med' }); });
  (MEDS.pages || []).forEach(function (p) { SEARCH_INDEX.push({ title: p.title, text: (p.sum + ' ' + p.blocks.map(gFlat).join(' ')).replace(/\*\*/g, ''), href: '#/meds/' + p.id, kind: 'Med' }); });
  if (window.GDocs && GDocs.ready) SEARCH_INDEX.push({ title: 'Google account', text: 'Sign in with Google, sign out, use another account, save to Google Docs, export, Drive', href: '#/about', kind: 'Settings' });
  if (MEDS.equiv.title) SEARCH_INDEX.push({ title: MEDS.equiv.title, text: MEDS.equiv.base + ' ' + MEDS.equiv.groups.map(function (g) { return g[1].map(function (r) { return r[0]; }).join(' '); }).join(' '), href: '#/meds/equivalents', kind: 'Med' });

  /* ----- Present mode (v0.12.0): slides in js/talks.js, the screen itself in js/present.js (the engine from Kaplan Study) ----- */
  function presentLink(id, what) { return '<p class="g-present"><a class="btn btn--solid" href="#/present/' + esc(id) + '" aria-label="Present ' + esc(what) + ' as slides">' + icon('screen', 'btn-ico') + 'Present</a><span>Shows this page as slides.</span></p>'; }
  function presentAll() { return '<p class="g-present"><a class="btn" href="#/present">' + icon('screen', 'btn-ico') + 'Present</a><span>Show a topic as slides, for a report or a teaching session.</span></p>'; }
  var talkView = { key: null, cleanup: null };
  function endTalk() { var f = talkView.cleanup; talkView.key = null; talkView.cleanup = null; if (f) f(); }
  window.SP = { _app: {
    store: store, esc: esc, fmt: rich, plain: function (s) { return String(s == null ? '' : s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\[\[(.+?)\]\]/g, '$1'); },
    main: main, view: talkView, route: function () { route(); }, setView: function (key, html) { talkView.key = key; main.innerHTML = html; },
    block: gBlock, list: gList, check: gCheck, medClass: medClsName, icon: icon, aidNote: AID_NOTE,
    APP: APP_NAME, BOOK: APP_NAME, ATTRIBUTION: ATTRIBUTION,
    talkSlides: Talks.slides, talkName: function (talk) { return talk.over; }, talkUrl: function (talk) { return '#/present/' + talk.id; }, talkExit: function (talk, sec) { return sec || talk.back; }
  } };
  TITLES.present = 'Present';
  VIEWS.present = function (id) { return !id ? Talks.index() : Talks.get(id) ? '<div class="wrap page"><p class="muted">Opening the slides…</p></div>' : missingView(); };
  AFTER.present = function (id, at) {
    var talk = id && Talks.get(id); if (!talk) return;
    if (window.SP.chapterRoutes) window.SP.chapterRoutes.present(talk, at);
    else talkView.key = 'missing';   // js/present.js is still loading: it opens this page again when it is in
  };
  SEARCH_INDEX.push({ title: 'Present mode', text: 'Show a protocol or medicine as slides, slideshow, teaching, report, presenter window, PowerPoint, projector', href: '#/present', kind: 'Screen' });

  /* ----- Tabs still to build (placeholders so the shell shows the whole plan) ----- */
  var COMING = {
    posts: { title: 'By post', text: 'Open MW, FW, GND, ACIU 1 and 2, ER triage or OPU and see that post’s most-used tools first.', next: 'Legal situations can already be filtered by post.' }
  };
  Object.keys(COMING).forEach(function (k) {
    var c = COMING[k];
    TITLES[k] = c.title;
    VIEWS[k] = function () {
      return '<div class="wrap page"><header class="page__head"><h1>' + esc(c.title) + '</h1><p>' + esc(c.text) + '</p></header>' +
        '<div class="empty"><h2>Coming soon</h2><p>' + esc(c.next) + '</p><p><a class="btn btn--solid" href="#/legal">Open Legal</a></p></div></div>';
    };
  });

  /* ===== Study-app features (flashcards, quiz, spaced repetition) are intentionally NOT included.
     Copy them from the Stahl / DSMVapp repos or /tmp/isaymotion-extract/js-patterns.md section 8 when needed. ===== */

  /* ===== Router ===== */
  function parts() {
    var h = location.hash.replace(/^#\/?/, '');
    return h.split('/').filter(Boolean).map(function (p) { try { return decodeURIComponent(p); } catch (e) { return p; } });
  }
  function titleFor(key) {
    if (has(TITLES, key)) return TITLES[key];
    if (has(SHELL_TITLES, key)) return t(SHELL_TITLES[key]);
    for (var i = 0; i < NAV.length; i++) if (NAV[i].href === '#/' + key) return navLabel(NAV[i]);
    return key;
  }
  function setView(key, html, title) {
    main.innerHTML = html;
    document.title = title ? title + ' — ' + APP_NAME : APP_NAME;
    buildNav();
    updateNavBadges();
  }
  function route(opts) {
    opts = opts || {};
    closeSuggest(); closeDrawer(); endTalk();
    var p = parts(), key = p.length ? p[0] : 'home', restoreY = null;
    if (!opts.keepScroll) {
      scrollMemo[scrollKey] = window.scrollY;                 // the page we are leaving
      scrollKey = location.hash || '#/';
      restoreY = fromHistory && scrollMemo.hasOwnProperty(scrollKey) ? scrollMemo[scrollKey] : null;
      fromHistory = false;
    }
    var html, title, args = p.slice(1);
    if (key !== 'missing' && Object.prototype.hasOwnProperty.call(VIEWS, key) && typeof VIEWS[key] === 'function') {
      html = VIEWS[key].apply(null, args); title = titleFor(key);
    } else {
      key = 'missing'; html = missingView(); title = t('notfound.title');
    }
    setView(key, html, title);
    if (AFTER[key]) AFTER[key].apply(null, args);
    if (opts.focus) main.focus({ preventScroll: true });
    if (opts.keepScroll) return;
    if (restoreY !== null) { window.requestAnimationFrame(function () { window.scrollTo(0, restoreY); }); return; }
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', function () { syncHist(); route({ focus: true }); });
  main.addEventListener('change', function (e) {   // About > Settings
    var n = e.target && e.target.name, v = e.target && e.target.value;
    if (n === 'lang') { setLang(v); var again = main.querySelector('input[name="lang"]:checked'); if (again) again.focus(); }
    else if (n === 'theme') setTheme(v);
    else if (n === 'skin' && window.Skins) Skins.set(v);
    else if (n === 'aboutTextSize') { store.set('textSize', v); applyTextSize(v); }
  });
  main.addEventListener('click', function (e) {
    var f = e.target.closest ? e.target.closest('.search-page .filter[data-kind]') : null;
    if (f) { searchKind = f.getAttribute('data-kind'); route({ keepScroll: true }); }
  });

  /* ===== Mobile tab bar: hides on scroll down, shows on scroll up ===== */
  (function initTabbar() {
    var lastY = window.scrollY, hold = 0, ticking = false;
    // Guard both: classList.add/remove rewrite the attribute even when nothing changes,
    // which would re-fire the MutationObserver below forever.
    function show() { if (document.body.classList.contains('tabbar-hidden')) document.body.classList.remove('tabbar-hidden'); }
    function hide() { if (!document.body.classList.contains('tabbar-hidden')) document.body.classList.add('tabbar-hidden'); }
    function update() {
      ticking = false;
      var y = window.scrollY, dy = y - lastY, max = document.documentElement.scrollHeight - window.innerHeight;
      var a = document.activeElement;
      var typing = !!(a && a.matches && a.matches('input, textarea, select'));
      if (Date.now() < hold || document.body.classList.contains('drawer-open') || typing || y < 80 || y > max - 80) { show(); lastY = y; }
      else if (dy > 10) { hide(); lastY = y; }
      else if (dy < -6) { show(); lastY = y; }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('hashchange', function () { hold = Date.now() + 700; show(); });
    document.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('input, textarea, select')) show(); });
    new MutationObserver(function () { if (document.body.classList.contains('drawer-open')) show(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  })();

  /* ===== Backup: export / import / undo (everything stored under PREFIX) ===== */
  var BK_APP = 'wardkit', BK_UNDO = BK_APP + ':undo-import';
  function bkCollect() {
    var data = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PREFIX) === 0) data[k.slice(PREFIX.length)] = localStorage.getItem(k);
      }
    } catch (e) {}
    return data;
  }
  function bkReplace(data) {
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PREFIX) === 0) keys.push(k); }
    keys.forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(data).forEach(function (k) { localStorage.setItem(PREFIX + k, data[k]); });
  }
  function bkSummary(data) {
    var n = Object.keys(data || {}).filter(function (k) { return k !== 'lastBackup'; }).length;
    return n ? tf(n === 1 ? 'backup.item1' : 'backup.itemN', { n: n }) : t('backup.nothing');
  }
  function bkDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString(locale(), { year: 'numeric', month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit' });
  }
  function bkStatus(msg, isErr) {
    var el = document.getElementById('bk-status');
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('is-error', !!isErr);
  }
  function bkPaint() {
    var meta = document.getElementById('bk-meta'), un = document.getElementById('bk-undo');
    var last = store.get('lastBackup', null);
    if (meta) meta.textContent = tf('backup.onDevice', { summary: bkSummary(bkCollect()) }) + ' ' + (last && bkDate(last) ? tf('backup.lastExported', { date: bkDate(last) }) : t('backup.notExported'));
    var has = false;
    try { has = !!localStorage.getItem(BK_UNDO); } catch (e) {}
    if (un) un.hidden = !has;
  }
  function bkExport() {
    var now = new Date();
    store.set('lastBackup', now.toISOString());
    var data = bkCollect();
    var payload = { app: BK_APP, format: 1, exported: now.toISOString(), attribution: ATTRIBUTION, summary: bkSummary(data), data: data };
    var name = BK_APP + '-backup-' + now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate()) + '.json';
    var json = JSON.stringify(payload, null, 1);
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    var file = null;
    try { file = new File([json], name, { type: 'application/json' }); } catch (e) {}
    if (standalone && file && navigator.canShare && navigator.canShare({ files: [file] })) {
      // Installed apps on phones cannot always download files; the share sheet can save to Files or send it on.
      navigator.share({ files: [file], title: tf('backup.shareTitle', { app: APP_NAME }) }).then(function () {
        bkStatus(t('backup.shared')); bkPaint();
      }).catch(function () { bkStatus(t('backup.exportCancelled')); });
      return;
    }
    var url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    var a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    bkStatus(tf('backup.saved', { name: name }));
    bkPaint();
  }
  function bkImport(file) {
    if (!file) return;
    var reader = new FileReader();
    var bad = tf('backup.notBackup', { app: APP_NAME });
    reader.onerror = function () { bkStatus(t('backup.unreadable'), true); };
    reader.onload = function () {
      var p;
      try { p = JSON.parse(reader.result); } catch (e) { bkStatus(bad, true); return; }
      var ok = p && p.app === BK_APP && p.data && typeof p.data === 'object' &&
        Object.keys(p.data).every(function (k) { return typeof p.data[k] === 'string' && k.length < 80; });
      if (ok) Object.keys(p.data).forEach(function (k) { try { JSON.parse(p.data[k]); } catch (e) { ok = false; } });
      if (!ok) { bkStatus(bad, true); return; }
      var msg = tf('backup.confirmImport', { date: bkDate(p.exported) || t('backup.unknownDate'), backup: bkSummary(p.data), device: bkSummary(bkCollect()) });
      if (!window.confirm(msg)) { bkStatus(t('backup.importCancelled')); return; }
      try {
        localStorage.setItem(BK_UNDO, JSON.stringify({ saved: new Date().toISOString(), data: bkCollect() }));
        bkReplace(p.data);
      } catch (e) { bkStatus(t('backup.importFailed'), true); return; }
      bkStatus(t('backup.imported'));
      setTimeout(function () { location.reload(); }, 700);
    };
    reader.readAsText(file);
  }
  function bkUndo() {
    var snap; try { snap = JSON.parse(localStorage.getItem(BK_UNDO)); } catch (e) {}
    if (!snap || !snap.data) { bkPaint(); return; }
    if (!window.confirm(tf('backup.confirmUndo', { summary: bkSummary(snap.data) }))) return;
    try { bkReplace(snap.data); localStorage.removeItem(BK_UNDO); } catch (e) { bkStatus(t('backup.undoFailed'), true); return; }
    bkStatus(t('backup.restored'));
    setTimeout(function () { location.reload(); }, 700);
  }
  (function initBackup() {
    var ex = document.getElementById('bk-export'), fi = document.getElementById('bk-file'), un = document.getElementById('bk-undo');
    if (!ex || !fi) return;
    ex.addEventListener('click', bkExport);
    fi.addEventListener('change', function () { bkImport(fi.files && fi.files[0]); fi.value = ''; });
    if (un) un.addEventListener('click', bkUndo);
    bkPaint();
  })();

  /* ===== Language switching: static markup (data-i18n / data-i18n-attr in index.html), then re-render ===== */
  function applyStatic() {
    document.documentElement.setAttribute('lang', lang);
    var els = document.querySelectorAll('[data-i18n]'), i, v;
    for (i = 0; i < els.length; i++) { v = t(els[i].getAttribute('data-i18n')); if (v !== els[i].getAttribute('data-i18n')) els[i].textContent = v; }
    els = document.querySelectorAll('[data-i18n-attr]');
    for (i = 0; i < els.length; i++) {
      var pairs = els[i].getAttribute('data-i18n-attr').split(';');
      for (var j = 0; j < pairs.length; j++) {
        var at = pairs[j].indexOf(':'), key = pairs[j].slice(at + 1);
        if (at > 0 && t(key) !== key) els[i].setAttribute(pairs[j].slice(0, at), t(key));
      }
    }
    var brand = document.querySelector('.brand');
    if (brand) brand.setAttribute('aria-label', tf('brand.home', { name: APP_NAME }));
    var panel = document.getElementById('textSizePanel');
    if (panel) panel.setAttribute('aria-label', t('textsize.title'));
    labelCollapse();
    applyTheme(getTheme());
  }
  function setLang(l) {
    lang = l === 'tl' ? 'tl' : 'en';
    store.set('lang', lang);
    applyStatic();
    bkPaint();
    var panel = document.getElementById('textSizePanel');
    if (panel && !panel.hidden) { panel.hidden = true; var tb = document.getElementById('textSizeBtn'); if (tb) tb.setAttribute('aria-expanded', 'false'); }
    route({ keepScroll: true });   // re-render the current view and the menu in the new language
  }

  /* ===== Start ===== */
  applyStatic();
  route();

  /* ===== Service worker (https or localhost only) ===== */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
