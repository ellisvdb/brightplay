// BrightPlay — small, progressive JS. No framework, no build step.
// Currently: mobile nav open/close + Escape to dismiss.

(function () {
  const toggle = document.querySelector('[data-nav-toggle]');
  const closeBtn = document.querySelector('[data-nav-close]');
  const nav = document.querySelector('[data-nav]');
  if (!toggle || !nav) return;

  const open = () => {
    nav.dataset.open = 'true';
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-open');
    // Focus the first link for keyboard users
    const firstLink = nav.querySelector('a');
    if (firstLink) firstLink.focus({ preventScroll: true });
  };

  const close = () => {
    nav.dataset.open = 'false';
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
    toggle.focus({ preventScroll: true });
  };

  toggle.addEventListener('click', () => {
    nav.dataset.open === 'true' ? close() : open();
  });
  if (closeBtn) closeBtn.addEventListener('click', close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.dataset.open === 'true') close();
  });

  // Close when a nav link is activated (single-page feel on mobile)
  nav.addEventListener('click', (e) => {
    if (e.target.matches('a')) close();
  });
})();

/* Header height as a CSS variable, so the fixed hero photo can start
   right below the header. */
(function () {
  var h = document.querySelector('.site-header');
  if (!h) return;
  function setHdr() { document.documentElement.style.setProperty('--hdr', h.offsetHeight + 'px'); }
  setHdr();
  window.addEventListener('resize', setHdr);
  window.addEventListener('load', setHdr);
})();

/* Family quotes: one at a time, moved only by the visitor (no autoplay). */
(function () {
  var root = document.querySelector('.bp-voices');
  if (!root) return;
  var slides = root.querySelectorAll('.bp-voices__slide');
  var dots = root.querySelectorAll('.bp-voices__dot');
  var i = 0;
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.hidden = k !== i; });
    dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
  }
  root.querySelectorAll('.bp-voices__arrow').forEach(function (b) {
    b.addEventListener('click', function () { show(i + Number(b.getAttribute('data-dir'))); });
  });
  dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
})();

/* Light the spark each time the quotes scroll into view (resets once fully out of view). */
(function () {
  var spark = document.querySelector('.bp-voices__spark');
  if (!spark || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.intersectionRatio >= 0.59) { spark.classList.add('is-lit'); }
      else if (e.intersectionRatio === 0) { spark.classList.remove('is-lit'); }
    });
  }, { threshold: [0, 0.6] });
  io.observe(spark);
})();

/* Footer signature sparks: pop in each time the footer scrolls into view (reset once fully out of view). */
(function () {
  var sig = document.querySelector('.bp-sig');
  if (!sig) return;
  if (!('IntersectionObserver' in window)) { sig.classList.add('is-lit'); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.intersectionRatio >= 0.79) { sig.classList.add('is-lit'); }
      else if (e.intersectionRatio === 0) { sig.classList.remove('is-lit'); }
    });
  }, { threshold: [0, 0.8] });
  io.observe(sig);
})();

/* External links (Dec 7): every link to another website opens in a new tab,
   with a hidden note for screen readers. Same-site, email, and phone links stay as they are. */
(function () {
  var links = document.querySelectorAll('a[href^="http"]');
  for (var i = 0; i < links.length; i++) {
    var a = links[i];
    if (a.hostname === window.location.hostname) continue;
    a.target = '_blank';
    var rel = (a.getAttribute('rel') || '').split(/\s+/);
    if (rel.indexOf('noopener') < 0) rel.push('noopener');
    a.setAttribute('rel', rel.join(' ').trim());
    if (!a.querySelector('.visually-hidden')) {
      var s = document.createElement('span');
      s.className = 'visually-hidden';
      s.textContent = ' (opens in a new tab)';
      a.appendChild(s);
    }
  }
})();

/* Underdrawing reveal (Dec 8): as a [data-uq] quote rises up the screen, an "infrared scan"
   pans left to right and clears the painted surface; scrolling back restores the paint. */
(function () {
  var els = [].slice.call(document.querySelectorAll('[data-uq]'));
  if (!els.length) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ticking = false;
  function upd() {
    ticking = false;
    var vh = window.innerHeight;
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = (vh * 0.85 - (r.top + r.height / 2)) / (vh * 0.45);
      p = Math.max(0, Math.min(1, p));
      el.style.setProperty('--scan', (p * 112 - 12).toFixed(1) + '%');
      el.style.setProperty('--beam', (p > 0 && p < 1) ? 1 : 0);
      el.style.setProperty('--lbl', (1 - p).toFixed(2));
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  upd();
})();
