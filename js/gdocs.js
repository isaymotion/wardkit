/* Save to Google Docs: signs in with the user's own Google account and creates a Google Doc in their Drive.
   Load BEFORE js/app.js: on return from Google's sign-in page it must read and clean the address before the router runs.

   - Google sends the browser back to this app's address with a short-lived access (about an hour, this tab only).
     Same-window sign-in on purpose: pop-ups often fail in Home Screen apps.
   - Permission is drive.file: the app can see and create only its own files, never the rest of the Drive.
   - The page is sent to Google as HTML and Google turns it into an editable Doc. Nothing goes to any other server.
   - The keys here do NOT start with wardkit:v1:, so they never go into a backup file.
   - Google Cloud Console > Clients > this client > Authorized redirect URIs must list the app's address,
     https://isaymotion.github.io/wardkit/ (with the last slash). The client is shared with PsychInterview. */
(function () {
  'use strict';
  var CLIENT_ID = '1068943143553-1gs63rn2kklavbpoe8krsg652o81av0u.apps.googleusercontent.com';   // public by design, not a secret. '' hides every Google button.
  var FOLDER = 'Ward Kit', K = 'wardkit:google.', API = 'https://www.googleapis.com/';
  var DOC = 'application/vnd.google-apps.document', DIR = 'application/vnd.google-apps.folder';
  var WAIT = 15 * 60000;   // a save that waits for sign-in is dropped after 15 minutes
  var note = '', resume = null, dlg = null;

  function box(area) {
    return {
      get: function (k) { try { return JSON.parse(window[area].getItem(K + k)); } catch (e) { return null; } },
      set: function (k, v) { try { if (v == null) window[area].removeItem(K + k); else window[area].setItem(K + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
    };
  }
  var tab = box('sessionStorage'), dev = box('localStorage');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function token() { var t = tab.get('token'); return t && t.exp > Date.now() + 60000 ? t.token : null; }
  function email() { return dev.get('email') || ''; }

  /* ----- Sign in ----- */
  function randomState() {
    var a = new Uint8Array(16); window.crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (n) { return ('0' + n.toString(16)).slice(-2); }).join('');
  }
  function signIn(doc, choose) {
    var p = { state: randomState(), at: Date.now(), back: location.hash || '#/', doc: doc || null };
    if (!dev.set('pending', p)) { show('Could not start', '<p>This browser is blocking storage, which sign-in needs. Turn off private browsing and try again.</p>'); return; }
    if (choose) { tab.set('token', null); }
    var q = { client_id: CLIENT_ID, redirect_uri: location.origin + location.pathname.replace(/index\.html$/, ''), response_type: 'token', scope: API + 'auth/drive.file', state: p.state };
    if (!choose && email()) q.login_hint = email(); else q.prompt = 'select_account';
    location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + Object.keys(q).map(function (k) { return k + '=' + encodeURIComponent(q[k]); }).join('&');
  }
  function signOut() { tab.set('token', null); dev.set('email', null); dev.set('pending', null); }

  (function comeBack() {
    var h = location.hash.slice(1), p = dev.get('pending');
    if (!/(^|&)(access_token|error)=/.test(h)) { if (p && Date.now() - p.at > WAIT) dev.set('pending', null); return; }
    var a = {};
    h.split('&').forEach(function (x) { var i = x.indexOf('='); if (i > 0) a[x.slice(0, i)] = decodeURIComponent(x.slice(i + 1).replace(/\+/g, ' ')); });
    dev.set('pending', null);
    history.replaceState(null, '', location.pathname + location.search + (p && /^#\//.test(p.back) ? p.back : '#/'));   // takes the access out of the address
    if (!p || a.state !== p.state) { note = 'Google sign-in could not be confirmed. Please try again.'; return; }
    if (a.error || !a.access_token) { note = a.error === 'access_denied' ? 'Google sign-in was cancelled, or this account is not allowed to use the app yet. Nothing was saved.' : 'Google sign-in did not finish. Nothing was saved. Please try again.'; return; }
    tab.set('token', { token: a.access_token, exp: Date.now() + (Number(a.expires_in) || 3600) * 1000 });
    resume = { doc: Date.now() - p.at < WAIT ? p.doc : null };
  })();

  /* ----- Google Drive ----- */
  function call(path, opt) {
    opt = opt || {};
    opt.headers = opt.headers || {}; opt.headers.Authorization = 'Bearer ' + token();
    return fetch(API + path, opt).then(function (r) {
      if (r.ok) return r.json();
      throw new Error(r.status === 401 ? 'auth' : r.status === 403 ? 'denied' : 'failed');
    });
  }
  function whoAmI() {
    return call('drive/v3/about?fields=user(emailAddress)').then(function (j) { var e = j.user && j.user.emailAddress; if (e) dev.set('email', e); return e || ''; });
  }
  function folderId() {
    var q = "name='" + FOLDER + "' and mimeType='" + DIR + "' and trashed=false";
    return call('drive/v3/files?pageSize=1&fields=files(id)&q=' + encodeURIComponent(q)).then(function (j) {
      if (j.files && j.files.length) return j.files[0].id;
      return call('drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: FOLDER, mimeType: DIR }) }).then(function (f) { return f.id; });
    });
  }
  function page(doc) {
    return '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(doc.title) + '</title><style>body{font-family:Arial,sans-serif;font-size:11pt}h1{font-size:18pt}h2{font-size:14pt}h3{font-size:12pt}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4pt;text-align:left;vertical-align:top}</style></head><body>' + doc.html + '</body></html>';
  }
  function create(doc) {
    return folderId().then(function (id) {
      var b = 'wardkit' + randomState();
      var body = '--' + b + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify({ name: doc.title, mimeType: DOC, parents: [id] }) +
        '\r\n--' + b + '\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n' + page(doc) + '\r\n--' + b + '--';
      return call('upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink', { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body: body });
    });
  }

  /* ----- Window ----- */
  function close() { if (!dlg) return; var d = dlg; dlg = null; if (d.close && d.open) d.close(); d.remove(); }
  function show(title, html, buttons) {
    close();
    var d = dlg = document.createElement('dialog');
    d.className = 'gdoc'; d.setAttribute('aria-labelledby', 'gdoc-t');
    d.innerHTML = '<h2 id="gdoc-t" tabindex="-1">' + esc(title) + '</h2><div role="status">' + html + '</div><div class="gdoc__actions">' + (buttons || '') + '<button type="button" class="btn" data-gdoc-close>Close</button></div>';
    d.querySelector('[data-gdoc-close]').addEventListener('click', close);
    d.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
    document.body.appendChild(d);
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    d.querySelector('h2').focus();
    return d;
  }
  function on(d, name, fn) { var b = d.querySelector('[data-' + name + ']'); if (b) b.addEventListener('click', fn); }

  function run(doc, fresh) {
    show('Saving to Google Docs', '<p>Creating the document in your Google Drive…</p>');
    var who = whoAmI().catch(function () { return email(); });
    create(doc).then(function (f) {
      return who.then(function (e) {
        var link = /^https:\/\//.test(f.webViewLink || '') ? f.webViewLink : 'https://docs.google.com/document/d/' + encodeURIComponent(f.id) + '/edit';
        var d = show('Saved to Google Docs', '<p><strong>' + esc(f.name || doc.title) + '</strong> is in the <strong>' + FOLDER + '</strong> folder of ' + (e ? esc(e) + '’s Google Drive' : 'your Google Drive') + '.</p><p class="muted small">Sharing it is up to you. Clearing or deleting here does not delete the Google Doc.</p>',
          '<a class="btn btn--solid" href="' + esc(link) + '" target="_blank" rel="noopener">Open in Google Docs</a><button type="button" class="btn" data-gdoc-other>Save with another account</button>');
        on(d, 'gdoc-other', function () { signIn(doc, true); });
      });
    }).catch(function (e) {
      if (e.message === 'auth' && !fresh) { tab.set('token', null); signIn(doc); return; }
      if (e.message === 'auth') tab.set('token', null);
      var d = show('Not saved', '<p>' + (e.message === 'denied' ? 'Google refused. Sign in again and leave the Google Drive permission ticked.' : e.message === 'auth' ? 'Google did not accept the sign-in. Please sign in again.' : 'Google Drive could not be reached. Check your internet connection and try again.') + '</p>',
        e.message === 'failed' || e instanceof TypeError ? '<button type="button" class="btn btn--solid" data-gdoc-retry>Try again</button>' : '<button type="button" class="btn btn--solid" data-gdoc-in>Sign in again</button>');
      on(d, 'gdoc-retry', function () { save(doc); });
      on(d, 'gdoc-in', function () { signIn(doc, true); });
    });
  }
  function save(doc) {
    if (navigator.onLine === false) { show('You are offline', '<p>Connect to the internet to save to Google Docs.</p>'); return; }
    if (token()) { run(doc); return; }
    var d = show('Sign in to Google', '<p>Google’s sign-in page opens next, then you come back here and the document is saved to your own Google Drive.</p><p class="muted small">Ward Kit can only see the files it creates. Do not add patient names or hospital numbers.</p>',
      '<button type="button" class="btn btn--solid" data-gdoc-in>Continue to Google</button>');
    on(d, 'gdoc-in', function () { signIn(doc); });
  }

  /* ----- About > Google account ----- */
  function accountHTML() {
    if (!CLIENT_ID) return '';
    var e = email(), live = !!token();
    return '<p>' + (live ? 'Signed in' + (e ? ' as <strong>' + esc(e) + '</strong>' : '') + '.' : e ? 'Last used: <strong>' + esc(e) + '</strong>. Google asks again after about an hour, or when the app is closed.' : 'Not signed in. You only need this to save to Google Docs.') + '</p>' +
      '<p class="gdoc__actions">' + (live ? '' : '<button type="button" class="btn btn--solid" data-gacct="in">Sign in with Google</button>') +
      (live || e ? '<button type="button" class="btn" data-gacct="switch">Use another account</button><button type="button" class="btn" data-gacct="out">' + (live ? 'Sign out' : 'Forget this account') + '</button>' : '') + '</p>' +
      '<p class="muted small">Ward Kit can only see the files it creates in your Drive. On a shared device, sign out here when you finish, and sign out of Google in the browser too.</p>';
  }
  function paint() { var el = document.getElementById('g-account'); if (el) el.innerHTML = accountHTML(); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-gacct]') : null; if (!b) return;
    var k = b.getAttribute('data-gacct');
    if (k === 'out') { signOut(); paint(); return; }
    if (navigator.onLine === false) { show('You are offline', '<p>Connect to the internet to sign in.</p>'); return; }
    signIn(null, k === 'switch');
  });

  window.GDocs = {
    ready: !!CLIENT_ID, save: save, accountHTML: accountHTML,
    button: function (attrs) { return CLIENT_ID ? '<button type="button" class="btn" ' + attrs + '>Save to Google Docs</button>' : ''; }
  };

  document.addEventListener('DOMContentLoaded', function () {
    if (note) { show('Google sign-in', '<p>' + esc(note) + '</p>'); return; }
    if (!resume) return;
    if (resume.doc) { run(resume.doc, true); return; }
    whoAmI().catch(function () { return ''; }).then(function (e) { paint(); show('Signed in to Google', '<p>' + (e ? 'Signed in as <strong>' + esc(e) + '</strong>. ' : '') + 'You can now use Save to Google Docs.</p>'); });
  });
})();
