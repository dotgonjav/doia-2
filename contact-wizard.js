/*
 * Contactformulier doia.be, ingekorte versie (december 2026)
 * 2 stappen. Elke aanvraag is een vrijblijvende kennismaking; het voorstel (Ontwerp of Ontwerp met begeleiding) volgt daarna.
 * Vervangt het vorige contact-wizard.js. Werkt met dezelfde HTML, styles.css en postcodes-be.js.
 * Let op: window.doiaTrackLead() onderaan meet de leads in Google. Niet verwijderen.
 */
(function () {
  var form = document.getElementById('wiz');
  if (!form) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';

  /* ---------- Teksten ---------- */
  var T = EN ? {
    back: '← Previous', next: 'Next →', send: 'Book an introduction →', sending: 'Sending…',
    need: 'Choose an option to continue', fill: 'Please fill this in to continue', specify: 'Please specify',
    pcErr: 'Please enter a valid Belgian postcode', intlErr: 'Please enter postcode and town',
    cc: 'Country code', ccOther: 'Other', ccFull: '+… full number', intlPh: 'Postcode and town', ctryPh: 'Country',
    inBe: 'Belgium', ctryErr: 'Please enter the country', ctryEx: 'E.g. Netherlands', abroad: 'Outside Belgium', pc: 'Postcode of the property', intlEx: 'E.g. 4811 AA Breda', town: 'Municipality', optional: 'optional', choose: 'Choose',
    subject: 'New enquiry doia.be · Introduction', interest: 'Interest',
    f: {
      name: 'Name', first: 'First name', last: 'Last name', email: 'Email', phone: 'Phone', yourFirst: 'Your first name', yourLast: 'Your last name', you: 'you@email.com',
      errFirst: 'Please enter your first name', errLast: 'Please enter your last name', errEmail: 'Please enter a valid email address', errPhone: 'Please enter your phone number',
      consent: 'I agree to the <a href="/en/privacy">privacy policy</a> and consent to the processing and storage of my personal data by Studio DOIA, for administrative and communication purposes.'
    }
  } : {
    back: '← Vorige', next: 'Volgende →', send: 'Plan een kennismaking →', sending: 'Verzenden…',
    need: 'Kies een optie om verder te gaan', fill: 'Vul dit in om verder te gaan', specify: 'Vul zelf in',
    pcErr: 'Vul een geldige Belgische postcode in', intlErr: 'Vul postcode en plaats in',
    cc: 'Landcode', ccOther: 'Ander', ccFull: '+… volledig nummer', intlPh: 'Postcode en plaats', ctryPh: 'Land',
    inBe: 'België', ctryErr: 'Vul het land in', ctryEx: 'Bv. Nederland', abroad: 'Buiten België', pc: 'Postcode van het pand', intlEx: 'Bv. 4811 AA Breda', town: 'Gemeente', optional: 'optioneel', choose: 'Kies',
    subject: 'Nieuwe projectaanvraag doia.be · Kennismaking', interest: 'Interesse',
    f: {
      name: 'Naam', first: 'Voornaam', last: 'Achternaam', email: 'E-mail', phone: 'Telefoon', yourFirst: 'Uw voornaam', yourLast: 'Uw achternaam', you: 'u@email.com',
      errFirst: 'Vul uw voornaam in', errLast: 'Vul uw achternaam in', errEmail: 'Voer een geldig e-mailadres in', errPhone: 'Vul uw telefoonnummer in',
      consent: 'Ik ga akkoord met het <a href="/privacy">privacybeleid</a> en geef toestemming voor de verwerking en opslag van mijn persoonsgegevens door Studio DOIA, voor administratieve en communicatiedoeleinden.'
    }
  };

  /* ---------- Vragen ----------
   * label = naam van het veld in de mail die je ontvangt */
  var Q = EN ? {
    type: { label: 'Type of property', q: 'What type of property is it?', opts: ['House', 'Apartment', 'Hotel', 'Restaurant', 'Bar', 'Office', 'Other'] },
    locatie: { label: 'Location', q: 'Where is the project located?', ph: 'E.g. 2000' },
    budget: { label: 'Budget', q: 'What building budget do you roughly have in mind, excluding fees?', opts: ['Under € 75,000', '€ 75,000 – 150,000', 'Over € 150,000', 'Not sure yet'] },
    bericht: { label: 'Message', q: 'What would you like to talk about?', ph: 'E.g. your plans, the space, questions about how I work' },
    bron: { label: 'Source', q: 'How did you hear about Studio DOIA?', opts: ['Google', 'Google Maps', 'Instagram', 'LinkedIn', 'Word of mouth', 'Other'] }
  } : {
    type: { label: 'Type pand', q: 'Om wat voor pand gaat het?', opts: ['Huis', 'Appartement', 'Hotel', 'Restaurant', 'Bar', 'Kantoor', 'Ander'] },
    locatie: { label: 'Locatie', q: 'Waar bevindt het project zich?', ph: 'Bv. 2000' },
    budget: { label: 'Budget', q: 'Welk bouwbudget heeft u ongeveer voor ogen, exclusief ereloon?', opts: ['Minder dan 75.000\u00a0€', '75.000 – 150.000\u00a0€', 'Meer dan 150.000\u00a0€', 'Weet ik nog niet'] },
    bericht: { label: 'Bericht', q: 'Waarover wilt u het graag hebben?', ph: 'Bv. uw plannen, de ruimte, vragen over mijn werkwijze' },
    bron: { label: 'Bron', q: 'Hoe heeft u Studio DOIA leren kennen?', opts: ['Google', 'Google Maps', 'Instagram', 'LinkedIn', 'Via via', 'Ander'] }
  };
  Object.keys(Q).forEach(function (id) {
    Q[id].id = id;
    if (Q[id].opts) Q[id].opts = Q[id].opts.map(function (o) { return typeof o === 'string' ? { v: o } : o; });
  });

  /* ---------- Stappen ---------- */
  var S = [
    { id: 'project', fields: ['type', 'locatie', 'budget'], q: EN ? 'Tell me briefly about your project' : 'Vertel kort over uw project' },
    { id: 'contact', fields: ['bericht', 'bron'], contact: true, q: EN ? 'How can I reach you?' : 'Hoe kan ik u bereiken?' }
  ];

  var stage = document.getElementById('wiz-stage'), bar = document.getElementById('wiz-bar');
  var bBack = document.getElementById('wiz-back'), bSkip = document.getElementById('wiz-skip'), bNext = document.getElementById('wiz-next');
  var errEl = document.getElementById('form-error'), sent = document.getElementById('sent');
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var st = { first: '', last: '', email: '', phone: '', cc: null, consent: false, where: '', pc: '', intl: '', ctry: '' };
  var i = 0;

  /* ?dienst=ontwerp|begeleiding (dienstkaartjes op de homepage) komt als "Interesse" mee in de mail */
  var DIENST = EN ? { ontwerp: 'Design', begeleiding: 'Design with guidance' } : { ontwerp: 'Ontwerp', begeleiding: 'Ontwerp met begeleiding' };
  var interest = DIENST[new URLSearchParams(location.search).get('dienst')] || '';

  /* ---------- Postcode en gemeente ---------- */
  var PROV = EN ? ['Brussels', 'Walloon Brabant', 'Flemish Brabant', 'Antwerp', 'Limburg', 'Liège', 'Namur', 'Hainaut', 'Luxembourg', 'West Flanders', 'East Flanders']
    : ['Brussel', 'Waals-Brabant', 'Vlaams-Brabant', 'Antwerpen', 'Limburg', 'Luik', 'Namen', 'Henegouwen', 'Luxemburg', 'West-Vlaanderen', 'Oost-Vlaanderen'];
  function prov(n) {
    var r = [[1000, 1299, 0], [1300, 1499, 1], [1500, 1999, 2], [2000, 2999, 3], [3000, 3499, 2], [3500, 3999, 4], [4000, 4999, 5], [5000, 5999, 6], [6000, 6599, 7], [6600, 6999, 8], [7000, 7999, 7], [8000, 8999, 9], [9000, 9999, 10]];
    for (var k = 0; k < r.length; k++) if (n >= r[k][0] && n <= r[k][1]) return PROV[r[k][2]];
    return '';
  }
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, ''), PC = null, pcLoading = null;
  function loadPC() {
    if (PC) return Promise.resolve(PC);
    if (pcLoading) return pcLoading;
    pcLoading = new Promise(function (res) {
      var sc = document.createElement('script'); sc.src = BASE + 'postcodes-be.js';
      sc.onload = function () { PC = {}; (window.DOIA_PC || '').split('|').forEach(function (r) { var k = r.split(':'); if (k[1]) PC[k[0]] = k[1].split(';'); }); res(PC); };
      sc.onerror = function () { PC = {}; res(PC); };
      document.head.appendChild(sc);
    });
    return pcLoading;
  }
  function intlSet() {
    var p = st.intl.trim(), c = st.ctry.trim();
    st.locatie = p && c ? p + ', ' + c : '';
  }
  function pcSet() {
    var p = prov(+st.pc);
    st.pcOut = (st.pcGem ? st.pcGem + ' · ' : '') + p;
    st.locatie = st.pc + ' ' + (st.pcGem ? st.pcGem + ', ' : '') + p;
  }
  function pcShow() {
    var out = document.getElementById('pc-out'), man = document.getElementById('pc-man'), ops = document.getElementById('pc-opts'); if (!out) return;
    out.textContent = st.pcOut || ''; out.hidden = !st.pcOut; man.hidden = !st.pcManual;
    var n = st.pcNames || [];
    ops.hidden = n.length < 2;
    ops.innerHTML = n.length < 2 ? '' : n.map(function (g, k) { return optBtn('data-pc="' + k + '"', g, '', st.pcGem === g, true); }).join('');
  }
  function lookup(pc) {
    st.pcNames = []; st.pcGem = ''; st.pcManual = false;
    if (!prov(+pc)) { st.locatie = ''; st.pcOut = ''; pcShow(); return; }
    pcSet(); pcShow();
    loadPC().then(function (m) {
      if (st.pc !== pc || st.where !== 'be') return;
      var n = m[pc] || [];
      st.pcNames = n; st.pcManual = !n.length;
      if (n.length === 1) st.pcGem = n[0];
      pcSet(); pcShow();
    });
  }

  /* ---------- Telefoon ---------- */
  var CC = [['BE', '+32'], ['NL', '+31'], ['LU', '+352'], ['FR', '+33'], ['DE', '+49'], ['GB', '+44'], ['CH', '+41'], ['ES', '+34'], ['IT', '+39'], ['US', '+1']];
  var LAND_CC = { nederland: '+31', netherlands: '+31', 'the netherlands': '+31', luxemburg: '+352', luxembourg: '+352', frankrijk: '+33', france: '+33', duitsland: '+49', germany: '+49' };
  function cc() { return st.cc != null ? st.cc : (st.where === 'x' && LAND_CC[st.ctry.trim().toLowerCase()] || '+32'); }
  function fullPhone() {
    var p = st.phone.trim().replace(/[\s.\/()-]/g, '');
    if (/^\+/.test(p)) return p;
    if (/^00/.test(p)) return '+' + p.slice(2);
    return cc() ? cc() + ' ' + p.replace(/^0/, '') : p;
  }

  /* ---------- Bouwstenen ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function isOther(v) { return v === 'Ander' || v === 'Other'; }
  function optBtn(attr, v, sub, on, small) {
    return '<button type="button" class="opt' + (small ? ' opt--sm' : '') + '" ' + attr + ' aria-pressed="' + !!on + '"><span class="opt__box"></span><span class="opt__txt"><span class="opt__v">' + esc(v) + '</span>' + (sub ? '<span class="opt__s">' + esc(sub) + '</span>' : '') + '</span></button>';
  }
  function err(id, txt) { return '<p class="wiz__err" id="err-' + id + '" role="alert" hidden>' + txt + '</p>'; }
  function group(id, title, hint, body) {
    return '<div class="wiz__grp" role="group" aria-label="' + esc(title) + '" style="display:grid;gap:12px;margin-bottom:20px">' +
      '<p style="margin:0;color:var(--ink)">' + title + (hint ? '<span class="wiz__hint" style="display:block;margin-top:6px">' + hint + '</span>' : '') + '</p>' + body + '</div>';
  }
  function choices(f, small) {
    var other = f.opts.some(function (o) { return isOther(o.v); });
    return '<div class="wiz__opts' + (small ? ' wiz__pc-opts' : '') + '">' + f.opts.map(function (o, n) {
      return optBtn('data-f="' + f.id + '" data-n="' + n + '"', o.v, o.s, st[f.id] === o.v, small);
    }).join('') + '</div>' + (other ? '<div class="field field--box" id="other-' + f.id + '"' + (isOther(st[f.id]) ? '' : ' hidden') + '><input type="text" data-other="' + f.id + '" aria-label="' + T.specify + '" placeholder="' + T.specify + '" value="' + esc(st[f.id + 'X'] || '') + '" /></div>' : '') + err(f.id, T.need);
  }
  function boxField(id, label, ph, val, extra) {
    return '<div class="field field--box"><label for="' + id + '">' + label + '</label><input type="text" id="' + id + '" placeholder="' + ph + '" value="' + esc(val) + '"' + (extra || '') + ' /></div>';
  }
  function locationField(f) {
    var h = '<div class="wiz__pc"><div class="wiz__opts wiz__pc-opts">' + optBtn('data-where="be"', T.inBe, '', st.where === 'be', true) + optBtn('data-where="x"', T.abroad, '', st.where === 'x', true) + '</div>';
    if (st.where === 'x') {
      h += '<div class="wiz__loc">' + boxField('w-intl', T.intlPh, T.intlEx, st.intl) + boxField('w-ctry', T.ctryPh, T.ctryEx, st.ctry, ' autocomplete="country-name"') + '</div>';
    } else if (st.where === 'be') {
      h += boxField('w-pc', T.pc, f.ph, st.pc, ' inputmode="numeric" maxlength="4" autocomplete="postal-code"') +
        '<p class="wiz__pc-out" id="pc-out" aria-live="polite" hidden></p><div class="wiz__opts wiz__pc-opts" id="pc-opts" hidden></div>' +
        '<div id="pc-man" hidden>' + boxField('w-gem', T.town, '', st.pcGem || '') + '</div>';
    }
    h += err('locatie', T.need);
    return h + '</div>';
  }
  function field(id, type, auto, label, ph, errTxt) {
    return '<div class="field" id="f-' + id + '"><label for="' + id + '">' + label + ' <span class="req">*</span></label>' +
      '<input type="' + type + '" id="' + id + '" name="' + id + '" autocomplete="' + auto + '" placeholder="' + ph + '" value="' + esc(st[id]) + '" required />' +
      '<span class="err">' + errTxt + '</span></div>';
  }
  function phoneField() {
    var c = cc();
    return '<div class="field" id="f-phone"><label for="phone">' + T.f.phone + ' <span class="req">*</span></label><div class="tel">' +
      '<select id="phone-cc" aria-label="' + T.cc + '">' + CC.map(function (o) { return '<option value="' + o[1] + '"' + (o[1] === c ? ' selected' : '') + '>' + o[0] + ' ' + o[1] + '</option>'; }).join('') +
      '<option value=""' + (c === '' ? ' selected' : '') + '>' + T.ccOther + '</option></select>' +
      '<input type="tel" id="phone" name="phone" autocomplete="tel-national" placeholder="' + (c ? '4 12 34 56 78' : T.ccFull) + '" value="' + esc(st.phone) + '" required /></div>' +
      '<span class="err">' + T.f.errPhone + '</span></div>';
  }
  function contactFields() {
    var b = Q.bericht, s = Q.bron;
    return '<div class="form__row">' + field('first', 'text', 'given-name', T.f.first, T.f.yourFirst, T.f.errFirst) + field('last', 'text', 'family-name', T.f.last, T.f.yourLast, T.f.errLast) + '</div>' +
      '<div class="form__row">' + field('email', 'email', 'email', T.f.email, T.f.you, T.f.errEmail) + phoneField() + '</div>' +
      '<div class="field"><label for="w-msg">' + b.q + ' (' + T.optional + ')</label><textarea id="w-msg" placeholder="' + b.ph + '">' + esc(st.bericht || '') + '</textarea></div>' +
      '<div class="field"><label for="w-bron">' + s.q + ' (' + T.optional + ')</label><select id="w-bron"><option value="">' + T.choose + '</option>' +
      s.opts.map(function (o) { return '<option' + (st.bron === o.v ? ' selected' : '') + '>' + esc(o.v) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field" id="other-bron"' + (isOther(st.bron) ? '' : ' hidden') + '><input type="text" data-other="bron" aria-label="' + T.specify + '" placeholder="' + T.specify + '" value="' + esc(st.bronX || '') + '" /></div>' +
      '<div class="consent" id="f-consent"><input type="checkbox" id="consent"' + (st.consent ? ' checked' : '') + ' /><label for="consent">' + T.f.consent + ' <span class="req">*</span></label></div>';
  }

  /* ---------- Tonen ---------- */
  function progress() {
    var p = i + 1;
    bar.style.width = (p / S.length * 100) + '%';
  }
  function render(focus) {
    var s = S[i], h;
    h = '<h2 class="wiz__q">' + s.q + '</h2>';
    if (s.contact) h += contactFields();
    else h += s.fields.map(function (id) {
      var f = Q[id];
      return group(id, f.q, f.hint, id === 'locatie' ? locationField(f) : choices(f, true));
    }).join('');
    stage.innerHTML = h;
    if (document.getElementById('pc-out')) pcShow();
    progress();
    bBack.style.visibility = i ? 'visible' : 'hidden';
    if (bSkip) bSkip.hidden = true;
    bNext.textContent = s.contact ? T.send : T.next;
    if (errEl) errEl.hidden = true;
    if (focus) {
      stage.style.animation = 'none'; void stage.offsetWidth; stage.style.animation = '';
      var r = form.getBoundingClientRect();
      if (r.top < 70) window.scrollTo({ top: window.scrollY + r.top - 110, behavior: 'smooth' });
      var el = stage.querySelector('.opt[aria-pressed="true"], .opt, input');
      if (el) el.focus({ preventScroll: true });
    }
  }
  function go(d) { i = Math.max(0, Math.min(S.length - 1, i + d)); render(true); }

  /* ---------- Controleren ---------- */
  function showErr(id, on, txt) { var e = document.getElementById('err-' + id); if (e) { if (txt) e.textContent = txt; e.hidden = !on; } }
  function check(id) {
    if (id === 'locatie') {
      var m = !st.where ? T.need : st.where === 'be' ? (st.locatie ? '' : T.pcErr) : !st.intl.trim() ? T.intlErr : !st.ctry.trim() ? T.ctryErr : '';
      showErr(id, !!m, m); return !m;
    }
    if (!(st[id] && String(st[id]).trim())) { showErr(id, true, T.need); return false; }
    if (Q[id].opts && isOther(st[id]) && !(st[id + 'X'] || '').trim()) { showErr(id, true, T.fill); return false; }
    showErr(id, false); return true;
  }
  function next() {
    var s = S[i];
    if (s.contact) return submit();
    var bad = s.fields.filter(function (id) { return !check(id); });
    if (!bad.length) return go(1);
    var e = document.getElementById('err-' + bad[0]);
    if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  /* ---------- Klikken en typen ---------- */
  stage.addEventListener('click', function (e) {
    var b = e.target.closest('.opt'); if (!b) return;
    if (b.dataset.where) {
      if (b.dataset.where === st.where) return;
      st.where = b.dataset.where; st.locatie = '';
      if (st.where === 'x') intlSet(); else if (st.pc.length === 4) lookup(st.pc);
      render(false);
      stage.querySelector(st.where === 'x' ? '#w-intl' : '#w-pc').focus({ preventScroll: true });
      return;
    }
    if (b.dataset.pc != null) { st.pcGem = st.pcNames[+b.dataset.pc]; pcSet(); pcShow(); return; }
    var id = b.dataset.f, v = Q[id].opts[+b.dataset.n].v;
    st[id] = v;
    stage.querySelectorAll('.opt[data-f="' + id + '"]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
    showErr(id, false);
    var of = document.getElementById('other-' + id);
    if (of) { of.hidden = !isOther(v); if (isOther(v)) of.querySelector('input').focus({ preventScroll: true }); }
  });
  stage.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'w-pc') {
      t.value = t.value.replace(/\D/g, '').slice(0, 4); st.pc = t.value; showErr('locatie', false);
      if (st.pc.length === 4) lookup(st.pc);
      else { st.locatie = ''; st.pcOut = ''; st.pcManual = false; st.pcNames = []; st.pcGem = ''; pcShow(); }
    } else if (t.id === 'w-intl' || t.id === 'w-ctry') {
      st[t.id === 'w-intl' ? 'intl' : 'ctry'] = t.value; intlSet(); showErr('locatie', false);
    } else if (t.id === 'w-gem') {
      st.pcGem = t.value.trim(); pcSet(); document.getElementById('pc-out').textContent = st.pcOut;
    } else if (t.dataset.other) { st[t.dataset.other + 'X'] = t.value; showErr(t.dataset.other, false);
    } else if (t.id === 'w-msg') { st.bericht = t.value;
    } else if (t.id === 'first' || t.id === 'last' || t.id === 'email' || t.id === 'phone') { st[t.id] = t.value; }
    var f = t.closest('.field'); if (f) f.classList.remove('invalid');
  });
  stage.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'phone-cc') { st.cc = t.value; var ph = document.getElementById('phone'); ph.placeholder = st.cc ? '4 12 34 56 78' : T.ccFull; ph.focus(); }
    else if (t.id === 'consent') { st.consent = t.checked; document.getElementById('f-consent').classList.remove('invalid'); }
    else if (t.id === 'w-bron') { st.bron = t.value; document.getElementById('other-bron').hidden = !isOther(st.bron); }
  });
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); next(); }
  });
  bBack.addEventListener('click', function () { go(-1); });
  bNext.addEventListener('click', next);
  form.addEventListener('submit', function (e) { e.preventDefault(); next(); });

  /* ---------- Verzenden ---------- */
  function submit() {
    if (bNext.disabled) return;
    function bad(id, b) { document.getElementById(id).classList.toggle('invalid', b); return b; }
    var fout = [['f-first', !st.first.trim()], ['f-last', !st.last.trim()], ['f-email', !emailRe.test(st.email.trim())], ['f-phone', !/\d/.test(st.phone)], ['f-consent', !st.consent]].filter(function (x) { return bad(x[0], x[1]); });
    if (fout.length) { document.getElementById(fout[0][0]).scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    var fd = new FormData(form);
    var fullName = st.first.trim() + ' ' + st.last.trim();
    fd.delete('first'); fd.delete('last'); fd.set('name', fullName); fd.set('email', st.email.trim()); fd.set('phone', fullPhone());
    fd.set('subject', T.subject + (interest ? ' · ' + interest : ''));
    var rows = [];
    if (interest) { fd.append(T.interest, interest); rows.push([T.interest, interest]); }
    S.forEach(function (s) {
      s.fields.forEach(function (id) {
        var v = String(st[id] || '').trim(); if (!v) return;
        if (Q[id].opts && isOther(v) && (st[id + 'X'] || '').trim()) v += ': ' + st[id + 'X'].trim();
        fd.append(Q[id].label, v); rows.push([Q[id].label, v]);
      });
    });
    bNext.disabled = true; bNext.textContent = T.sending;
    if (errEl) errEl.hidden = true;
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Accept': 'application/json' }, body: fd })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.success) throw new Error('submit failed');
        rows.push([T.f.name, fullName], [T.f.email, st.email.trim()], [T.f.phone, fullPhone()]);
        document.getElementById('sum').innerHTML = rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
        form.style.display = 'none';
        sent.classList.add('show');
        var r = sent.getBoundingClientRect();
        if (r.top < 70) window.scrollTo({ top: window.scrollY + r.top - 110, behavior: 'smooth' });
        if (window.doiaTrackLead) window.doiaTrackLead(); /* leadmeting Google: laten staan */
      })
      .catch(function () { bNext.disabled = false; bNext.textContent = T.send; if (errEl) errEl.hidden = false; });
  }

  render(false);
})();
