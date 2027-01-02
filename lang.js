// DOIA — korte merkintro bij eerste bezoek + discrete taalmelding (NL / EN).
// Nooit automatisch doorsturen. Geen keuze nodig om de site te zien.
(function () {
  'use strict';
  var KEY = 'doia-lang', INTRO = 'doia-intro';
  var html = document.documentElement;
  var pageLang = (html.getAttribute('lang') || 'nl').slice(0, 2).toLowerCase() === 'en' ? 'en' : 'nl';
  var other = pageLang === 'nl' ? 'en' : 'nl';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // nav-toggle onthoudt de taalkeuze
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.nav__lang a');
    if (a) set(KEY, other);
  });

  if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|preview|facebookexternalhit|pinterest/i.test(navigator.userAgent)) return;

  var qs = location.search;
  var force = /[?&](intro|taalkeuze)\b/.test(qs);
  // bezoekers via advertenties of campagnelinks zien geen intro
  var fromAd = /[?&](gclid|gbraid|wbraid|utm_source|utm_medium|utm_campaign|fbclid|msclkid)=/.test(qs);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function altUrl(l) {
    var el = document.querySelector('link[rel="alternate"][hreflang="' + l + '"]');
    if (!el) return null;
    try { var u = new URL(el.getAttribute('href'), location.href); return u.pathname + location.hash; } catch (e) { return null; }
  }

  /* ---- 1. Korte merkintro (eenmalig, ±3 s, klik of scroll slaat over) ---- */
  function intro(done) {
    if (!force && (get(INTRO) || fromAd || reduce)) return done();
    set(INTRO, '1');
    var name = 'Studio DOIA';
    var g = document.createElement('div');
    g.className = 'lintro';
    g.setAttribute('aria-hidden', 'true');
    g.innerHTML = '<div class="lintro__mark">' + name.split('').map(function (c, i) {
      return '<span style="--i:' + i + '">' + (c === ' ' ? '&nbsp;' : c) + '</span>';
    }).join('') + '</div><div class="lintro__line"></div>';
    document.body.appendChild(g);
    requestAnimationFrame(function () { requestAnimationFrame(function () { g.classList.add('is-in'); }); });
    var closed = false;
    function close() {
      if (closed) return; closed = true;
      g.classList.add('is-out');
      setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); done(); }, 1400);
    }
    // pas openen als het eerste grote beeld er is, met hoogstens 1,2 s extra geduld
    var t = setTimeout(function () {
      var img = document.querySelector('.hero__slide.is-active img');
      if (!img || img.complete) return close();
      img.addEventListener('load', close);
      img.addEventListener('error', close);
      t = setTimeout(close, 1200);
    }, 1750);
    g.addEventListener('click', function () { clearTimeout(t); close(); });
    window.addEventListener('keydown', function k() { window.removeEventListener('keydown', k); clearTimeout(t); close(); });
    window.addEventListener('wheel', function w() { window.removeEventListener('wheel', w); clearTimeout(t); close(); }, { passive: true });
    window.addEventListener('touchmove', function m() { window.removeEventListener('touchmove', m); clearTimeout(t); close(); }, { passive: true });
  }

  /* ---- 2. Smalle taalmelding, alleen als de browser de andere taal spreekt ---- */
  function hint() {
    if (get(KEY) && !force) return;
    var navLang = ((navigator.languages && navigator.languages[0]) || navigator.language || '').slice(0, 2).toLowerCase();
    if (navLang !== other && !force) return;
    var url = altUrl(other);
    if (!url) return;
    var txt = other === 'en'
      ? { msg: 'This page is also available in English.', go: 'English →', close: 'Close' }
      : { msg: 'Deze pagina bestaat ook in het Nederlands.', go: 'Nederlands →', close: 'Sluiten' };
    var b = document.createElement('div');
    b.className = 'lhint';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', other === 'en' ? 'Language' : 'Taal');
    b.innerHTML =
      '<p class="lhint__msg" lang="' + other + '">' + txt.msg + '</p>' +
      '<a class="lhint__go" href="' + url + '" lang="' + other + '" hreflang="' + other + '">' + txt.go + '</a>' +
      '<button type="button" class="lhint__x" aria-label="' + txt.close + '"><span aria-hidden="true">×</span></button>';
    document.body.insertBefore(b, document.body.firstChild);
    function fit() { html.style.setProperty('--lhint-h', b.offsetHeight + 'px'); }
    fit(); window.addEventListener('resize', fit);
    html.classList.add('has-lhint');
    requestAnimationFrame(function () { b.classList.add('is-in'); });
    b.querySelector('.lhint__go').addEventListener('click', function () { set(KEY, other); });
    b.querySelector('.lhint__x').addEventListener('click', function () {
      set(KEY, pageLang);
      b.classList.remove('is-in');
      html.classList.remove('has-lhint');
      setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 400);
    });
  }

  function start() { intro(hint); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
