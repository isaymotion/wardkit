/* Referrals, endorsement and admitting orders (v0.10.0). Started by js/app.js with Refer.init({...}).
   The wording, units, orders and missing-item rules are in data/referrals.js, which is THE SAME FILE as in
   case-psychinterview: correct it in one repository and copy it to the other. Nothing here may word a message itself.

   Patient names ARE allowed on these screens (hospital practice, decided by Dr. Navarro on 2026-12-29), so:
   - drafts are kept under a key that does NOT start with wardkit:v1:, which keeps them out of the backup file;
   - each draft is removed 24 hours after its last change (checked when the app opens, every minute, and on return to it);
   - there is no Save to Google Docs button here, and Home never shows a patient's name.
   Never fill in a finding, a negative or a dose that was not typed. Nothing is sent by the app. */
(function () {
  'use strict';
  var KEY = 'wardkit:refer.drafts', KEEP = 24 * 3600000, INBOX = 'psyCaseApp.inbox', PI_URL = '../case-psychinterview/';
  var R = window.REFERRALS, A = null, all = [], cur = null, view = null;

  /* Problems on the Abnormal lab results page that open a message with the unit and reason filled in. Notes follow the guide. */
  var PRESETS = {
    eosinophilia: { to: 'gms', label: 'Eosinophils', reason: 'eosinophilia', note: 'Mildly high: request fecalysis and assess for rash, allergic reaction or asthma first. Moderate to severe: refer to GMS.' },
    anemia: { to: 'gms', label: 'Anemia', reason: 'anemia', note: 'Mentzer index below 13: request a PBS and refer to GMS.' },
    transaminitis: { to: 'gms', label: 'Raised liver enzymes', reason: 'transaminitis', note: 'Less than twice the upper limit: referral to GMS is generally not encouraged. Repeat before discharge. Higher than that: refer to GMS.' },
    hepatitis: { to: 'vhc', label: 'Reactive hepatitis panel', reason: 'reactive hepatitis panel' },
    syphilis: { to: 'hact', label: 'Reactive syphilis, or HIV', reason: 'HACT evaluation' },
    cxr: { to: 'hftu', label: 'Suspicious chest X-ray', reason: 'suspicious chest X-ray findings' }
  };
  var ORDERS_T = { id: 'orders', group: 'New ACIU admission', label: 'Admitting orders', note: 'A draft for review by the admitting physician. Untick what does not apply. No dose is ever suggested.' };
  function target(id) { return id === 'orders' ? ORDERS_T : R.target(id); }
  function targets() { return R.TARGETS.slice(0, 3).concat([ORDERS_T], R.TARGETS.slice(3)); }

  /* ----- Drafts ----- */
  function s(v) { return v == null ? '' : String(v).trim(); }
  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); all = Array.isArray(v) ? v.filter(function (p) { return p && p.id && p.f && p.o && p.x; }) : []; } catch (e) { all = []; }
    purge();
    if (cur) cur = all.filter(function (p) { return p.id === cur.id; })[0] || (cur.at ? null : cur);
  }
  function write() { try { if (all.length) localStorage.setItem(KEY, JSON.stringify(all)); else localStorage.removeItem(KEY); return true; } catch (e) { return false; } }
  function purge() {
    var n = all.length, now = Date.now();
    all = all.filter(function (p) { return now - p.at < KEEP; });
    if (all.length !== n) write();
    try {   // a case waiting for PsychInterview holds the same details, so it gets the same limit
      var box = JSON.parse(localStorage.getItem(INBOX) || '[]'), left = Array.isArray(box) ? box.filter(function (i) { return !(i && i.from === 'Ward Kit' && now - i.at >= KEEP); }) : box;
      if (Array.isArray(box) && left.length !== box.length) { if (left.length) localStorage.setItem(INBOX, JSON.stringify(left)); else localStorage.removeItem(INBOX); }
    } catch (e) {}
  }
  function blank() { return { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: 0, f: {}, o: { unit: '', relatives: '', diet: [], dx: R.DEFAULT_DX.slice(), prec: R.ORDERS.prec.slice() }, x: {} }; }
  function patient() { if (!cur) cur = all.slice().sort(function (a, b) { return b.at - a.at; })[0] || blank(); return cur; }
  function touch() {
    var p = patient(); p.at = Date.now();
    if (!all.some(function (q) { return q.id === p.id; })) all.push(p);
    if (!write()) say('This browser is blocking storage, so the draft is lost when you leave this page. Copy it first.');
  }
  function title(p) { return s(p.f.name) || 'No name yet'; }
  function slot(p, k) { return p.x[k] || {}; }
  function setSlot(k, field, v) { var p = patient(); (p.x[k] = p.x[k] || {})[field] = v; touch(); }

  /* ----- The facts that data/referrals.js reads. raw = only what was typed, for the missing-item check ----- */
  function semi(v) { return s(v).split(/\n+/).map(s).filter(Boolean).join('; '); }
  function risk(f, k) { return [s(f[k]).toLowerCase(), s(f[k + 'More'])].filter(Boolean).join(', '); }
  function facts(p, raw) {
    var f = p.f, age = parseInt(f.age, 10), a = isNaN(age) ? null : age, o = {}, k, labs = [];
    for (k in f) o[k] = s(f[k]);
    o.age = a; o.sex = s(f.sex);
    o.agesex = raw ? (a != null && o.sex ? a + '/' + o.sex : '') : (a != null || o.sex ? (a != null ? a : '[age]') + '/' + (o.sex || '[sex]') : '');
    o.unit = s(f.unit) || p.o.unit; o.meds = semi(f.meds); o.goals = semi(f.goals); o.si = risk(f, 'si'); o.hi = risk(f, 'hi');
    if (!raw) o.medical = [s(f.medical) || ((s(f.allergies) || s(f.pregnancy)) && '[medical history not stated]'), s(f.allergies) && 'Allergies: ' + s(f.allergies), s(f.pregnancy) && o.sex === 'F' && 'Pregnancy/LMP: ' + s(f.pregnancy)].filter(Boolean).join('; ');
    ['escape', 'assault'].forEach(function (r) { o[r] = f[r] === 'Present' ? 'present' + (s(f[r + 'More']) ? ', ' + s(f[r + 'More']) : '') : f[r] ? 'none noted' : ''; });
    // Only for the reminders about liver, kidney and thyroid results; never printed
    [['liver', 'SGPT'], ['kidney', 'Creatinine'], ['thyroid', 'TSH']].forEach(function (r) { if (f[r[0]]) labs.push({ test: r[1], value: f[r[0]], flag: f[r[0]] === 'Abnormal' ? 'H' : '' }); });
    o.labs = labs; o.readmitted = f.readmitted === 'Yes';
    o.orders = { unit: p.o.unit, relatives: p.o.relatives, diet: p.o.diet, dx: p.o.dx, prec: p.o.prec, other: s(f.ordOther) };
    return o;
  }
  function make() { var p = patient(); return view.id === 'orders' ? { text: R.ordersText(facts(p)), side: '' } : R.build(view.id, facts(p), slot(p, view.key)); }
  function gaps() {
    var p = patient(), f = facts(p, true), out;
    if (view.id !== 'orders') return R.missing(view.id, f, slot(p, view.key));
    out = [];
    [['name', 'full name', f.name], ['agesex', 'age and sex', f.agesex], ['unit', 'ACIU 1 or 2', p.o.unit], ['relatives', 'with or without relatives', p.o.relatives], ['diet', 'diet', p.o.diet.length], ['meds', 'medications', f.meds], ['allergies', 'allergies', f.allergies]]
      .forEach(function (r) { if (!r[2]) out.push({ k: r[0], t: r[1] }); });
    if (f.sex === 'F' && f.age >= 12 && f.age <= 55 && !f.pregnancy) out.push({ k: 'pregnancy', t: 'pregnancy status or LMP' });
    return out;
  }

  /* ----- Fields ----- */
  var F = {
    name: { l: 'Full name', h: 'Surname, First name Middle initial' }, mrn: { l: 'Hospital number' }, age: { l: 'Age', num: 1 }, sex: { l: 'Sex', pick: ['M', 'F'], redraw: 1 },
    unitText: { l: 'Unit', k: 'unit', h: 'For example: ACIU 2, Female Ward 1, ER' }, hd: { l: 'Hospital day (HD)', num: 1 },
    brought: { l: 'Brought by', h: 'Relatives, barangay or social worker' }, contact: { l: 'Contact number of relative' }, address: { l: 'Address' }, edu: { l: 'Educational attainment' }, religion: { l: 'Religion' },
    cc: { l: 'Chief complaint', h: 'The patient’s or informant’s own words', area: 1 }, hpi: { l: 'History of present illness', h: 'Two to four lines are enough for a message', area: 1 }, anamnesis: { l: 'Anamnesis', area: 1 },
    pastPsych: { l: 'Past psychiatric history', area: 1 }, medical: { l: 'Past medical history', area: 1 }, allergies: { l: 'Allergies' }, family: { l: 'Family medical and psychiatric history', area: 1 }, substance: { l: 'Substance use and last intake', area: 1 },
    pregnancy: { l: 'Pregnancy status or LMP', when: function (f) { return f.sex === 'F'; } }, vs: { l: 'Vital signs', h: 'BP, HR, RR, Temp, O2 sat' }, mse: { l: 'MSE findings', area: 1 },
    si: { l: 'Suicidal ideation (SI)', pick: ['Denied', 'Passive', 'Active'], more: 'Plan, intent or details' }, hi: { l: 'Homicidal ideation (HI)', pick: ['Denied', 'Present'], more: 'Plan, intent or details' },
    escape: { l: 'Escape risk', pick: ['None noted', 'Present'], more: 'Details' }, assault: { l: 'Assault risk', pick: ['None noted', 'Present'], more: 'Details' },
    dx: { l: 'Impression or diagnosis', area: 1 }, meds: { l: 'Medications', h: 'One per line, exactly as decided. The app never suggests a dose.', area: 1 }, goals: { l: 'Goals while at the ACIU', h: 'Advanced, but highly encouraged', area: 1 },
    seniorTold: { l: 'Already referred to the ACIU senior?', pick: ['Yes', 'No'] }, senior: { l: 'Name of the ACIU senior' }, seniorSaid: { l: 'Senior’s advice', area: 1 },
    unit: { l: 'Admit to', o: 'unit' }, relatives: { l: 'Watcher', o: 'relatives', h: 'Confirm the current rule for ACIU 1' }, diet: { l: 'Diet', o: 'diet', many: 1 }, dxs: { l: 'Diagnostics', o: 'dx', many: 1 }, prec: { l: 'Strict precautions', o: 'prec', many: 1 },
    ordOther: { l: 'Other orders', h: 'One per line', area: 1 },
    liver: { l: 'Liver results', pick: ['Normal', 'Abnormal'] }, kidney: { l: 'Kidney results', pick: ['Normal', 'Abnormal'] }, thyroid: { l: 'Thyroid results', pick: ['Normal', 'Abnormal'] }, readmitted: { l: 'Admitted before?', pick: ['Yes', 'No'] }
  };
  var WHO = ['name', 'age', 'sex'], STATE = ['mse', 'si', 'hi', 'escape', 'assault'];
  var FORMS = {
    consultant: [['ACIU senior first', ['seniorTold', 'senior', 'seniorSaid']], ['Patient', WHO.concat('unit', 'brought')], ['History', ['cc', 'hpi', 'pastPsych', 'medical', 'allergies', 'pregnancy', 'substance']], ['Findings and plan', STATE.concat('dx', 'meds', 'prec')]],
    senior: [['Patient', WHO.concat('unit', 'brought')], ['History', ['cc', 'hpi', 'pastPsych', 'medical', 'allergies', 'pregnancy', 'substance']], ['Findings and plan', ['vs'].concat(STATE, 'dx', 'meds', 'prec')]],
    endorse: [['Patient', WHO.concat('unit', 'address', 'edu', 'religion', 'brought')], ['History', ['cc', 'hpi', 'anamnesis', 'pastPsych', 'medical', 'allergies', 'pregnancy', 'family', 'substance']], ['Findings and plan', ['vs'].concat(STATE, 'dx', 'meds', 'goals')]],
    orders: [['Patient', WHO.concat('pregnancy', 'allergies')], ['Orders', ['unit', 'relatives', 'diet', 'dxs', 'meds', 'ordOther', 'prec']], ['For the reminders', ['liver', 'kidney', 'thyroid', 'readmitted']]],
    reassess: [['Patient', WHO.concat('dx', 'meds')], ['Findings', STATE]],
    update: [['Patient', WHO.concat('unitText', 'hd', 'dx', 'meds')], ['Findings', STATE.concat('vs')]],
    msw: [['Patient', WHO.concat('mrn', 'unitText', 'hd', 'dx', 'brought', 'contact')]],
    unit: [['Patient', WHO.concat('mrn', 'unitText', 'hd', 'dx', 'meds')]]
  };
  FORMS.urgent = [['Patient', WHO.concat('unitText', 'hd', 'dx', 'meds')]];
  var ASK = {
    update: [['findings', 'What changed, and when'], ['reason', 'Question or decision needed']], reassess: [['findings', 'Pertinent MSE findings'], ['reason', 'Medication changes, if any']],
    urgent: [['reason', 'What kind of event'], ['findings', 'What happened, and when'], ['result', 'What was done']], msw: [['reason', 'Help needed with'], ['findings', 'Details, and by when']],
    unit: [['reason', 'Reason'], ['result', 'Pertinent result: test, value, normal range and date'], ['findings', 'Pertinent findings: symptoms, vital signs, PE']]
  };
  function isNew(id) { return target(id).group === 'New ACIU admission'; }

  function esc(v) { return A.esc(v); }
  function btns(attr, opts, on) {
    return '<div class="rf__pick">' + opts.map(function (o) { return '<button type="button" class="filter" ' + attr + ' data-v="' + esc(o) + '" aria-pressed="' + !!on(o) + '">' + esc(o) + '</button>'; }).join('') + '</div>';
  }
  function field(id) {
    var d = F[id], p = patient(), k = d.k || id, v = p.f[k] == null ? '' : p.f[k], hint = d.h ? '<small id="h-' + id + '">' + esc(d.h) + '</small>' : '', by = d.h ? ' aria-describedby="h-' + id + '"' : '';
    if (d.when && !d.when(p.f)) return '';
    if (d.o) return '<div class="field rf__f" role="group" aria-label="' + esc(d.l) + '" data-at="' + d.o + '"><span>' + esc(d.l) + '</span>' + hint + btns('data-o="' + d.o + '"' + (d.many ? ' data-many' : ''), R.ORDERS[d.o], function (o) { return d.many ? p.o[d.o].indexOf(o) >= 0 : p.o[d.o] === o; }) + '</div>';
    if (d.pick) return '<div class="field rf__f" role="group" aria-label="' + esc(d.l) + '" data-at="' + id + '"><span>' + esc(d.l) + '</span>' + btns('data-f="' + id + '"' + (d.redraw ? ' data-redraw' : ''), d.pick, function (o) { return v === o; }) +
      (d.more ? '<input type="text" autocomplete="off" data-k="' + id + 'More" aria-label="' + esc(d.l + ': ' + d.more.toLowerCase()) + '" placeholder="' + esc(d.more) + '" value="' + esc(p.f[id + 'More'] || '') + '">' : '') + '</div>';
    return '<label class="field rf__f" data-at="' + k + '"><span>' + esc(d.l) + '</span>' + hint + (d.area ? '<textarea rows="1" data-k="' + k + '"' + by + '>' + esc(v) + '</textarea>' : '<input type="text" autocomplete="off" autocorrect="off"' + (d.num ? ' inputmode="numeric" maxlength="3"' : '') + ' data-k="' + k + '" value="' + esc(v) + '"' + by + '>') + '</label>';
  }

  /* ----- Screens ----- */
  function row(href, ico, t, note) { return '<a class="row sit" href="' + href + '">' + A.icon(ico, 'sit__ico') + '<span><h3>' + esc(t) + '</h3>' + (note ? '<p>' + esc(note) + '</p>' : '') + '</span><span class="sit__go" aria-hidden="true">›</span></a>'; }
  function patientBar() {
    var p = patient(), saved = p.at > 0, rest = all.filter(function (q) { return q.id !== p.id; });
    return '<section class="card rf__bar" aria-label="Patient"><p class="rf__now"><span class="muted">' + (saved ? 'Draft for' : 'New draft') + '</span> <strong data-now>' + (saved ? esc(title(p)) : '') + '</strong></p>' +
      '<div class="rf__pick">' + rest.map(function (q) { return '<button type="button" class="filter" data-open="' + esc(q.id) + '">' + esc(title(q)) + '</button>'; }).join('') +
      '<button type="button" class="btn" data-new' + (saved ? '' : ' hidden') + '>New patient</button><button type="button" class="btn" data-clear' + (saved ? '' : ' hidden') + '>Clear this draft</button></div></section>';
  }
  var RULE = '<div class="callout"><p class="callout__title">Full names are allowed on this page</p>A draft stays on this device only and is removed 24 hours after your last change, or when you tap Clear. It is never in the backup file. The app does not send anything: you copy or share the message yourself.</div>';
  function home() {
    var groups = [], icons = { senior: 'users', consultant: 'users', endorse: 'news', orders: 'list', reassess: 'clock', update: 'news', gms: 'pill', urgent: 'alert' };
    targets().forEach(function (t) { if (groups.indexOf(t.group) < 0) groups.push(t.group); });
    return '<div class="wrap page rf"><header class="page__head"><h1>Referrals and endorsement</h1><p>Write the message, the morning endorsement or the admitting orders, then copy it.</p></header>' + RULE +
      (all.length ? '<h2>Drafts on this device</h2><div class="rf__pick">' + all.map(function (q) { return '<button type="button" class="filter" data-open="' + esc(q.id) + '" aria-pressed="' + (patient().id === q.id) + '">' + esc(title(q)) + '</button>'; }).join('') + '<button type="button" class="btn" data-new>New patient</button><button type="button" class="btn" data-clearall>Clear all drafts</button></div><p class="muted small">The next page opens with the patient chosen here.</p><p class="muted small" role="status" data-say></p>' : '') +
      groups.map(function (g) { return '<h2>' + esc(g) + '</h2><div class="sit-list">' + targets().filter(function (t) { return t.group === g; }).map(function (t) { return row('#/refer/' + t.id, icons[t.id] || 'map', t.label, t.note); }).join('') + '</div>'; }).join('') + foot() + '</div>';
  }
  function foot() { return '<p class="muted small rf__foot">Based on a senior resident’s first-year guide, not an approved MMWGH protocol. The message layouts are drafts. Read every message before you send it, and check orders with your senior or consultant.</p>'; }
  function page(id, pre) {
    var t = target(id), P = PRESETS[pre], p, x, ask, form;
    if (!t || (pre && (!P || P.to !== id))) return A.missingView();
    view = { id: id, key: id + (pre ? ':' + pre : ''), pre: pre || '' }; p = patient(); x = slot(p, view.key);
    if (P && x.reason == null) x = p.x[view.key] = { reason: P.reason };   // not stored until something is typed
    ask = isNew(id) ? [] : ASK[id] || ASK.unit; form = FORMS[id] || FORMS.unit;
    return '<div class="wrap page rf">' + A.crumb('#/refer', 'Referrals and endorsement') + '<header class="page__head"><h1>' + esc(t.label) + '</h1>' + (t.note ? '<p>' + esc(t.note) + '</p>' : '') + '</header>' +
      (P && P.note ? '<div class="callout">' + esc(P.note) + '</div>' : '') + (id === 'urgent' ? '<p><a class="btn" href="#/protocols/urgent">First steps</a></p>' : '') + patientBar() +
      '<div class="rf__grid"><form class="rf__form" autocomplete="off">' +
      (id === 'reassess' ? '<div class="field rf__f" role="group" aria-label="Reassessed as"><span>Reassessed as</span>' + btns('data-x="status"', R.REASSESS, function (o) { return x.status === o; }) + '</div>' : '') +
      (ask.length ? '<h2>' + (id === 'reassess' || id === 'update' || id === 'urgent' ? 'What to report' : 'Why you are referring') + '</h2>' + ask.map(function (a) {
        return '<div class="field rf__f"><label for="x-' + a[0] + '">' + esc(a[1]) + '</label>' + (a[0] === 'reason' && R.REASONS[id] ? btns('data-x="reason"', R.REASONS[id], function (o) { return x.reason === o; }) : '') + '<textarea rows="1" id="x-' + a[0] + '" data-xk="' + a[0] + '">' + esc(x[a[0]] || '') + '</textarea></div>'; }).join('') : '') +
      form.map(function (g) { return '<h2>' + esc(g[0]) + '</h2>' + g[1].map(field).join(''); }).join('') + '</form>' +
      '<section class="rf__out" aria-label="Result"><h2>' + (id === 'orders' ? 'Draft orders' : id === 'endorse' || id === 'reassess' ? 'Script' : 'Message') + '</h2><div data-checks></div><div class="callout callout--caution" data-gaps hidden></div>' +
      '<label class="sr-only" for="rf-msg">Text to copy</label><textarea id="rf-msg" class="rf__msg" spellcheck="false"></textarea><p class="muted small" data-state></p>' +
      '<div class="rf__pick"><button type="button" class="btn btn--solid" data-copy>Copy</button>' + (navigator.share ? '<button type="button" class="btn" data-share>Share</button>' : '') + '<button type="button" class="btn" data-reset hidden>Start over from the form</button></div>' +
      '<p class="muted small" role="status" data-say></p><div data-side></div>' +
      (isNew(id) ? '<h3>Next for this patient</h3><div class="rf__pick">' + ['senior', 'consultant', 'endorse', 'orders'].filter(function (n) { return n !== id; }).map(function (n) { return '<a class="btn" href="#/refer/' + n + '">' + esc(target(n).label) + '</a>'; }).join('') + '</div>' : '') +
      '<h3>Continue in PsychInterview</h3><p class="small">Makes a full case from what you typed here, for the complete history, Word file and slides.</p><div class="rf__pick">' + (A.standaloneIOS() ? '' : '<button type="button" class="btn" data-pi>Open in PsychInterview</button>') + '<button type="button" class="btn" data-pifile>Save a PsychInterview file</button></div><p class="muted small">' +
      (A.standaloneIOS() ? 'Apps on the Home Screen of an iPhone or iPad cannot pass details to each other, so use the file. ' : 'If PsychInterview does not show the case, use the file. ') + 'In PsychInterview, open Records and restore it as a backup: it only adds this patient. The file has the patient’s name and no password, so delete it afterwards.</p></section></div>' + RULE + foot() + '</div>';
  }
  function q(sel) { return A.main.querySelector('.rf ' + sel); }
  function say(t) { var e = A.main.querySelector('.rf [data-say]'); if (e) e.textContent = t; }
  function grow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }

  /* Redraws everything that depends on the form, never the form itself, so typing is not interrupted */
  function refresh() {
    var p = patient(), x = slot(p, view.key), m = make(), box = q('#rf-msg'), on = typeof x.text === 'string', ms = gaps(), g = q('[data-gaps]'), c = view.id === 'orders' ? R.checks(facts(p)) : [];
    if (document.activeElement !== box) box.value = on ? x.text : m.text;
    grow(box);
    q('[data-reset]').hidden = !on;
    q('[data-state]').textContent = !on ? '' : x.base !== m.text ? 'You edited this text, and the form changed after that. Check it, or start over from the form.' : 'You edited this text. Your wording is kept with this draft.';
    g.hidden = !ms.length;
    g.innerHTML = ms.length ? '<p class="callout__title">Still missing</p><div class="rf__gaps">' + ms.map(function (z) { return A.main.querySelector('.rf [data-at="' + z.k + '"]') || z.k === 'agesex' ? '<button type="button" class="link-btn" data-goto="' + z.k + '">' + esc(z.t) + '</button>' : '<span>' + esc(z.t) + '</span>'; }).join('') + '</div>' : '';
    if (view.id === 'consultant' && p.f.seniorTold !== 'Yes') g.insertAdjacentHTML('afterbegin', '<p><strong>Refer to the ACIU senior first.</strong> <a href="#/refer/senior">Open the senior version</a></p>');
    q('[data-checks]').innerHTML = c.length ? '<div class="callout' + (c.some(function (z) { return z.warn; }) ? ' callout--caution' : '') + '"><p class="callout__title">Check before signing</p><ul class="gd__ul">' + c.map(function (z, i) { return '<li>' + (z.warn ? '<strong>' + esc(z.t) + '</strong>' : esc(z.t)) + (z.add ? ' <button type="button" class="link-btn" data-add="' + i + '">Add this order</button>' : '') + '</li>'; }).join('') + '</ul></div>' : '';
    q('[data-side]').innerHTML = m.side ? '<div class="callout"><p class="callout__title">For your side notes</p><p data-sidetext>' + esc(m.side) + '</p><button type="button" class="btn" data-copyside>Copy side note</button></div>' : '';
    q('[data-now]').textContent = p.at ? title(p) : ''; q('[data-new]').hidden = q('[data-clear]').hidden = !p.at;
  }
  function copy(text, done, box) {
    function bad() { if (box) { box.focus(); box.select(); say('Text selected. Copy it from the menu.'); } else say('Could not copy. Select the text instead.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say(done); }, bad); else bad();
  }

  /* ----- PsychInterview: the same details as a case. left = text with no field there; it lands in "Text not yet placed" ----- */
  function toCase(p) {
    var f = p.f, d = {}, left = [], v, rest;
    function put(k, x) { if (Array.isArray(x) ? x.length : s(x)) d[k] = typeof x === 'string' ? s(x) : x; }
    function lines(x) { return s(x).split(/\n+/).map(s).filter(Boolean); }
    var unit = p.o.unit || (R.ORDERS.unit.indexOf(s(f.unit)) >= 0 ? s(f.unit) : '');
    put('patient', f.name); put('mrn', f.mrn); put('agesex', [s(f.age), s(f.sex)].filter(Boolean).join(' / ')); put('location', f.unit || p.o.unit); put('acUnit', unit);
    [['acBrought', 'brought'], ['acContact', 'contact'], ['acAddress', 'address'], ['acEdu', 'edu'], ['religion', 'religion'], ['cc', 'cc'], ['hpi', 'hpi'], ['priorDx', 'pastPsych'], ['medhx', 'medical'], ['allergies', 'allergies'], ['famhx', 'family'], ['mseNarr', 'mse'], ['admitImp', 'dx'], ['primaryDx', 'dx'],
      ['acSenior', 'senior'], ['acSeniorTold', 'seniorTold'], ['acSeniorTold__d', 'seniorSaid'], ['acEscape', 'escape'], ['acEscape__d', 'escapeMore'], ['acAssault', 'assault'], ['acAssault__d', 'assaultMore'], ['ordOther', 'ordOther']].forEach(function (r) { put(r[0], f[r[1]]); });
    if (f.sex === 'F') put('lmp', f.pregnancy);
    if (s(f.substance)) d.subTable = [['As written', lines(f.substance).join('; '), '', '']];
    put('meds', lines(f.meds).map(function (m) { return [m, '', '', '']; })); put('goalsImm', lines(f.goals));
    if (f.si) d.si = { SI: f.si }; if (f.hi) d.hi = { HI: f.hi };
    put('otherSafety', [s(f.siMore) && 'SI: ' + s(f.siMore), s(f.hiMore) && 'HI: ' + s(f.hiMore)].filter(Boolean).join('\n'));
    v = R.vitalsIn(f.vs || '');
    if (Object.keys(v).length) d.vitals = v;
    rest = s(f.vs); Object.keys(v).forEach(function (k) { rest = rest.replace(v[k], ''); });
    if (s(f.vs) && (!Object.keys(v).length || /\d{2}/.test(rest))) left.push('Vital signs as typed: ' + s(f.vs));
    put('ordRel', p.o.relatives); put('ordDiet', p.o.diet); put('ordDx', p.o.dx); put('ordPrec', p.o.prec);
    if (s(f.anamnesis)) left.push('Anamnesis: ' + s(f.anamnesis));
    if (s(f.hd)) left.push('Hospital day: ' + s(f.hd));
    ['liver', 'kidney', 'thyroid'].forEach(function (k) { if (f[k]) left.push(F[k].l + ': ' + f[k].toLowerCase()); });
    Object.keys(p.x).forEach(function (k) {
      var x = p.x[k], a = [x.status, x.reason, x.result, x.findings].map(s).filter(Boolean), t = target(k.split(':')[0]), P = PRESETS[k.split(':')[1]];
      if (a.length && t && !(P && a.length === 1 && x.reason === P.reason)) left.push(t.label + ': ' + a.join('; '));   // a page that was only opened is not a referral
    });
    return { d: d, left: left.join('\n') };
  }
  function sendToPI() {
    var p = patient(), c = toCase(p), box = [];
    if (!p.at) { say('Type the patient’s details first.'); return; }
    try { box = JSON.parse(localStorage.getItem(INBOX) || '[]'); if (!Array.isArray(box)) box = []; } catch (e) {}
    box = box.filter(function (i) { return !(i && i.from === 'Ward Kit' && i.ref === p.id); });
    box.push({ from: 'Ward Kit', ref: p.id, at: Date.now(), title: title(p), fields: c.d, left: c.left });
    try { localStorage.setItem(INBOX, JSON.stringify(box)); } catch (e) { say('This browser is blocking storage. Use the file instead.'); return; }
    say('Ready in PsychInterview. Choose “Add to a new case” there.');
    window.open(PI_URL, '_blank', 'noopener');
  }
  function fileForPI() {
    var p = patient(), c = toCase(p), now = Date.now(), id = 'wk' + p.id, cases = {};
    if (!p.at) { say('Type the patient’s details first.'); return; }
    c.d.aciu = true; if (c.left) c.d.acLeft = c.left;
    cases[id] = { id: id, kind: 'case', created: now, updated: now, source: 'Ward Kit', data: c.d };
    A.saveFile(JSON.stringify({ app: 'psychinterview', kind: 'backup', format: 1, made: new Date(now).toISOString(), version: 'Ward Kit ' + A.version, count: 1, cases: cases }), 'WardKit-to-PsychInterview-' + A.today() + '.json', function (ok) { say(ok ? 'File ready. In PsychInterview, open Records and restore it as a backup.' : 'Cancelled.'); });
  }

  /* ----- Events (one set for all screens) ----- */
  function redraw(focus) { A.rerender(); var e = focus && A.main.querySelector(focus); if (e) e.focus({ preventScroll: true }); }
  function onInput(e) {
    var t = e.target; if (!t.closest || !t.closest('.rf') || !view) return;
    if (t.id === 'rf-msg') { var x = slot(patient(), view.key); if (typeof x.text !== 'string') setSlot(view.key, 'base', make().text); setSlot(view.key, 'text', t.value); }
    else if (t.hasAttribute('data-k')) { patient().f[t.getAttribute('data-k')] = t.value; touch(); }
    else if (t.hasAttribute('data-xk')) {
      setSlot(view.key, t.getAttribute('data-xk'), t.value);
      Array.prototype.forEach.call(A.main.querySelectorAll('.rf [data-x="' + t.getAttribute('data-xk') + '"]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === t.value)); });
    } else return;
    if (t.tagName === 'TEXTAREA') grow(t);
    say(''); refresh();
  }
  function onClick(e) {
    var b = e.target.closest ? e.target.closest('.rf button') : null; if (!b) return;
    var p = patient(), v = b.getAttribute('data-v'), k, a, i, z;
    function has(n) { return b.hasAttribute('data-' + n); }
    if (has('open')) { cur = all.filter(function (y) { return y.id === b.getAttribute('data-open'); })[0] || cur; redraw(); return; }
    if (has('new')) { cur = blank(); redraw('.rf input[data-k="name"]'); return; }
    if (has('clear') || has('clearall')) {
      if (!window.confirm(has('clear') ? 'Clear the draft for ' + title(p) + '? This cannot be undone.' : 'Clear all referral drafts on this device? This cannot be undone.')) return;
      all = has('clear') ? all.filter(function (y) { return y.id !== p.id; }) : []; write(); cur = blank(); redraw(); return;
    }
    if (!view) return;
    if (has('o')) {
      k = b.getAttribute('data-o');
      if (has('many')) { a = p.o[k]; i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); p.o[k] = R.ORDERS[k].filter(function (y) { return p.o[k].indexOf(y) >= 0; }); b.setAttribute('aria-pressed', String(i < 0)); }
      else { p.o[k] = p.o[k] === v ? '' : v; press(b, p.o[k]); }
      touch(); refresh();
    } else if (has('f')) {
      k = b.getAttribute('data-f'); p.f[k] = p.f[k] === v ? '' : v; press(b, p.f[k]); touch();
      if (has('redraw')) redraw('.rf [data-f="' + k + '"][data-v="' + v + '"]'); else refresh();
    } else if (has('x')) {
      k = b.getAttribute('data-x'); z = slot(p, view.key)[k] === v ? '' : v; setSlot(view.key, k, z); press(b, z);
      a = q('[data-xk="' + k + '"]'); if (a) { a.value = z; grow(a); } refresh();
    } else if (has('goto')) {
      k = b.getAttribute('data-goto'); if (k === 'agesex') k = s(p.f.age) ? 'sex' : 'age';
      a = q('[data-at="' + k + '"]'); if (a) { a.scrollIntoView({ block: 'center' }); (a.querySelector('input,textarea,button')).focus({ preventScroll: true }); }
    } else if (has('add')) {
      z = R.checks(facts(p))[+b.getAttribute('data-add')]; if (!z || !z.add) return;
      if (z.add.dx) p.o.dx = R.ORDERS.dx.filter(function (y) { return y === z.add.dx || p.o.dx.indexOf(y) >= 0; }); else p.f.ordOther = [s(p.f.ordOther), z.add.other].filter(Boolean).join('\n');
      touch(); redraw(); say('Added to the orders.');
    } else if (has('reset')) {
      if (!window.confirm('Discard your wording and rebuild the text from the form?')) return;
      delete p.x[view.key].text; delete p.x[view.key].base; touch(); refresh(); q('#rf-msg').value = make().text;
    } else if (has('copy')) { a = gaps().length; copy(q('#rf-msg').value, a ? 'Copied, with ' + a + (a === 1 ? ' item' : ' items') + ' still missing. Check it before you send it.' : 'Copied. Read it once more before you send it.', q('#rf-msg')); }
    else if (has('copyside')) copy(q('[data-sidetext]').textContent, 'Side note copied.');
    else if (has('share')) navigator.share({ text: q('#rf-msg').value }).catch(function (err) { if (!err || err.name !== 'AbortError') say('Sharing is not available here. Use Copy instead.'); });
    else if (has('pi')) sendToPI();
    else if (has('pifile')) fileForPI();
  }
  function press(b, on) { Array.prototype.forEach.call(b.parentNode.children, function (y) { y.setAttribute('aria-pressed', String(y.getAttribute('data-v') === on)); }); }

  window.Refer = {
    PRESETS: PRESETS,
    init: function (api) {
      A = api; read();
      A.main.addEventListener('input', onInput); A.main.addEventListener('click', onClick);
      A.main.addEventListener('submit', function (e) { if (e.target.closest('.rf')) e.preventDefault(); });
      function tick() { var n = all.length; read(); if (n > all.length && A.main.querySelector('.rf')) A.rerender(); }
      setInterval(tick, 60000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
    },
    view: function (id, pre) { read(); view = null; return id ? page(id, pre) : home(); },
    after: function () { if (!view) return; Array.prototype.forEach.call(A.main.querySelectorAll('.rf__form textarea'), grow); refresh(); },
    count: function () { read(); return all.length; },
    index: function () { return targets().map(function (t) { return { title: (t.group === 'Another unit' ? 'Refer to ' : t.group === 'New ACIU admission' && t.id !== 'orders' ? 'New admission: ' : '') + t.label, text: t.note + ' referral message viber endorse', href: '#/refer/' + t.id, kind: 'Referral' }; }); },
    /* From the Mentzer calculator: puts the index in the anemia message */
    mentzer: function (line) {
      var p, x; read(); p = patient(); x = slot(p, 'gms:anemia');
      if (x.reason == null) setSlot('gms:anemia', 'reason', PRESETS.anemia.reason);
      setSlot('gms:anemia', 'result', [s(x.result).replace(/;?\s*Mentzer index [^;]*/, ''), line].filter(Boolean).join('; '));
      location.hash = '#/refer/gms/anemia';
    }
  };
})();
