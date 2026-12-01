/* ==========================================================
   YCW Ikeja Deanery | Landing page behaviour
   1. Page-load animation   2. Mobile menu
   3. Hero parallax         4. Scroll reveal
   ========================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Page-load animation: triggers the staggered hero entrance */
  window.addEventListener('DOMContentLoaded', () => {
    requestAnimationFrame(() => root.classList.add('is-loaded'));
  });

  /* 2. Mobile menu */
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');

  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width: 901px)').addEventListener('change', () => setMenu(false));

  /* 3. Hero parallax: image drifts slower than the page, content fades as you leave */
  const heroImg = document.querySelector('.hero__img');
  const heroContent = document.querySelector('.hero__content');
  let ticking = false;

  const updateHero = () => {
    const y = Math.min(window.scrollY, window.innerHeight);
    heroImg.style.transform = `translate3d(0, ${y * 0.18}px, 0) scale(${1 + y * 0.00008})`;
    heroContent.style.opacity = String(Math.max(1 - y / (window.innerHeight * 0.85), 0));
    ticking = false;
  };

  if (!reduceMotion) {
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(updateHero); ticking = true; }
    }, { passive: true });
  }

  /* 4. Scroll reveal: fades elements in as they enter the screen */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    revealItems.forEach((el, i) => { el.style.transitionDelay = `${i * 0.1}s`; observer.observe(el); });
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }
})();
/* ===== SECTIONS 2-4: PREMIUM MOTION ===== */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll reveal: elements fade in and rise, one after another
  const groups = [
    ['.intro-image', 0, false],
    ['.intro-text .eyebrow', 0, false],
    ['.intro-text h2', 0.1, false],
    ['.intro-lead', 0.2, false],
    ['.pillar', 0.15, true],
    ['.vision-strip', 0, false],
    ['.vision-text > *', 0.2, true],
    ['.centres-head > *', 0.12, true],
    ['.centre-card', 0.12, true]
  ];

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  groups.forEach(([sel, step, stagger]) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.setProperty('--d', (stagger ? i * step : step) + 's');
      if (reduce) el.classList.add('is-visible');
      else io.observe(el);
    });
  });

  // 2. Parallax: the church photo drifts slowly as you scroll
  const strip = document.querySelector('.vision-strip');
  const bg = document.querySelector('.vision-bg');
  if (strip && bg && !reduce) {
    let ticking = false;
    const update = () => {
      const r = strip.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom > 0 && r.top < vh) {
        const progress = (r.top + r.height / 2 - vh / 2) / vh;
        bg.style.transform = `translateY(${progress * -30}px) scale(1.2)`;
      }
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  // 3. Card tilt on laptop (mouse only, not phones)
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
    document.querySelectorAll('.centre-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transition = 'transform .12s ease-out';
        card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg) translateY(-8px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1)';
        card.style.transform = '';
      });
    });
  }
})();

/* ===== Pop-up viewer: member cards + objective cards ===== */
(function () {
  var cards = document.querySelectorAll('.member, .objective');
  if (!cards.length) return;

  var viewer = document.createElement('div');
  viewer.className = 'viewer';
  viewer.setAttribute('role', 'dialog');
  viewer.setAttribute('aria-modal', 'true');
  viewer.setAttribute('aria-hidden', 'true');
  viewer.innerHTML =
    '<div class="viewer__card">' +
    '<button class="viewer__close" type="button" aria-label="Close">&times;</button>' +
    '<div class="viewer__body"></div></div>';
  document.body.appendChild(viewer);

  var body = viewer.querySelector('.viewer__body');
  var closeBtn = viewer.querySelector('.viewer__close');
  var lastCard = null;

  function openViewer(card) {
    lastCard = card;
    body.innerHTML = '';
    Array.prototype.forEach.call(card.children, function (child) {
      var copy = child.cloneNode(true);
      if (copy.tagName === 'IMG') copy.removeAttribute('loading');
      body.appendChild(copy);
    });
    viewer.classList.toggle('viewer--member', card.classList.contains('member'));
    viewer.classList.toggle('viewer--objective', card.classList.contains('objective'));
    viewer.setAttribute('aria-hidden', 'false');
    viewer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeViewer() {
    viewer.classList.remove('is-open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastCard) lastCard.focus();
  }

  cards.forEach(function (card) {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('click', function () { openViewer(card); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openViewer(card); }
    });
  });

  closeBtn.addEventListener('click', closeViewer);
  viewer.addEventListener('click', function (e) { if (e.target === viewer) closeViewer(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && viewer.classList.contains('is-open')) closeViewer();
  });
})();

/* Centres page: map + cards */
(() => {
  const mapEl = document.getElementById('cpMap');
  if (!mapEl) return;
  const finder = document.getElementById('cpFinder');
  const toggle = document.getElementById('cpToggle');
  const cards = [...document.querySelectorAll('.cp-card')];

  if (typeof L === 'undefined') {
    mapEl.innerHTML = '<p class="cp-map-msg">The map could not load. Please check your internet connection.</p>';
    return;
  }

  const map = L.map(mapEl, { scrollWheelZoom: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  const icon = L.divIcon({
    className: '',
    html: '<span class="cp-pin"><i class="fa-solid fa-church"></i></span>',
    iconSize: [34, 34], iconAnchor: [17, 36], popupAnchor: [0, -34]
  });

  const markers = cards.map(card =>
    L.marker([+card.dataset.lat, +card.dataset.lng], { icon, title: card.dataset.name })
      .addTo(map)
      .bindPopup('<strong>' + card.dataset.name + '</strong><br>' + card.dataset.place)
  );

  const fitAll = () => map.fitBounds(L.featureGroup(markers).getBounds().pad(0.25));
  fitAll();

  function setActive(card) {
    cards.forEach(c => c.classList.toggle('is-active', c === card));
    markers.forEach((m, i) => {
      const el = m.getElement && m.getElement();
      if (el) el.querySelector('.cp-pin').classList.toggle('is-active', cards[i] === card);
    });
  }

  cards.forEach((card, i) => {
    const go = () => {
      setActive(card);
      if (finder.classList.contains('no-map')) return;
      map.flyTo(markers[i].getLatLng(), 15, { duration: 0.8 });
      markers[i].openPopup();
      if (window.innerWidth <= 900) mapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    card.addEventListener('click', go);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
    });
    markers[i].on('click', () => setActive(card));
  });

  toggle.addEventListener('change', () => {
    finder.classList.toggle('no-map', !toggle.checked);
    if (toggle.checked) setTimeout(() => { map.invalidateSize(); fitAll(); }, 60);
  });
})();