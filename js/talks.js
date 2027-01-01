/* Present mode: what goes on the slides (v0.12.0). js/present.js draws them.
   Nothing is written twice: slides are built from data/guide.js, data/rounds.js and data/meds-more.js, so a correction there
   shows here too. Load before js/app.js; the helpers in window.SP._app (set in js/app.js) are read only when a talk opens.
   Talk ids: p-<protocol page>, m-<medicine, medicine table or equivalents>, g-<protocol group>, c-<medicine class>.
   Lengths: Short = the guide's or rounds' own notes. Standard adds the added boxes and the main textbook lines.
   Full adds every textbook line, more questions and the sources.
   Safety rules, to keep when editing:
   - Every "To confirm" point is on a slide at every length, and the other slides under that heading point to it.
   - Every slide says where its text comes from. A box that a length leaves out goes to the presenter's notes.
   - Referrals, saved scale results and discharge checklists are never slides: they can hold patient details. */
(function () {
  'use strict';
  var G = window.GUIDE || { groups: [], pages: [], meds: { classes: [], list: [], pages: [], equiv: { groups: [] } } }, M = G.meds;
  var LIMIT = 600, ADDED = 'Suggested addition, not in the senior’s guide', BOOKS = 'Textbook ranges for study, not MMWGH orders', made = {};
  function A() { return window.SP._app; }
  function esc(s) { return A().esc(s); }
  function size(x) { return x == null ? 0 : typeof x === 'string' ? x.replace(/\*\*/g, '').length : Array.isArray(x) ? x.reduce(function (n, y) { return n + size(y); }, 0) : size(x.t) + size(x.sub); }
  function flat(x) { return typeof x === 'string' ? x : x.t + ': ' + x.sub.join('; '); }
  function noLinks(h) { return h.replace(/<a\b[^>]*>/g, '<span>').replace(/<\/a>/g, '</span>'); }   // a stray tap must not leave the talk
  function wrap(h) { return '<div class="gd__body">' + noLinks(h) + '</div>'; }
  function cut(list, max, limit) {   // groups of at most `max` items and about `limit` characters; no single short item left alone
    var out = [], cur = [], n = 0;
    list.forEach(function (x) { var l = size(x) + 14; if (cur.length && (cur.length >= max || n + l > limit)) { out.push(cur); cur = []; n = 0; } cur.push(x); n += l; });
    if (cur.length) out.push(cur);
    var z = out.length - 1;
    if (z > 0 && out[z].length === 1 && out[z - 1].length > 2 && size(out[z]) < limit / 2) out[z].unshift(out[z - 1].pop());
    return out;
  }
  function blockText(b) {   // a box as plain sentences, for the notes
    if (b.ul) return b.ul.map(flat).join(' ');
    if (b.table) return b.table.rows.map(function (r) { return r.filter(Boolean).join(': '); }).join('. ') + '.';
    if (b.order) return b.order.title + ': ' + b.order.lines.join('; ') + '.';
    if (b.check) return '**To confirm:** ' + b.check;
    return b.p || b.note || (b.h ? b.h + '.' : '');
  }
  function sources(src) { return src && src.length ? 'Source: ' + src.map(function (x) { return x[1]; }).join('; ') + '.' : ''; }

  /* ---------- blocks to slides ---------- */
  /* o: {part, sec, title, from, more}. `more` = show the added boxes. Returns slides, in the page's order. */
  function fromBlocks(blocks, o) {
    var all = [], group = [], h = '', stream = [], notes = [];
    function tag(t, from) { return [t && t !== o.title ? o.title : '', from || o.from].filter(Boolean).join(' · '); }
    function put(s) { s.part = o.part; s.sec = o.sec; s.h = s.h || h || o.title; s.tag = s.tag || tag(s.h); s.notes = s.notes || []; group.push(s); return s; }
    function flow() {   // the text blocks gathered so far
      var out = [], cur = null, n = 0;
      function open() { cur = []; n = 0; out.push(cur); }
      stream.forEach(function (x) {
        var l = size(x.v) + 14;
        if (!cur || (x.k === 'check' ? n + l > 980 : cur.length >= 9 || (n && n + l > LIMIT))) {
          var lead = cur && cur.length > 1 && x.k === 'li' && cur[cur.length - 1].k === 'p' ? cur.pop() : null;   // a lead-in line stays with its list
          open(); if (lead) { cur.push(lead); n += size(lead.v); }
        }
        cur.push(x); n += l;
      });
      var z = out.length - 1, prev = out[z - 1];   // no single line left on its own
      if (z > 0 && out[z].length === 1 && out[z][0].k === 'li' && size(out[z][0].v) < 200 && prev.length > 3 && prev[prev.length - 1].k === 'li') out[z].unshift(prev.pop());
      out.forEach(function (list) {
        var html = '', li = [], has = false;
        function end() { if (li.length) html += A().list(li); li = []; }
        list.forEach(function (x) {
          if (x.k === 'li') { li.push(x.v); return; }
          end(); if (x.k === 'check') { has = true; html += A().check(x.v); } else html += A().block(x.k === 'p' ? { p: x.v } : { note: x.v });
        });
        end(); put({ html: wrap(html), check: has });
      });
      stream = [];
    }
    function close() {   // end of a heading: point to a "To confirm" that is on another slide, and attach what was left out
      flow();
      if (group.some(function (s) { return s.check; })) group.forEach(function (s) { if (!s.check && !s.extra) s.html += '<p class="pm-see">Something here is still to confirm. See “To confirm” on the slides under this heading.</p>'; });
      if (notes.length) { var to = group[group.length - 1] || all[all.length - 1]; if (to) { to.notes = to.notes.concat(notes); notes = []; } }
      all = all.concat(group); group = [];
    }
    function own(i) {   // has the heading that holds block i anything of its own besides "To confirm" or a few words?
      var a = i, z = i; while (a > 0 && !blocks[a].h) a--; z++; while (z < blocks.length && !blocks[z].h) z++;
      return blocks.slice(a, z).some(function (b) { return b.p && size(b.p) > 60 || b.ul || b.note || b.table || b.order; });
    }
    blocks.forEach(function (b, i) {
      if (b.h) { close(); h = b.h; }
      else if (b.p) stream.push({ k: 'p', v: b.p });
      else if (b.note) stream.push({ k: 'note', v: b.note });
      else if (b.check) stream.push({ k: 'check', v: b.check });
      else if (b.ul) b.ul.forEach(function (x) {
        if (typeof x === 'string' || size(x) <= LIMIT) { stream.push({ k: 'li', v: x }); return; }
        cut(x.sub, 9, LIMIT - 80).forEach(function (sub, k) { stream.push({ k: 'li', v: { t: x.t + (k ? ' (continued)' : ''), sub: sub } }); });
      });
      else if (b.table) { flow(); cut(b.table.rows, b.table.head.length > 3 ? 5 : 7, 620).forEach(function (rows) { put({ html: wrap(A().block({ table: { head: b.table.head, rows: rows } })) }); }); }
      else if (b.order) {
        flow();
        cut(b.order.lines, 16, 760).forEach(function (lines) { put({ h: b.order.title, html: wrap('<ul class="gd__lines">' + lines.map(function (l) { return '<li' + (/^- /.test(l) ? ' class="is-sub"' : '') + '>' + esc(l.replace(/^- /, '')) + '</li>'; }).join('') + '</ul>'), notes: ['To copy these lines, open “' + o.title + '” in Ward Kit.'] }); });
      }
      else if (b.extra) {
        var x = b.extra, from = x.tag || ADDED, say = sources(x.src);
        if (o.more || !own(i)) {
          var few = stream.length && stream.every(function (y) { return y.k === 'p'; }) && size(stream.map(function (y) { return y.v; })) <= 60 ? stream.map(function (y) { return y.v; }).join(' ') : '';
          if (few) stream = []; else flow();   // a few words of the guide do not fill a slide: they open the box instead
          fromBlocks(x.blocks, { part: o.part, sec: o.sec, title: x.title, from: [o.title, from].join(' · '), more: true }).forEach(function (s, k) { s.extra = true; if (few && !k) s.html = '<p>' + (h ? '<strong>' + esc(h.replace(/^\d+\.\s*/, '')) + ':</strong> ' : '') + A().fmt(few) + '</p>' + s.html; if (say) s.notes.push(say); group.push(s); });
        } else notes.push('**' + x.title + '** (' + from + '). ' + x.blocks.map(blockText).filter(Boolean).join(' ') + (say ? ' ' + say : ''));
      }
      else if (b.links) notes.push('See also in Ward Kit: ' + b.links.map(function (l) { return l[1]; }).join('; ') + '.');
      else if (b.refer) notes.push('In Ward Kit: ' + b.refer.title + '.');
      else if (b.tool) notes.push('The calculator for this is on “' + o.title + '” in Ward Kit.');
    });
    close();
    if (notes.length && all.length) all[all.length - 1].notes = all[all.length - 1].notes.concat(notes);
    return all;
  }
  function rowsHTML(rows) { return wrap('<dl class="gd__med">' + rows.map(function (r) { return '<div class="gd__row"><dt>' + esc(r[0]) + '</dt><dd>' + (r[1].length > 1 ? A().list(r[1]) : A().fmt(r[1][0])) + '</dd></div>'; }).join('') + '</dl>'); }
  function arr(x) { return x == null ? [] : typeof x === 'string' ? [x] : x; }

  /* ---------- parts of a talk: one protocol page, one medicine or one table ---------- */
  function pagePart(pg, base) {
    var from = pg.extra ? ADDED : pg.rounds ? 'ACIU rounds' : base === 'meds' ? 'Rounds, first-year guide, books and drug labels' : 'First-year guide';
    return { title: pg.title, heads: pg.blocks.filter(function (b) { return b.h; }).map(function (b) { return b.h; }),
      slides: function (mode) {
        var out = fromBlocks(pg.blocks, { part: pg.title, sec: '#/' + base + '/' + pg.id, title: pg.title, from: from, more: mode !== 'short' });
        if (out[0]) out[0].notes = [pg.sum].concat(pg.rounds ? [G.roundsSource] : [], sources(pg.src), out[0].notes).filter(Boolean);
        return out;
      },
      asks: function () {
        var out = [], facts = [];
        pg.blocks.forEach(function (b) {
          if (b.order) out.push({ h: b.order.title, q: 'What would you write? Say the orders or headings before they are shown.', a: '<ul class="gd__lines">' + b.order.lines.map(function (l) { return '<li' + (/^- /.test(l) ? ' class="is-sub"' : '') + '>' + esc(l.replace(/^- /, '')) + '</li>'; }).join('') + '</ul>', long: size(b.order.lines) > 620 });
          if (b.ul) b.ul.forEach(function (x) { if (typeof x === 'string' && /\S.*\*\*.+?\*\*|\*\*.+?\*\*.*\S/.test(x) && !/^\*\*[^*]+\*\*$/.test(x)) facts.push(x); });
        });
        out = out.filter(function (q) { return !q.long; });
        if (facts.length > 1) cut(facts, 5, 480).slice(0, 2).forEach(function (f) { out.push({ h: pg.title, blanks: f }); });
        var ck = pg.blocks.filter(function (b) { return b.check; }).length;
        out.forEach(function (q) { q.part = pg.title; q.sec = '#/' + base + '/' + pg.id; q.warn = ck ? 'This topic has points still to confirm. See its slides.' : ''; });
        return out;
      },
      src: function () { return (pg.src || []).concat(pg.blocks.reduce(function (a, b) { return a.concat(b.extra && b.extra.src || []); }, [])); } };
  }
  function medPart(m) {
    var sec = '#/meds/' + m.id, b = m.books;
    return { title: m.name, heads: [],
      slides: function (mode) {
        var out = [], checks = m.check || [], rows = [['Dose', m.dose.length ? m.dose : ['Not in the guide']], ['Available as', m.forms], ['Notes', m.notes], ['Adverse effects', m.ae]].filter(function (r) { return r[1].length; });
        function put(from, html, more) { var s = { part: m.name, sec: sec, h: m.name, tag: from, html: html, notes: [] }; Object.keys(more || {}).forEach(function (k) { s[k] = more[k]; }); out.push(s); return s; }
        var fits = checks.length && size(rows.map(function (r) { return r[1]; })) + size(checks) < 620;
        put('First-year guide', rowsHTML(rows) + (fits ? wrap(checks.map(A().check).join('')) : ''), { check: fits });
        if (checks.length && !fits) cut(checks, 3, 700).forEach(function (c) { put('To confirm', wrap(c.map(A().check).join('')), { check: true }); });
        if (m.rounds) cut(m.rounds, 8, LIMIT).forEach(function (r) { put('From ACIU rounds', wrap(A().list(r))); });
        if (checks.length) out.forEach(function (s) { if (!s.check) s.html += '<p class="pm-see">Something here is still to confirm. See “To confirm” on the slides for this medicine.</p>'; });
        fromBlocks(m.blocks || [], { part: m.name, sec: sec, title: m.name, from: 'First-year guide', more: mode !== 'short' }).forEach(function (s) { out.push(s); });
        if (b) {
          var bk = [['Used for', b.use, 1], ['How it works', b.how, 1], ['Textbook dose', b.dose], ['Side effects', b.se], ['Monitor', b.mon], ['Interactions', b.int], ['Remember', b.tip, 1]].map(function (r) { return [r[0], arr(r[1]), r[2]]; }).filter(function (r) { return r[1].length; });
          var show = mode === 'full' ? bk : mode === 'key' ? bk.filter(function (r) { return !r[2]; }) : [], rest = bk.filter(function (r) { return show.indexOf(r) < 0; });
          cut(show.map(function (r) { return { t: r[0], sub: r[1] }; }), 4, LIMIT).forEach(function (r) { put(BOOKS, rowsHTML(r.map(function (x) { return [x.t, x.sub]; }))); });
          if (rest.length) out[out.length - 1].notes.push('**From the books** (' + BOOKS.toLowerCase().replace('mmwgh', 'MMWGH') + '). ' + rest.map(function (r) { return '**' + r[0] + ':** ' + r[1].join(' '); }).join(' '));
        }
        return out;
      },
      asks: function () {
        if (!m.dose.length) return [];
        return [{ part: m.name, sec: sec, h: m.name, q: 'What dose does the first-year guide give' + (m.ae.length ? ', and which adverse effects do you watch for?' : '?'), a: A().list(['**Dose:** ' + m.dose.join('; ')].concat(m.ae.length ? ['**Adverse effects:** ' + m.ae.join('; ')] : [])), warn: m.check ? 'This medicine has points still to confirm. See its slides.' : '' }];
      },
      src: function () {
        return [].concat(b && b.k ? [['', 'Kaplan Study drug page']] : [], b && b.s ? [['', 'Stahl drug page']] : [], b && b.src || [], (m.blocks || []).reduce(function (a, x) { return a.concat(x.extra && x.extra.src || []); }, []));
      } };
  }
  function equivPart() {
    var q = M.equiv;
    return { title: q.title, heads: [], asks: function () { return []; }, src: function () { return []; },
      slides: function () {
        var out = [];
        q.groups.forEach(function (g) { cut(g[1], 10, 900).forEach(function (rows) { out.push({ part: q.title, sec: '#/meds/equivalents', h: g[0], tag: q.title + ' · First-year guide', check: true, notes: [q.base], html: wrap(A().block({ table: { head: ['Medicine', 'Dose equal to chlorpromazine 100 mg (mg)'], rows: rows } }) + A().check(q.check)) }); }); });
        return out;
      } };
  }

  /* ---------- talks ---------- */
  function foot(kind) {
    return (G.verified ? '' : 'Pending Dr. Navarro’s review. ') + (kind === 'extra' ? 'Not in the senior’s guide.' : kind === 'mix' ? 'From rounds, a senior’s guide and books.' : 'From a senior resident’s guide.') + ' Not an approved MMWGH protocol. Check with your senior or consultant.';
  }
  function kindOf(p) { return p.extra ? 'extra' : p.rounds ? 'mix' : ''; }
  function talk(id, title, over, parts, kind, back) {
    return { id: id, title: title, short: title, over: over, book: A().APP, back: back, foot: foot(kind), aid: 'Not an approved protocol',
      end: 'Educational and clinical aid. Not a substitute for MMWGH protocols, your consultant’s judgement or legal advice.', parts: parts, guide: { parts: parts.map(function (p) { return { title: p.title, sections: [] }; }) } };
  }
  function get(id) {
    if (made[id]) return made[id];
    var m = /^([pmgc])-(.+)$/.exec(id || ''), t = null, x; if (!m) return null;
    function find(list) { return (list || []).filter(function (p) { return p.id === m[2]; })[0]; }
    if (m[1] === 'p' && (x = find(G.pages))) t = talk(id, x.title, 'ACIU/ER', [pagePart(x, 'protocols')], kindOf(x), '#/protocols/' + x.id);
    else if (m[1] === 'm') {
      if (m[2] === 'equivalents') t = talk(id, M.equiv.title, 'Meds', [equivPart()], '', '#/meds/equivalents');
      else if ((x = find(M.list))) t = talk(id, x.name, A().medClass(x.cls), [medPart(x)], 'mix', '#/meds/' + x.id);
      else if ((x = find(M.pages))) t = talk(id, x.title, 'Meds', [pagePart(x, 'meds')], 'mix', '#/meds/' + x.id);
    } else {
      x = (m[1] === 'g' ? G.groups : M.classes).filter(function (g) { return g[0] === m[2]; })[0];
      var list = !x ? [] : m[1] === 'g' ? G.pages.filter(function (p) { return p.group === x[0]; }) : M.list.filter(function (p) { return p.cls === x[0]; });
      if (list.length) t = talk(id, x[1], m[1] === 'g' ? 'ACIU/ER' : 'Meds', list.map(function (p) { return m[1] === 'g' ? pagePart(p, 'protocols') : medPart(p); }), m[1] === 'c' || list.some(kindOf) ? 'mix' : '', '#/present');
    }
    return t ? made[id] = t : null;
  }
  function slides(t, mode, skip) {
    var out = [{ kind: 'start', h: 'Start' }], parts = t.parts.filter(function (p, k) { return skip.indexOf(k) < 0; }), asks = [], src = [], seen = {};
    parts.forEach(function (p) {
      if (t.parts.length > 1 && mode !== 'short' && p.heads.length) out.push({ kind: 'part', part: p.title, h: p.title, html: '<ol>' + p.heads.map(function (h) { return '<li>' + esc(h.replace(/^\d+\.\s*/, '')) + '</li>'; }).join('') + '</ol>' });
      out = out.concat(p.slides(mode)); asks = asks.concat(p.asks());
      p.src().forEach(function (x) { if (!seen[x[1]]) { seen[x[1]] = 1; src.push(x[1]); } });
    });
    var n = mode === 'full' ? 12 : mode === 'key' ? 4 : 2, step = Math.max(1, Math.ceil(asks.length / n));
    asks = asks.filter(function (q, k) { return k % step === 0; }).slice(0, n);
    if (asks.length) out.push({ kind: 'part', part: 'Check the room', h: 'Check the room', html: '<p>Say each answer before it is shown.</p>' });
    asks.forEach(function (q) {
      var s = { part: 'Check the room', sec: q.sec, h: q.h, notes: [] }, warn = q.warn ? '<p class="pm-see">' + esc(q.warn) + '</p>' : '';
      if (q.blanks) { s.tag = 'Fill in the blanks'; s.blanks = 1; s.html = '<ul>' + q.blanks.map(function (x) { return '<li>' + A().fmt(x) + '</li>'; }).join('') + '</ul>' + warn; }
      else { s.tag = 'Ask the room'; s.html = '<p class="pm-case">' + esc(q.q) + '</p>'; s.ans = '<p class="pm-ans__k">Answer</p>' + q.a + warn; }
      out.push(s);
    });
    if (mode === 'full' && src.length) cut(src, 9, 700).forEach(function (list) { out.push({ part: 'Sources', h: 'Sources', tag: 'For the added boxes', html: '<ul>' + list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>', notes: ['The links are on each page in Ward Kit.'] }); });
    out.push({ kind: 'end', part: 'End', h: 'Questions?' });
    return out;
  }

  /* ---------- #/present: every talk in one list ---------- */
  function index() {
    function row(id, title, sum) { return '<a class="row sit" href="#/present/' + esc(id) + '">' + A().icon('screen', 'sit__ico') + '<span><h3>' + esc(title) + '</h3><p>' + esc(sum) + '</p></span><span class="sit__go" aria-hidden="true">›</span></a>'; }
    return '<div class="wrap page gd"><header class="page__head"><h1>Present</h1><p>Show a topic as full-screen slides, for a report or a teaching session. Choose the length on the first slide, or save it as a PowerPoint file.</p></header>' +
      '<h2>Medicines</h2><div class="sit-list">' + M.classes.map(function (c) { var n = M.list.filter(function (m) { return m.cls === c[0]; }); return n.length ? row('c-' + c[0], c[1], n.map(function (m) { return m.name; }).join(', ')) : ''; }).join('') +
        (M.pages || []).map(function (p) { return row('m-' + p.id, p.title, p.sum); }).join('') + row('m-equivalents', M.equiv.title, M.equiv.base) + '</div>' +
      '<p class="muted">For one medicine, open it in <a href="#/meds">Meds</a> and tap Present.</p>' +
      G.groups.map(function (g) {
        var list = G.pages.filter(function (p) { return p.group === g[0]; }); if (!list.length) return '';
        return '<h2>' + esc(g[1]) + '</h2><div class="sit-list">' + (list.length > 1 ? row('g-' + g[0], 'All of “' + g[1] + '”', list.length + ' topics in one talk. Leave some out on the first slide.') : '') + list.map(function (p) { return row('p-' + p.id, p.title, p.sum); }).join('') + '</div>';
      }).join('') +
      '<p class="muted">Referrals, saved results and discharge checklists cannot be presented, because they can hold patient details.</p>' + A().aidNote + '</div>';
  }
  window.Talks = { get: get, slides: slides, index: index };
})();
