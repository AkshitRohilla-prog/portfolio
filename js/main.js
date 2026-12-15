/* Akshit Rohilla portfolio: progressive enhancements.
   Everything here is optional: the page is complete and readable without it. */

(function () {
  'use strict';

  var doc = document.documentElement;
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var mqWide = window.matchMedia('(min-width: 768px)');

  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage blocked: ignore */ }
  }

  /* ---------- Theme toggle ---------- */
  var themeBtn = document.querySelector('.theme-toggle');
  function currentTheme() { return doc.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function syncThemeUI() {
    var t = currentTheme();
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    var color = t === 'light' ? '#F4F3F8' : '#050505';
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.setAttribute('content', color); });
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      doc.setAttribute('data-theme', next);
      store('theme', next);
      syncThemeUI();
      document.dispatchEvent(new CustomEvent('themechange'));
    });
  }
  syncThemeUI();

  /* ---------- Top bar + mobile menu ---------- */
  var topbar = document.querySelector('.topbar');
  var navToggle = document.querySelector('.nav__toggle');
  var navList = document.getElementById('nav-list');

  function setMenu(open) {
    if (!navToggle || !navList) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navList.classList.toggle('is-open', open);
  }
  if (navToggle && navList) {
    navToggle.addEventListener('click', function () {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    navList.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        navToggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (navToggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('.nav')) setMenu(false);
    });
    var mqDesktopNav = window.matchMedia('(min-width: 861px)');
    if (mqDesktopNav.addEventListener) {
      mqDesktopNav.addEventListener('change', function (e) { if (e.matches) setMenu(false); });
    }
  }

  function onScroll() {
    if (topbar) topbar.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Active section in nav ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__list a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var setActive = function (id) {
      links.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { io.observe(s); });
    setActive('home');
  }

  /* ---------- Skill chips: hover / focus / tap reveals where it was used ---------- */
  document.querySelectorAll('.skill-group').forEach(function (group) {
    var note = group.querySelector('.skill-group__note');
    if (!note) return;
    var fallback = note.textContent;
    var chips = group.querySelectorAll('.chip');
    var pinned = null;

    // Notes live in the HTML list .skill-notes (readable without JavaScript); one is shown at a time here.
    // The note is copied with its "See: <project>" links. It is only re-drawn when the chip changes,
    // so a keyboard user can tab from a selected chip into its link without the link disappearing.
    var current = '';
    function noteFor(chip) {
      var key = chip && chip.getAttribute('data-skill');
      return key && group.querySelector('.skill-notes [data-note-for="' + key + '"]');
    }
    function show(chip) {
      var item = noteFor(chip);
      var key = item ? item.getAttribute('data-note-for') : '';
      if (key === current) return;
      current = key;
      if (item) {
        note.innerHTML = '';
        Array.prototype.forEach.call(item.childNodes, function (n) { note.appendChild(n.cloneNode(true)); });
      } else {
        note.textContent = fallback;
      }
      note.classList.toggle('is-specific', !!item);
      note.classList.remove('is-changing');
      void note.offsetWidth; // restart the short fade-in
      note.classList.add('is-changing');
    }
    function restore() { show(pinned); }

    chips.forEach(function (chip) {
      chip.addEventListener('mouseenter', function () { show(chip); });
      chip.addEventListener('mouseleave', restore);
      // Keyboard focus previews a note only while no chip is selected, so the selected chip's
      // note (and its "See:" links) stays in place while you tab towards it.
      chip.addEventListener('focus', function () { if (!pinned) show(chip); });
      chip.addEventListener('blur', function () {
        setTimeout(function () { if (!note.contains(document.activeElement)) restore(); }, 0);
      });
      chip.addEventListener('click', function () {
        var on = pinned !== chip;
        chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        pinned = on ? chip : null;
        if (on) chip.setAttribute('aria-pressed', 'true');
        show(pinned || (on ? chip : null));
      });
    });
  });

  /* ---------- "See: <project>" links in skill notes: scroll to the card and highlight it briefly ---------- */
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[data-see]');
    if (!link) return;
    var card = document.querySelector(link.getAttribute('href'));
    if (!card) return;
    clearTimeout(card._flashTimer);
    card.classList.remove('is-flash');
    void card.offsetWidth;
    card.classList.add('is-flash');
    card._flashTimer = setTimeout(function () { card.classList.remove('is-flash'); }, 2200);
  });

  /* ---------- Optional screenshots for cards without an image ----------
     A card with data-auto-shot="assets/screenshots/x.webp" stays compact until that file
     exists; then the image is shown automatically. Nothing is generated or faked. */
  function showAutoShot(card) {
    var src = card.getAttribute('data-auto-shot');
    var probe = new Image();
    probe.onload = function () {
      if (probe.naturalWidth < 200) return;
      var media = document.createElement('div');
      media.className = 'project__media';
      var img = document.createElement('img');
      img.src = src;
      img.alt = card.getAttribute('data-auto-alt') || '';
      img.width = probe.naturalWidth;
      img.height = probe.naturalHeight;
      img.decoding = 'async';
      media.appendChild(img);
      var icon = card.querySelector('.project__icon');
      if (icon) icon.remove();
      var existing = card.querySelector('.project__media');
      if (existing) existing.replaceWith(media); // e.g. the N-Queens diagram gives way to a real image
      else card.insertBefore(media, card.firstChild);
      card.classList.remove('project--compact');
      card.classList.add('project--wide');
    };
    probe.src = src;
  }
  var autoCards = document.querySelectorAll('[data-auto-shot]');
  if (autoCards.length) {
    if ('IntersectionObserver' in window) {
      var shotIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { shotIO.unobserve(en.target); showAutoShot(en.target); }
        });
      }, { rootMargin: '600px 0px' });
      autoCards.forEach(function (c) { shotIO.observe(c); });
    } else {
      autoCards.forEach(showAutoShot);
    }
  }

  /* ---------- Project card tilt (desktop, fine pointer only) ---------- */
  function cardTilt() {
    if (!mqFine.matches || mqReduce.matches) return;
    document.querySelectorAll('.project').forEach(function (card) {
      var raf = 0;
      card.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5;
          var y = (e.clientY - r.top) / r.height - 0.5;
          card.style.setProperty('--tx', (x * 3).toFixed(2) + 'deg');
          card.style.setProperty('--ty', (-y * 3).toFixed(2) + 'deg');
        });
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--tx', '0deg');
        card.style.setProperty('--ty', '0deg');
      });
    });
  }
  cardTilt();

  /* ---------- Hero photo stage: cursor parallax, smoothed with rAF ---------- */
  var hero = document.querySelector('.hero');
  var stage = document.querySelector('.stage');
  if (hero && stage && mqFine.matches && !mqReduce.matches) {
    var tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    var step = function () {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      stage.style.setProperty('--px', cx.toFixed(4));
      stage.style.setProperty('--py', cy.toFixed(4));
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) {
        requestAnimationFrame(step);
      } else {
        running = false;
      }
    };
    var kick = function () { if (!running) { running = true; requestAnimationFrame(step); } };
    hero.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
      var y = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2);
      tx = Math.max(-1, Math.min(1, x));
      ty = Math.max(-1, Math.min(1, y));
      kick();
    });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; kick(); });
  }

  /* ---------- Hero network visual: lazy-loaded on every screen size, after the page has loaded ---------- */
  var netHost = document.querySelector('.layer--net');
  if (netHost && hero && 'IntersectionObserver' in window && !mqReduce.matches) {
    var startNet = function () {
      var netIO = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        netIO.disconnect();
        var s = document.createElement('script');
        s.src = 'js/hero3d.js?v=20261215'; // bump together with the ?v= in index.html
        s.async = true;
        s.onload = function () {
          if (window.HeroNet) window.HeroNet.init(netHost, hero);
        };
        document.body.appendChild(s);
      });
      netIO.observe(hero);
    };
    var whenIdle = function () {
      if ('requestIdleCallback' in window) requestIdleCallback(startNet, { timeout: 2000 });
      else setTimeout(startNet, 600);
    };
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
  }

  /* ---------- N-Queens glow: pause the breathing animation while the board is off-screen ---------- */
  (function () {
    var b = document.querySelector('.nq-board');
    if (!b || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      b.classList.toggle('is-offscreen', !entries[0].isIntersecting);
    }).observe(b);
  })();

  /* ---------- N-Queens board: queens glide between verified valid solutions ----------
     One queen per row, so each queen only slides sideways along its own row and leaves a short
     trail that fades on arrival. Every screen: two changes when the board comes into view
     (done within 5 s). Desktop: keeps playing while the card is hovered or focused.
     Touch: a tap shows the next arrangement.
     Off with reduced motion. Every resting position is a valid 8-queens solution. */
  (function () {
    var board = document.querySelector('.nq-board');
    if (!board || mqReduce.matches) return;
    var card = board.closest('.project');
    var SOLUTIONS = [
      [0, 4, 7, 5, 2, 6, 1, 3],
      [2, 4, 1, 7, 0, 6, 3, 5],
      [5, 2, 0, 7, 3, 1, 6, 4],
      [3, 6, 4, 2, 0, 5, 7, 1]
    ];
    var SQ = 40, DURATION = 650, STAGGER = 70, INTERVAL = 3200;
    var NS = 'http://www.w3.org/2000/svg';
    var queens = [];
    board.querySelectorAll('.nq-q').forEach(function (q) { queens[+q.getAttribute('data-row')] = q; });
    var trails = board.querySelector('.nq-trails');
    var index = 0, cols = SOLUTIONS[0].slice(), busy = false, timer = 0, firstTimer = 0;
    var centre = function (c) { return c * SQ + SQ / 2; };
    var ease = function (p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };

    function step() {
      if (busy || !board.isConnected || document.hidden) return;
      busy = true;
      index = (index + 1) % SOLUTIONS.length;
      var next = SOLUTIONS[index];
      var moves = [];
      for (var r = 0; r < 8; r++) {
        if (cols[r] !== next[r]) moves.push({ r: r, from: centre(cols[r]), to: centre(next[r]), y: centre(r) });
      }
      moves.forEach(function (m, i) {
        var line = document.createElementNS(NS, 'line');
        line.setAttribute('class', 'nq-trail');
        line.setAttribute('x1', m.from); line.setAttribute('x2', m.from);
        line.setAttribute('y1', m.y); line.setAttribute('y2', m.y);
        trails.appendChild(line);
        m.line = line; m.delay = i * STAGGER; m.done = false;
      });
      var start = performance.now();
      requestAnimationFrame(function frame(now) {
        var finished = true;
        moves.forEach(function (m) {
          var p = Math.min(1, Math.max(0, (now - start - m.delay) / DURATION));
          var x = m.from + (m.to - m.from) * ease(p);
          queens[m.r].setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + m.y + ')');
          m.line.setAttribute('x2', x.toFixed(1));
          if (p < 1) { finished = false; }
          else if (!m.done) {
            m.done = true;
            m.line.classList.add('is-fading');
            setTimeout(function () { m.line.remove(); }, 600);
          }
        });
        if (!finished) requestAnimationFrame(frame);
        else { cols = next.slice(); busy = false; }
      });
    }
    function play() {
      if (timer || firstTimer) return;
      firstTimer = setTimeout(function () { firstTimer = 0; step(); timer = setInterval(step, INTERVAL); }, 450);
    }
    function stop() {
      clearTimeout(firstTimer); clearInterval(timer); firstTimer = 0; timer = 0;
    }

    // Every screen: a short preview (two changes) each time the board comes into view.
    if ('IntersectionObserver' in window) {
      var shown = false;
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting && !shown) {
          shown = true;
          setTimeout(function () { if (!timer && !firstTimer) step(); }, 600);
          setTimeout(function () { if (!timer && !firstTimer) step(); }, 3200);
        } else if (!entries[0].isIntersecting) {
          shown = false;
        }
      }, { threshold: 0.6 }).observe(board);
    }
    if (mqFine.matches) {
      // Desktop: keeps playing while the card is hovered or has keyboard focus.
      card.addEventListener('pointerenter', play);
      card.addEventListener('pointerleave', stop);
      card.addEventListener('focusin', play);
      card.addEventListener('focusout', function (e) { if (!card.contains(e.relatedTarget)) stop(); });
    } else {
      board.addEventListener('click', step);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  })();

  /* ---------- Cursor glow: desktop with a mouse, motion allowed ----------
     A soft light follows the pointer; the section and the card under it light up. */
  if (mqFine.matches && !mqReduce.matches) {
    doc.classList.add('glow-on');
    var glow = document.createElement('div');
    glow.className = 'cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(glow, document.body.firstChild);
    var gx = -9999, gy = -9999, px = 0, py = 0, havePointer = false, glowRaf = 0;
    var litSection = null, litCard = null;
    var light = function (el, cls, prev) {
      if (prev && prev !== el) prev.classList.remove(cls);
      if (el) el.classList.add(cls);
      return el;
    };
    var updateTargets = function () {
      var el = document.elementFromPoint(px, py);
      var sec = el && el.closest('.section');
      var card = el && el.closest('.card, .skill-group');
      if (sec !== litSection) litSection = light(sec, 'is-lit', litSection);
      if (card !== litCard) litCard = light(card, 'is-lit', litCard);
      if (sec) {
        var r = sec.getBoundingClientRect();
        sec.style.setProperty('--mx', (px - r.left) + 'px');
        sec.style.setProperty('--my', (py - r.top) + 'px');
      }
      if (card) {
        var c = card.getBoundingClientRect();
        card.style.setProperty('--cx', (px - c.left) + 'px');
        card.style.setProperty('--cy', (py - c.top) + 'px');
      }
    };
    var tick = function () {
      glowRaf = 0;
      if (gx === -9999) { gx = px; gy = py; }
      gx += (px - gx) * 0.18;
      gy += (py - gy) * 0.18;
      glow.style.transform = 'translate3d(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px,0)';
      updateTargets();
      if (Math.abs(px - gx) > 0.5 || Math.abs(py - gy) > 0.5) glowRaf = requestAnimationFrame(tick);
    };
    var kickGlow = function () { if (!glowRaf) glowRaf = requestAnimationFrame(tick); };
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      px = e.clientX; py = e.clientY;
      if (!havePointer) { havePointer = true; glow.classList.add('is-on'); }
      kickGlow();
    }, { passive: true });
    window.addEventListener('scroll', function () { if (havePointer) kickGlow(); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () {
      havePointer = false; glow.classList.remove('is-on');
      litSection = light(null, 'is-lit', litSection);
      litCard = light(null, 'is-lit', litCard);
    });
  }

  /* ---------- Scroll reveals with GSAP (only if it loaded) ---------- */
  function reveals() {
    if (!window.gsap || !window.ScrollTrigger || mqReduce.matches) return;
    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    var vh = window.innerHeight;
    // Only hide what is still below the fold, so nothing visible ever blinks out.
    var pending = gsap.utils.toArray('.reveal').filter(function (el) {
      return el.getBoundingClientRect().top > vh * 0.92;
    });
    if (!pending.length) return;

    var small = !mqWide.matches;
    // opacity only (never visibility): hidden-but-unrevealed content must stay focusable by keyboard
    gsap.set(pending, { opacity: 0, y: small ? 12 : 24 });
    window.ScrollTrigger.batch(pending, {
      start: 'top 92%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          opacity: 1, y: 0,
          duration: small ? 0.45 : 0.6,
          ease: 'power2.out',
          stagger: small ? 0.04 : 0.08,
          overwrite: true,
          clearProps: 'transform,opacity'
        });
      }
    });
    // Keyboard users: anything that receives focus is revealed at once.
    document.addEventListener('focusin', function (e) {
      var el = e.target.closest && e.target.closest('.reveal');
      if (el && getComputedStyle(el).opacity !== '1') {
        gsap.to(el, { opacity: 1, y: 0, duration: 0.2, overwrite: true, clearProps: 'transform,opacity' });
      }
    });
    window.addEventListener('load', function () {
      window.ScrollTrigger.refresh();
      // Setting up ScrollTrigger cancels the browser's jump to a #section link
      // (e.g. /#contact from the CV pages), so go there once measuring is done.
      var target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    });
  }
  reveals();
})();
