/* Pure rules: dates, phone numbers, what is due, messages, import, counts. No page code. */
(function (root) {
  var R = root.REG = root.REG || {};
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  R.iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parts = function (s) { return s.split('-').map(Number); };
  R.add = function (s, n) { var p = parts(s); return R.iso(new Date(p[0], p[1] - 1, p[2] + n, 12)); };
  R.gap = function (a, b) { var x = parts(a), y = parts(b); return Math.round((Date.UTC(y[0], y[1] - 1, y[2]) - Date.UTC(x[0], x[1] - 1, x[2])) / 864e5); };
  R.isDate = function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || '') && R.add(s, 0) === s; };

  /* Returns digits ready for wa.me, or '' when it is not a mobile number */
  R.phone = function (v) {
    var s = String(v == null ? '' : v).replace(/[०-९]/g, function (c) { return c.charCodeAt(0) - 0x0966; }).trim();
    var plus = /^(\+|00)/.test(s), d = s.replace(/\D/g, '');
    if (/^0\d{2,4}[\s-]+\d{6,8}$/.test(s)) return ''; /* landline written with its city code */
    if (/^00/.test(s)) d = d.slice(2);
    if (plus && d.slice(0, 2) !== '91') return d.length >= 8 && d.length <= 15 ? d : '';
    if (d.length === 12 && d.slice(0, 2) === '91') d = d.slice(2);
    if (d.length === 11 && d[0] === '0') d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? '91' + d : '';
  };
  R.showPhone = function (p) { return /^91\d{10}$/.test(p) ? p.slice(2, 7) + ' ' + p.slice(7) : '+' + p; };

  var log = function (l, k, now, x) { l.log.push({ t: now, k: k, x: x || '' }); };
  R.make = function (f, today, now) {
    var l = { id: f.id, name: String(f.name || '').trim(), phone: f.phone, want: String(f.want || '').trim(), source: f.source || '', asked: f.asked !== false,
      stage: 'open', step: 'first', due: today, created: today, log: [] };
    log(l, 'new', now);
    if (String(f.note || '').trim()) log(l, 'note', now, String(f.note).trim());
    return l;
  };
  /* The owner confirmed the message went out */
  R.sent = function (l, today, now) {
    var s = l.step; delete l.pending; log(l, 'sent', now, s);
    if (s === 'first') { l.step = 'second'; l.due = R.add(today, 3); }
    else if (s === 'second') { l.step = 'last'; l.due = R.add(today, 7); }
    else if (s === 'check' || s === 'missed') { l.step = 'last'; l.due = R.add(today, 5); }
    else if (s === 'visit') { l.step = 'came'; l.due = l.visit.date; }
    else if (s === 'last') R.close(l, 'quiet', now);
    return l;
  };
  R.later = function (l, date, now) { delete l.pending; delete l.visit; l.stage = 'open'; l.step = 'check'; l.due = date; log(l, 'later', now, date); return l; };
  R.visit = function (l, date, time, today, now) {
    delete l.pending; l.stage = 'visit'; l.visit = { date: date, time: time || '' }; l.step = 'visit';
    var before = R.add(date, -1); l.due = before < today ? today : before;
    log(l, 'visit', now, date + (time ? ' ' + time : '')); return l;
  };
  R.missed = function (l, today, now) { delete l.pending; delete l.visit; l.stage = 'open'; l.step = 'missed'; l.due = today; log(l, 'missed', now); return l; };
  /* Rupees from what was typed: 0 when empty, -1 when it is not a plain number */
  R.amount = function (v) { v = String(v == null ? '' : v).replace(/[₹,\s]/g, ''); return !v ? 0 : /^\d{1,9}(\.\d{1,2})?$/.test(v) ? Math.round(Number(v)) : -1; };
  R.join = function (l, amount, now) { delete l.pending; l.stage = 'joined'; l.due = ''; l.amount = Math.max(0, R.amount(amount)); log(l, 'joined', now, l.amount ? String(l.amount) : ''); return l; };
  R.close = function (l, why, now) { delete l.pending; l.stage = 'closed'; l.why = why; l.due = ''; log(l, 'closed', now, why); return l; };
  R.reopen = function (l, today, now) { l.stage = 'open'; l.step = 'check'; l.due = today; delete l.why; delete l.amount; log(l, 'reopen', now); return l; };
  /* A visit whose day has passed needs an answer, even if the reminder was never sent */
  /* The follow-up line: what was sent, what is due, what comes after, then it stops */
  R.track = function (l, today) {
    var out = l.log.filter(function (e) { return e.k === 'sent'; }).slice(-3).map(function (e) { return { date: R.iso(new Date(e.t)), state: 'done', step: e.x }; });
    if (l.stage !== 'open' && l.stage !== 'visit') return out;
    var s = R.now(l, today); out.push({ date: l.due, state: l.due <= today ? 'due' : 'next', step: s });
    var from = l.due < today ? today : l.due;
    if (s === 'first') { out.push({ date: R.add(from, 3), state: 'next', step: 'second' }); from = R.add(from, 3); }
    if (s === 'first' || s === 'second') out.push({ date: R.add(from, 7), state: 'next', step: 'last' });
    if (s === 'check' || s === 'missed') out.push({ date: R.add(from, 5), state: 'next', step: 'last' });
    return out;
  };
  R.now = function (l, today) { return l.stage === 'visit' && l.visit.date < today ? 'came' : l.step; };
  R.canMessage = function (l, today) { return (l.stage === 'open' || l.stage === 'visit') && R.now(l, today) !== 'came'; };
  R.due = function (list, today) {
    var rank = function (l) { var s = R.now(l, today); return s === 'first' ? 0 : s === 'came' || s === 'visit' ? 1 : 2; };
    return list.filter(function (l) { return l.due && l.due <= today; }).sort(function (a, b) {
      return rank(a) - rank(b) || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0) || (a.created < b.created ? -1 : a.created > b.created ? 1 : 0);
    });
  };
  R.next = function (list, today) { return list.filter(function (l) { return l.due > today; }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; }); };

  /* Message for the current step. Empty when this person never asked. */
  R.message = function (l, set, lang, today) {
    var T = R.TEXT[lang], step = R.now(l, today);
    if ((step === 'first' || step === 'second') && !l.asked) return '';
    var t = T[step]; if (!t) return '';
    var name = l.name ? ' ' + l.name : '', me = String(set.me || '').trim(), biz = String(set.biz || '').trim();
    var who = lang === 'hi' ? (me ? 'main ' + me + ', ' + biz + ' se.' : biz + ' se message hai.') : (me ? "I'm " + me + ' from ' + biz + '.' : 'this is ' + biz + '.');
    var asks = T.ask[set.type] || T.ask.other;
    var v = l.visit || {}, when = v.date ? R.day(v.date, lang) + (v.time ? (lang === 'hi' ? ', ' : ' at ') + R.clock(v.time) : '') : '';
    var rate = String(set.rate || '').trim(); if (rate) rate = ' ' + rate + (/[.!?]$/.test(rate) ? '' : '.');
    var out = t[l.want ? 0 : 1];
    return out.replace(/\{(name|who|biz|want|ask|when|rate)\}/g, function (m, k) { return { name: name, who: who, biz: biz, want: l.want, ask: asks, when: when, rate: rate }[k]; });
  };
  R.day = function (s, lang) { var p = parts(s); return R.DAYS[lang][new Date(p[0], p[1] - 1, p[2], 12).getDay()] + ', ' + p[2] + ' ' + R.MONTHS[p[1] - 1]; };
  R.clock = function (t) { var p = t.split(':'), h = Number(p[0]); return (h % 12 || 12) + ':' + p[1] + ' ' + (h < 12 ? 'am' : 'pm'); };
  R.link = function (l, text) { return 'https://wa.me/' + l.phone + (text ? '?text=' + encodeURIComponent(text) : ''); };

  R.csv = function (text) {
    text = String(text).replace(/^\uFEFF/, '');
    var first = text.split(/\r?\n/)[0], sep = [',', '\t', ';'].sort(function (a, b) { return first.split(b).length - first.split(a).length; })[0];
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"' && !cell) q = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return x.trim(); }); });
  };
  var HEAD = { name: /^(full[ _]?name|name|customer.*|naam|gym|salon|business( name)?|student.*|lead name)$/i, phone: /(phone|mobile|whats ?app|contact|number)/i,
    want: /(interest|want|service|course|plan|requirement|looking|chahiye)/i, note: /(note|remark|comment|area|city)/i, source: /(source|platform)/i };
  /* Reads a sheet and says what would be added. Changes nothing. */
  R.plan = function (text, have) {
    var rows = R.csv(text), col = {}, out = { ok: [], dup: 0, bad: [], error: '' };
    if (!rows.length) { out.error = 'empty'; return out; }
    Object.keys(HEAD).forEach(function (k) { rows[0].some(function (h, i) { if (HEAD[k].test(h.trim()) && !Object.keys(col).some(function (x) { return col[x] === i; })) { col[k] = i; return true; } }); });
    var body = rows.slice(1);
    if (col.phone == null) {
      /* No heading row: take the first column that holds a mobile number */
      var at = -1; rows[0].some(function (c, i) { if (R.phone(c)) { at = i; return true; } });
      if (at < 0) { out.error = 'nophone'; return out; }
      col = { phone: at, name: at === 0 ? 1 : 0 }; body = rows;
    }
    var seen = {}; have.forEach(function (l) { seen[l.phone] = 1; });
    body.forEach(function (r) {
      var get = function (k) { return col[k] == null ? '' : String(r[col[k]] || '').trim().slice(0, 200); }, raw = get('phone').replace(/^p:/, ''), p = R.phone(raw);
      if (!p) out.bad.push((get('name') || '?') + ' ' + raw);
      else if (seen[p]) out.dup++;
      else { seen[p] = 1; out.ok.push({ name: get('name'), phone: p, want: get('want'), note: get('note'), source: get('source') }); }
    });
    return out;
  };
  /* A cell that starts like a formula is made plain, so a sheet app never runs it */
  R.cell = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  R.toCsv = function (list) {
    var head = ['Name', 'Phone', 'Wants', 'Source', 'Date', 'Status', 'Next date', 'Amount', 'Notes'];
    return '\uFEFF' + [head].concat(list.map(function (l) {
      return [l.name, l.phone, l.want, l.source, l.created, l.stage + (l.why ? ' (' + l.why + ')' : ''), l.due, l.amount || '', l.log.filter(function (e) { return e.k === 'note'; }).map(function (e) { return e.x; }).join('; ')];
    })).map(function (r) { return r.map(R.cell).join(','); }).join('\r\n');
  };

  /* Everyone who asked in that month, and what became of them so far */
  R.counts = function (list, month) {
    var has = function (l, k) { return l.log.some(function (e) { return e.k === k; }); };
    var sameDay = function (l) { return l.log.some(function (e) { return e.k === 'sent' && e.x === 'first' && R.iso(new Date(e.t)) === l.created; }); };
    var sum = function (a) { return { all: a.length, fast: a.filter(sameDay).length, visit: a.filter(function (l) { return has(l, 'visit'); }).length,
      joined: a.filter(function (l) { return l.stage === 'joined'; }).length, amount: a.reduce(function (n, l) { return n + (l.stage === 'joined' ? l.amount || 0 : 0); }, 0) }; };
    var mine = list.filter(function (l) { return l.asked && l.created.slice(0, 7) === month; }), by = {};
    mine.forEach(function (l) { var s = l.source || ''; (by[s] = by[s] || []).push(l); });
    return { total: sum(mine), by: Object.keys(by).map(function (s) { var r = sum(by[s]); r.source = s; return r; }).sort(function (a, b) { return b.all - a.all; }) };
  };

  var STAGES = ['open', 'visit', 'joined', 'closed'], STEPS = ['first', 'second', 'last', 'check', 'missed', 'visit', 'came'];
  /* Accept a backup only when every record is usable, so a wrong file cannot break the register */
  R.readBackup = function (text) {
    var d; try { d = JSON.parse(text); } catch (e) { return null; }
    if (!d || d.app !== 'enquiry-register' || !Array.isArray(d.leads) || !d.set || typeof d.set !== 'object') return null;
    var str = function (v) { return typeof v === 'string'; }, ids = {};
    var ok = d.leads.every(function (l) {
      if (!l || !str(l.id) || !l.id || ids[l.id] || !str(l.name) || !/^\d{8,15}$/.test(l.phone) || !str(l.want) || !str(l.source) || typeof l.asked !== 'boolean') return false;
      ids[l.id] = 1;
      if (STAGES.indexOf(l.stage) < 0 || STEPS.indexOf(l.step) < 0 || !R.isDate(l.created) || (l.due !== '' && !R.isDate(l.due))) return false;
      if (l.stage === 'visit' && !(l.visit && R.isDate(l.visit.date) && /^(\d\d:\d\d)?$/.test(l.visit.time))) return false;
      if (l.amount != null && !(typeof l.amount === 'number' && isFinite(l.amount))) return false;
      return Array.isArray(l.log) && l.log.every(function (e) { return e && str(e.t) && !isNaN(Date.parse(e.t)) && str(e.k) && str(e.x); });
    });
    return ok ? d : null;
  };
  /* Repeating phone-calendar reminder, because a web page cannot ring by itself */
  R.ics = function (time, today, title) {
    var t = time.replace(':', '') + '00', d = today.replace(/-/g, '');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Enquiry register//EN', 'BEGIN:VEVENT', 'UID:enquiry-register-daily', 'DTSTAMP:' + d + 'T000000Z', 'DTSTART:' + d + 'T' + t, 'DURATION:PT10M', 'RRULE:FREQ=DAILY',
      'SUMMARY:' + title, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  };
})(typeof window !== 'undefined' ? window : globalThis);
