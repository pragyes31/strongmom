/* Fytwiz Landers — "Strong Mom Method" (Sarah Mitchell) */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- Header scrolled state + scroll progress ---------- */
  var site = document.getElementById('site');
  var progbar = document.getElementById('progbar');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (site) site.classList.toggle('scrolled', y > 24);
    if (progbar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progbar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  var revEls = document.querySelectorAll('.reveal, .hero');
  if (reduced || !('IntersectionObserver' in window)) {
    revEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -40px 0px' });
    revEls.forEach(function (el) { io.observe(el); });

    /* Fallback: if the observer never fires (rare engines/embeds), reveal on scroll
       so content can never stay stuck invisible. */
    var fbCheck = function () {
      var vh = window.innerHeight;
      revEls.forEach(function (el) {
        if (el.classList.contains('in')) return;
        var r = el.getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > 0) el.classList.add('in');
      });
    };
    window.addEventListener('scroll', fbCheck, { passive: true });
    window.addEventListener('load', fbCheck);
    setTimeout(fbCheck, 1200);
  }

  /* ---------- Highlighter underline (problem section) ---------- */
  var markEl = document.querySelector('[data-mark]');
  if (markEl) {
    if (reduced || !('IntersectionObserver' in window)) {
      markEl.classList.add('draw');
    } else {
      var mio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('draw'); mio.unobserve(e.target); } });
      }, { threshold: 0.9 });
      mio.observe(markEl);
    }
  }

  /* ---------- Counters ---------- */
  function runCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1500, start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counters = document.querySelectorAll('[data-count]');
  if (reduced || !('IntersectionObserver' in window)) {
    counters.forEach(function (el) { el.textContent = parseFloat(el.getAttribute('data-count')).toLocaleString() + (el.getAttribute('data-suffix') || ''); });
  } else {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.7 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- FAQ accordion (one open at a time) ---------- */
  var accBtns = document.querySelectorAll('.acc__q');
  accBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.acc__item');
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.acc__item.open').forEach(function (o) {
        o.classList.remove('open');
        o.querySelector('.acc__q').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- "How it works" progress line ---------- */
  var stepfill = document.getElementById('stepfill');
  var stepsWrap = document.querySelector('.steps');
  if (stepfill && stepsWrap && !reduced) {
    var fillTick = false;
    function fillUpdate() {
      var r = stepsWrap.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.7 - r.top) / (r.height * 0.85);
      stepfill.style.height = (Math.max(0, Math.min(1, p)) * 100) + '%';
    }
    window.addEventListener('scroll', function () {
      if (!fillTick) { fillTick = true; requestAnimationFrame(function () { fillTick = false; fillUpdate(); }); }
    }, { passive: true });
    fillUpdate();
  }

  /* ---------- Subtle parallax on framed photos ---------- */
  var parallax = document.querySelectorAll('[data-parallax]');
  if (parallax.length && !reduced) {
    var pTick = false;
    function pUpdate() {
      var vh = window.innerHeight;
      parallax.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var off = ((r.top + r.height / 2) - vh / 2) / vh;
        var img = el.querySelector('img');
        if (img) img.style.transform = 'scale(1.08) translateY(' + (off * -16).toFixed(1) + 'px)';
      });
    }
    window.addEventListener('scroll', function () {
      if (!pTick) { pTick = true; requestAnimationFrame(function () { pTick = false; pUpdate(); }); }
    }, { passive: true });
    pUpdate();
  }

  /* ---------- Custom cursor ---------- */
  if (finePointer && !reduced) {
    var cur = document.querySelector('.cursor');
    var dot = cur.querySelector('.cursor__dot');
    var ring = cur.querySelector('.cursor__ring');
    var mx = -100, my = -100, rx = -100, ry = -100, started = false;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      if (!started) { started = true; loop(); }
    }, { passive: true });
    function loop() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(loop);
    }
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest('a, button, [data-book]')) cur.classList.add('is-hot');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest('a, button, [data-book]')) cur.classList.remove('is-hot');
    });
  }

  /* ---------- Year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
