/*
 * Contactformulier doia.be, ingekorte versie (december 2026)
 * Ruimtelijk advies: 3 stappen. Alle andere diensten: 4 stappen.
 * Vervangt het vorige contact-wizard.js. Werkt met dezelfde HTML, styles.css en postcodes-be.js.
 * Let op: window.doiaTrackLead() onderaan meet de leads in Google. Niet verwijderen.
 */
(function () {
  var form = document.getElementById('wiz');
  if (!form) return;
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';

  /* ---------- Teksten ---------- */
  var T = EN ? {
    back: '← Previous', next: 'Next →', send: 'Send enquiry →', sendAdv: 'Book free visit →', sending: 'Sending…',
    need: 'Choose an option to continue', fill: 'Please fill this in to continue', specify: 'Please specify',
    pcErr: 'Please enter a valid Belgian postcode', intlErr: 'Please enter postcode and town',
    cc: 'Country code', ccOther: 'Other', ccFull: '+… full number', intlPh: 'Postcode and town', ctryPh: 'Country',
    lands: ['Belgium', 'Netherlands', 'Luxembourg', 'France', 'Germany', 'Other country'],
    abroad: 'Project outside Belgium?', town: 'Municipality', optional: 'Optional', choose: 'Choose',
    subject: 'New enquiry doia.be',
    reassure: 'No obligation', reassureAdv: 'Free and without obligation',
    f: {
      name: 'Name', email: 'Email', phone: 'Phone', yourName: 'Your name', you: 'you@email.com',
      phoneHint: 'I always email you first',
      errName: 'Please enter your name', errEmail: 'Please enter a valid email address', errPhone: 'Please enter your phone number',
      consent: 'I agree to the <a href="/en/privacy">privacy policy</a> and consent to the processing and storage of my personal data by Studio DOIA, for administrative and communication purposes.'
    }
  } : {
    back: '← Vorige', next: 'Volgende →', send: 'Verstuur aanvraag →', sendAdv: 'Plan gratis bezoek →', sending: 'Verzenden…',
    need: 'Kies een optie om verder te gaan', fill: 'Vul dit in om verder te gaan', specify: 'Vul zelf in',
    pcErr: 'Vul een geldige Belgische postcode in', intlErr: 'Vul postcode en plaats in',
    cc: 'Landcode', ccOther: 'Ander', ccFull: '+… volledig nummer', intlPh: 'Postcode en plaats', ctryPh: 'Land',
    lands: ['België', 'Nederland', 'Luxemburg', 'Frankrijk', 'Duitsland', 'Ander land'],
    abroad: 'Project buiten België?', town: 'Gemeente', optional: 'Optioneel', choose: 'Kies',
    subject: 'Nieuwe projectaanvraag doia.be',
    reassure: 'Vrijblijvend', reassureAdv: 'Gratis en vrijblijvend',
    f: {
      name: 'Naam', email: 'E-mail', phone: 'Telefoon', yourName: 'Uw naam', you: 'u@email.com',
      phoneHint: 'Ik mail u altijd eerst',
      errName: 'Vul uw naam in', errEmail: 'Voer een geldig e-mailadres in', errPhone: 'Vul uw telefoonnummer in',
      consent: 'Ik ga akkoord met het <a href="/privacy">privacybeleid</a> en geef toestemming voor de verwerking en opslag van mijn persoonsgegevens door Studio DOIA, voor administratieve en communicatiedoeleinden.'
    }
  };

  /* ---------- Vragen ----------
   * label = naam van het veld in de mail die je ontvangt */
  var Q = EN ? {
    dienst: { label: 'Service', q: 'How can I help you?', opts: [
      { v: 'Spatial advice', s: 'Free site visit with advice on site', k: 'advies' },
      { v: 'Design', s: 'Complete concept, plans and 3D', k: 'ontwerp' },
      { v: 'Design with guidance', s: 'Design, bill of quantities, tender and site', k: 'begeleiding' },
      { v: 'Not sure yet', s: 'To be explored together' }] },
    type: { label: 'Type of property', q: 'What type of property is it?', opts: ['House', 'Apartment', 'Shop', 'Office', 'Hospitality', 'Other'] },
    locatie: { label: 'Location', q: 'Postcode of the project', ph: 'Postcode' },
    timing: { label: 'Timing', q: 'When would you like to start?', opts: ['As soon as possible', 'Within 3 months', 'In 3 to 6 months', 'Later than 6 months', 'Not sure yet'] },
    budget: { label: 'Budget', q: 'What budget do you roughly have in mind?', hint: 'Indicative building cost, excluding fees', opts: ['Under € 25,000', '€ 25,000 – 75,000', '€ 75,000 – 150,000', '€ 150,000 – 300,000', 'Over € 300,000', 'Not sure yet'] },
    bericht: { label: 'Message', q: 'Anything else you would like to share?', ph: 'E.g. which rooms, floor area, new build or renovation', qAdv: 'What would you like advice on?', phAdv: 'E.g. living room layout, colours, materials' },
    bron: { label: 'Source', q: 'How did you hear about Studio DOIA?', opts: ['Google', 'Google Maps', 'Instagram', 'LinkedIn', 'Word of mouth', 'Other'] }
  } : {
    dienst: { label: 'Dienst', q: 'Waarmee kan ik u helpen?', opts: [
      { v: 'Ruimtelijk advies', s: 'Gratis plaatsbezoek met advies ter plaatse', k: 'advies' },
      { v: 'Ontwerp', s: 'Volledig concept, plannen en 3D', k: 'ontwerp' },
      { v: 'Ontwerp met begeleiding', s: 'Ontwerp, meetstaat, aanbesteding en werf', k: 'begeleiding' },
      { v: 'Weet ik nog niet', s: 'Samen bekijken wat past' }] },
    type: { label: 'Type pand', q: 'Om wat voor pand gaat het?', opts: ['Huis', 'Appartement', 'Handelszaak', 'Kantoor', 'Horeca', 'Ander'] },
    locatie: { label: 'Locatie', q: 'Postcode van het project', ph: 'Postcode' },
    timing: { label: 'Timing', q: 'Wanneer wilt u starten?', opts: ['Zo snel mogelijk', 'Binnen 3 maanden', 'Over 3 tot 6 maanden', 'Later dan 6 maanden', 'Weet ik nog niet'] },
    budget: { label: 'Budget', q: 'Welk budget heeft u ongeveer voor ogen?', hint: 'Indicatieve bouwkost, exclusief erelonen', opts: ['Minder dan 25.000 €', '25.000 – 75.000 €', '75.000 – 150.000 €', '150.000 – 300.000 €', 'Meer dan 300.000 €', 'Weet ik nog niet'] },
    bericht: { label: 'Bericht', q: 'Wilt u nog iets vertellen?', ph: 'Bv. welke ruimtes, oppervlakte, nieuwbouw of renovatie', qAdv: 'Waarover wilt u advies?', phAdv: 'Bv. indeling van de living, kleuren, materialen' },
    bron: { label: 'Bron', q: 'Hoe heeft u Studio DOIA leren kennen?', opts: ['Google', 'Google Maps', 'Instagram', 'LinkedIn', 'Via via', 'Ander'] }
  };
  Object.keys(Q).forEach(function (id) {
    Q[id].id = id;
    if (Q[id].opts) Q[id].opts = Q[id].opts.map(function (o) { return typeof o === 'string' ? { v: o } : o; });
  });

  /* ---------- Stappen ---------- */
  var S = [
    { id: 'dienst', fields: ['dienst'] },
    { id: 'project', fields: ['type', 'locatie'], q: EN ? 'Tell me briefly about your project' : 'Vertel kort over uw project', qAdv: EN ? 'Where can I visit you?' : 'Waar mag ik langskomen?' },
    { id: 'plan', fields: ['timing', 'budget'], noAdv: true, q: EN ? 'Timing and budget' : 'Timing en budget' },
    { id: 'contact', fields: ['bericht', 'bron'], contact: true, q: EN ? 'How can I reach you?' : 'Hoe kan ik u bereiken?' }
  ];

  var stage = document.getElementById('wiz-stage'), bar = document.getElementById('wiz-bar'), count = document.getElementById('wiz-count');
  var bBack = document.getElementById('wiz-back'), bSkip = document.getElementById('wiz-skip'), bNext = document.getElementById('wiz-next');
  var errEl = document.getElementById('form-error'), sent = document.getElementById('sent');
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var st = { name: '', email: '', phone: '', cc: null, consent: false, land: 0, landOpen: false, pc: '', intl: '', ctry: '' };
  var i = 0, timer;

  /* ?dienst=advies|ontwerp|begeleiding in de link kiest de dienst vooraf */
  var pre = new URLSearchParams(location.search).get('dienst');
  Q.dienst.opts.forEach(function (o) { if (o.k && o.k === pre) st.dienst = o.v; });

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
    var c = st.land === 5 ? st.ctry.trim() : T.lands[st.land];
    st.locatie = st.intl.trim() ? st.intl.trim() + (c ? ', ' + c : '') : '';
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
      if (st.pc !== pc || st.land) return;
      var n = m[pc] || [];
      st.pcNames = n; st.pcManual = !n.length;
      if (n.length === 1) st.pcGem = n[0];
      pcSet(); pcShow();
    });
  }

  /* ---------- Telefoon ---------- */
  var CC = [['BE', '+32'], ['NL', '+31'], ['LU', '+352'], ['FR', '+33'], ['DE', '+49'], ['GB', '+44'], ['CH', '+41'], ['ES', '+34'], ['IT', '+39'], ['US', '+1']];
  var LAND_CC = ['+32', '+31', '+352', '+33', '+49', null];
  function cc() { return st.cc != null ? st.cc : (LAND_CC[st.land] || '+32'); }
  function fullPhone() {
    var p = st.phone.trim().replace(/[\s.\/()-]/g, '');
    if (/^\+/.test(p)) return p;
    if (/^00/.test(p)) return '+' + p.slice(2);
    return cc() ? cc() + ' ' + p.replace(/^0/, '') : p;
  }

  /* ---------- Bouwstenen ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function isOther(v) { return v === 'Ander' || v === 'Other'; }
  function isAdv() { return st.dienst === Q.dienst.opts[0].v; }
  function steps() { return S.filter(function (s) { return !(s.noAdv && isAdv()); }); }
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
    }).join('') + '</div>' + (other ? '<div class="field" id="other-' + f.id + '"' + (isOther(st[f.id]) ? '' : ' hidden') + '><input type="text" data-other="' + f.id + '" aria-label="' + T.specify + '" placeholder="' + T.specify + '" value="' + esc(st[f.id + 'X'] || '') + '" /></div>' : '') + err(f.id, T.need);
  }
  function locationField(f) {
    var h = '<div class="wiz__pc" style="display:grid;gap:12px">';
    if (st.landOpen) h += '<div class="wiz__opts wiz__pc-opts">' + T.lands.map(function (l, k) { return optBtn('data-land="' + k + '"', l, '', st.land === k, true); }).join('') + '</div>';
    if (st.land) {
      h += (st.land === 5 ? '<div class="field"><input type="text" id="w-ctry" aria-label="' + T.ctryPh + '" placeholder="' + T.ctryPh + '" value="' + esc(st.ctry) + '" /></div>' : '') +
        '<div class="field"><input type="text" id="w-intl" aria-label="' + T.intlPh + '" placeholder="' + T.intlPh + '" value="' + esc(st.intl) + '" /></div>' + err('locatie', T.intlErr);
    } else {
      h += '<div class="field"><input type="text" id="w-pc" inputmode="numeric" maxlength="4" autocomplete="postal-code" aria-label="' + esc(f.q) + '" placeholder="' + f.ph + '" value="' + esc(st.pc) + '" /></div>' +
        '<p class="wiz__pc-out" id="pc-out" aria-live="polite" hidden></p><div class="wiz__opts wiz__pc-opts" id="pc-opts" hidden></div>' +
        '<div class="field" id="pc-man" hidden><input type="text" id="w-gem" aria-label="' + T.town + '" placeholder="' + T.town + '" value="' + esc(st.pcGem || '') + '" /></div>' + err('locatie', T.pcErr);
    }
    if (!st.landOpen) h += '<button type="button" class="wiz__skip" data-abroad style="justify-self:start">' + T.abroad + '</button>';
    return h + '</div>';
  }
  function field(id, type, auto, label, ph, errTxt) {
    return '<div class="field" id="f-' + id + '"><label for="' + id + '">' + label + ' <span class="req">*</span></label>' +
      '<input type="' + type + '" id="' + id + '" name="' + id + '" autocomplete="' + auto + '" placeholder="' + ph + '" value="' + esc(st[id]) + '" required />' +
      '<span class="err">' + errTxt + '</span></div>';
  }
  function phoneField() {
    var c = cc();
    return '<div class="field" id="f-phone"><label for="phone">' + T.f.phone + ' <span class="req">*</span> · ' + T.f.phoneHint + '</label><div class="tel">' +
      '<select id="phone-cc" aria-label="' + T.cc + '">' + CC.map(function (o) { return '<option value="' + o[1] + '"' + (o[1] === c ? ' selected' : '') + '>' + o[0] + ' ' + o[1] + '</option>'; }).join('') +
      '<option value=""' + (c === '' ? ' selected' : '') + '>' + T.ccOther + '</option></select>' +
      '<input type="tel" id="phone" name="phone" autocomplete="tel-national" placeholder="' + (c ? '4 12 34 56 78' : T.ccFull) + '" value="' + esc(st.phone) + '" required /></div>' +
      '<span class="err">' + T.f.errPhone + '</span></div>';
  }
  function contactFields() {
    var adv = isAdv(), b = Q.bericht, s = Q.bron;
    return field('name', 'text', 'name', T.f.name, T.f.yourName, T.f.errName) +
      '<div class="form__row">' + field('email', 'email', 'email', T.f.email, T.f.you, T.f.errEmail) + phoneField() + '</div>' +
      '<div class="field"><label for="w-msg">' + (adv ? b.qAdv : b.q) + ' · ' + T.optional + '</label><textarea id="w-msg" placeholder="' + (adv ? b.phAdv : b.ph) + '">' + esc(st.bericht || '') + '</textarea></div>' +
      '<div class="field"><label for="w-bron">' + s.q + ' · ' + T.optional + '</label><select id="w-bron"><option value="">' + T.choose + '</option>' +
      s.opts.map(function (o) { return '<option' + (st.bron === o.v ? ' selected' : '') + '>' + esc(o.v) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field" id="other-bron"' + (isOther(st.bron) ? '' : ' hidden') + '><input type="text" data-other="bron" aria-label="' + T.specify + '" placeholder="' + T.specify + '" value="' + esc(st.bronX || '') + '" /></div>' +
      '<div class="consent" id="f-consent"><input type="checkbox" id="consent"' + (st.consent ? ' checked' : '') + ' /><label for="consent">' + T.f.consent + ' <span class="req">*</span></label></div>' +
      '<p class="wiz__hint">' + (adv ? T.reassureAdv : T.reassure) + '</p>';
  }
  function sendLabel() { return isAdv() ? T.sendAdv : T.send; }

  /* ---------- Tonen ---------- */
  function progress() {
    var V = steps(), p = i + 1;
    count.textContent = String(p).padStart(2, '0') + (st.dienst ? ' / ' + String(V.length).padStart(2, '0') : '');
    bar.style.width = (p / V.length * 100) + '%';
  }
  function render(focus) {
    var s = steps()[i], h;
    if (s.id === 'dienst') {
      h = '<h2 class="wiz__q">' + Q.dienst.q + '</h2>' + choices(Q.dienst, false);
    } else {
      h = '<h2 class="wiz__q">' + (isAdv() && s.qAdv ? s.qAdv : s.q) + '</h2>';
      if (s.contact) h += contactFields();
      else h += s.fields.map(function (id) {
        var f = Q[id];
        return group(id, f.q, f.hint, id === 'locatie' ? locationField(f) : choices(f, true));
      }).join('');
    }
    stage.innerHTML = h;
    if (document.getElementById('pc-out')) pcShow();
    progress();
    bBack.style.visibility = i ? 'visible' : 'hidden';
    if (bSkip) bSkip.hidden = true;
    bNext.textContent = s.contact ? sendLabel() : T.next;
    if (errEl) errEl.hidden = true;
    if (focus) {
      stage.style.animation = 'none'; void stage.offsetWidth; stage.style.animation = '';
      var r = form.getBoundingClientRect();
      if (r.top < 70) window.scrollTo({ top: window.scrollY + r.top - 110, behavior: 'smooth' });
      var el = stage.querySelector('.opt[aria-pressed="true"], .opt, input');
      if (el) el.focus({ preventScroll: true });
    }
  }
  function go(d) { clearTimeout(timer); i = Math.max(0, Math.min(steps().length - 1, i + d)); render(true); }

  /* ---------- Controleren ---------- */
  function showErr(id, on, txt) { var e = document.getElementById('err-' + id); if (e) { if (txt) e.textContent = txt; e.hidden = !on; } }
  function check(id) {
    if (!(st[id] && String(st[id]).trim())) { showErr(id, true, id === 'locatie' ? (st.land ? T.intlErr : T.pcErr) : T.need); return false; }
    if (Q[id].opts && isOther(st[id]) && !(st[id + 'X'] || '').trim()) { showErr(id, true, T.fill); return false; }
    showErr(id, false); return true;
  }
  function next() {
    clearTimeout(timer);
    var s = steps()[i];
    if (s.contact) return submit();
    var bad = s.fields.filter(function (id) { return !check(id); });
    if (!bad.length) return go(1);
    var e = document.getElementById('err-' + bad[0]);
    if (e) e.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  /* ---------- Klikken en typen ---------- */
  stage.addEventListener('click', function (e) {
    if (e.target.closest('[data-abroad]')) {
      st.landOpen = true; render(false);
      var l0 = stage.querySelector('[data-land]'); if (l0) l0.focus({ preventScroll: true });
      return;
    }
    var b = e.target.closest('.opt'); if (!b) return;
    if (b.dataset.land != null) {
      var L = +b.dataset.land; if (L === st.land) return;
      st.land = L; st.locatie = '';
      if (L) intlSet(); else if (st.pc.length === 4) lookup(st.pc);
      render(false);
      var f0 = stage.querySelector(L === 5 ? '#w-ctry' : (L ? '#w-intl' : '#w-pc')); if (f0) f0.focus({ preventScroll: true });
      return;
    }
    if (b.dataset.pc != null) { st.pcGem = st.pcNames[+b.dataset.pc]; pcSet(); pcShow(); return; }
    var id = b.dataset.f, v = Q[id].opts[+b.dataset.n].v;
    st[id] = v;
    stage.querySelectorAll('.opt[data-f="' + id + '"]').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
    showErr(id, false);
    var of = document.getElementById('other-' + id);
    if (of) { of.hidden = !isOther(v); if (isOther(v)) of.querySelector('input').focus({ preventScroll: true }); }
    if (id === 'dienst') { progress(); clearTimeout(timer); timer = setTimeout(function () { go(1); }, 320); }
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
    } else if (t.id === 'name' || t.id === 'email' || t.id === 'phone') { st[t.id] = t.value; }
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
    var fout = [['f-name', !st.name.trim()], ['f-email', !emailRe.test(st.email.trim())], ['f-phone', !/\d/.test(st.phone)], ['f-consent', !st.consent]].filter(function (x) { return bad(x[0], x[1]); });
    if (fout.length) { document.getElementById(fout[0][0]).scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    var fd = new FormData(form);
    fd.set('name', st.name.trim()); fd.set('email', st.email.trim()); fd.set('phone', fullPhone());
    fd.set('subject', T.subject + ' · ' + (st.dienst || '—'));
    var rows = [];
    steps().forEach(function (s) {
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
        rows.push([T.f.name, st.name.trim()], [T.f.email, st.email.trim()], [T.f.phone, fullPhone()]);
        document.getElementById('sum').innerHTML = rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
        form.style.display = 'none';
        sent.classList.add('show');
        var r = sent.getBoundingClientRect();
        if (r.top < 70) window.scrollTo({ top: window.scrollY + r.top - 110, behavior: 'smooth' });
        if (window.doiaTrackLead) window.doiaTrackLead(); /* leadmeting Google: laten staan */
      })
      .catch(function () { bNext.disabled = false; bNext.textContent = sendLabel(); if (errEl) errEl.hidden = false; });
  }

  render(false);
})();
