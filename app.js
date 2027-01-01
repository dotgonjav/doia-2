// DOIA — shared behavior: scroll reveal + active nav + subtle nav state
(function () {
  'use strict';

  // ---- reveal on scroll ----
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        // blok hoger dan het scherm: 12% wordt nooit gehaald, dus meteen tonen
        var hoog = e.boundingClientRect.height > window.innerHeight;
        if (e.isIntersecting && (hoog || e.intersectionRatio >= 0.12)) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: [0, 0.12], rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  // ---- mark current nav item ----
  function initNav() {
    function key(s) {
      if (!s) return 'index';
      s = s.split('#')[0].split('?')[0];     // strip hash/query
      s = s.replace(/\/+$/, '');             // strip trailing slash
      s = s.substring(s.lastIndexOf('/') + 1); // last path segment
      s = s.replace(/\.html$/, '');          // drop .html extension
      return s || 'index';
    }
    var current = key(location.pathname);
    document.querySelectorAll('.nav__menu > a').forEach(function (a) {
      if (key(a.getAttribute('href')) === current) a.setAttribute('aria-current', 'page');
    });
  }

  // ---- hero slideshow (crossfade) ----
  function initHero() {
    var slides = document.querySelectorAll('.hero__slide');
    if (slides.length < 2) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var i = 0;
    setInterval(function () {
      slides[i].classList.remove('is-active');
      i = (i + 1) % slides.length;
      slides[i].classList.add('is-active');
    }, 5000);
  }

  // ---- nav: verborgen bij laden, verschijnt bij scroll / aanraking / muisbeweging ----
  function initNavReveal() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    var t = null, IDLE = 2600;
    function hideIfIdle() {
      if (nav.classList.contains('is-open') || nav.classList.contains('is-over') || window.scrollY > 8 || nav.matches(':hover') || nav.contains(document.activeElement)) return;
      nav.classList.remove('is-shown');
    }
    function show() {
      nav.classList.add('is-shown');
      clearTimeout(t); t = setTimeout(hideIfIdle, IDLE);
    }
    window.addEventListener('scroll', function () { if (window.scrollY > 8) { nav.classList.add('is-shown'); clearTimeout(t); } else show(); }, { passive: true });
    window.addEventListener('mousemove', show, { passive: true });
    window.addEventListener('touchstart', show, { passive: true });
    window.addEventListener('keydown', function (e) { if (e.key === 'Tab') show(); });
    nav.addEventListener('mouseleave', function () { clearTimeout(t); t = setTimeout(hideIfIdle, IDLE); });
    if (window.scrollY > 8) nav.classList.add('is-shown');
  }

  // ---- nav op een schermvullend beeld (homepage, projecten): bovenaan doorzichtig en wit,
  //      na een klein stukje scrollen een effen vlak, zodat het menu altijd leesbaar blijft ----
  function initNavOver() {
    var nav = document.querySelector('.nav');
    if (!nav || !document.querySelector('.hero, .proj-hero')) return;
    function check() { nav.classList.toggle('is-over', window.scrollY < 60); }
    nav.classList.add('is-shown');   // op het beeld meteen zichtbaar: de naam staat enkel in het logo
    window.addEventListener('scroll', check, { passive: true });
    check();
  }

  // ---- menuknop op gsm: drie strepen, opent een schermvullend menu ----
  function initMenu() {
    var nav = document.querySelector('.nav'), menu = nav && nav.querySelector('.nav__menu');
    if (!menu) return;
    var en = (document.documentElement.lang || 'nl').slice(0, 2) === 'en';
    var small = matchMedia('(max-width: 720px)');
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'nav__menu-toggle';
    b.innerHTML = '<span></span><span></span><span></span>';
    menu.id = menu.id || 'nav-menu';
    b.setAttribute('aria-controls', menu.id);
    nav.insertBefore(b, menu);
    nav.classList.add('has-toggle');
    function set(open) {
      nav.classList.toggle('is-open', open);
      document.documentElement.classList.toggle('menu-open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.setAttribute('aria-label', open ? (en ? 'Close menu' : 'Menu sluiten') : (en ? 'Open menu' : 'Menu openen'));
      document.querySelectorAll('main, footer, header').forEach(function (el) { el.inert = open; });
      if (open) nav.classList.add('is-shown');
    }
    set(false);
    b.addEventListener('click', function () { set(!nav.classList.contains('is-open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { set(false); b.focus(); } });
    function onChange() { if (!small.matches) set(false); }
    if (small.addEventListener) small.addEventListener('change', onChange); else small.addListener(onChange);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initReveal(); initNav(); initNavReveal(); initNavOver(); initMenu(); initHero(); });
  } else { initReveal(); initNav(); initNavReveal(); initNavOver(); initMenu(); initHero(); }
})();
