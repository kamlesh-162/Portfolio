/* =============================================
   KAMLESH SHINDE — PORTFOLIO SCRIPT
   Plane.so-inspired: minimal, clean
   ============================================= */

'use strict';

// ── Prevent scroll restore on refresh ──────────────
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
window.addEventListener('load', () => window.scrollTo(0, 0));


// ── Header: add .scrolled class on scroll ──────────
const mainHeader = document.getElementById('main-header');
if (mainHeader) {
  const onScroll = () => {
    mainHeader.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}


// ── Mobile menu toggle ──────────────────────────────
const menuToggle = document.querySelector('.menu-toggle');
const mainNav    = document.getElementById('main-nav');

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('active');
    menuToggle.textContent = open ? '✕' : '☰';
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  // Close on nav link click
  mainNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('active');
      menuToggle.textContent = '☰';
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!mainHeader.contains(e.target)) {
      mainNav.classList.remove('active');
      menuToggle.textContent = '☰';
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
}


// ── Scroll Reveal (IntersectionObserver) ───────────
const reveals = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      revealObserver.unobserve(entry.target); // fire once
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });

reveals.forEach(el => revealObserver.observe(el));


// ── Scroll Progress Bar ─────────────────────────────
const scrollProgress = document.querySelector('.scroll-progress');
if (scrollProgress) {
  const updateProgress = () => {
    const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
    const max = scrollHeight - clientHeight;
    scrollProgress.style.width = max > 0 ? (scrollTop / max * 100) + '%' : '0%';
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}


// ── Resume view button ──────────────────────────────
const viewBtn = document.querySelector('.js-view');
if (viewBtn) {
  viewBtn.addEventListener('click', e => {
    e.preventDefault();
    window.open('./img/resume103.pdf', '_blank');
  });
}


// ── Active nav link highlighting ────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('nav ul a');

if (sections.length && navLinks.length) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          const isActive = link.getAttribute('href') === '#' + entry.target.id;
          link.style.fontWeight = isActive ? '600' : '';
          link.style.color = isActive ? 'var(--text-primary)' : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sectionObserver.observe(s));
}


// ── Dino Easter Egg ─────────────────────────────────
const dinoOuter = document.getElementById('dinoOuter');
const dinoInner = document.getElementById('dinoInner');
const dinoImg   = document.getElementById('dino');

if (dinoOuter && dinoInner && dinoImg) {
  const frames = [
    'img/Dion/T1.png', 'img/Dion/T2.png',
    'img/Dion/T1.png', 'img/Dion/T2.png',
    'img/Dion/T1.png', 'img/Dion/T2.png',
    'img/Dion/T1.png', 'img/Dion/T2.png',
    'img/Dion/T1.png', 'img/Dion/T2.png',
    'img/Dion/T1.png', 'img/Dion/T4.png'
  ];
  frames.forEach(src => { const i = new Image(); i.src = src; });

  let x = 0, dir = 1, frame = 0, lastTime = 0, lastFrame = 0;
  let jumping = false, jumpTimer;
  const SPEED = 85, FRAME_DELAY = 160;

  function animateDino(time) {
    const maxX = Math.max(0, dinoInner.clientWidth - dinoImg.offsetWidth);
    if (lastTime === 0) lastTime = time;
    const delta = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    if (maxX > 0) {
      x += dir * SPEED * delta;
      if (x >= maxX) { x = maxX; dir = -1; }
      else if (x <= 0) { x = 0; dir = 1; }
    }
    dinoImg.style.left = x + 'px';
    dinoInner.classList.toggle('facing-left', dir === -1);

    if (!jumping && time - lastFrame >= FRAME_DELAY) {
      frame = (frame + 1) % frames.length;
      dinoImg.src = frames[frame];
      lastFrame = time;
    }
    requestAnimationFrame(animateDino);
  }

  dinoOuter.addEventListener('pointerdown', () => {
    if (jumping) return;
    jumping = true;
    dinoInner.classList.add('jumping');
    clearTimeout(jumpTimer);
    jumpTimer = setTimeout(() => {
      dinoInner.classList.remove('jumping');
      jumping = false;
    }, 500);
  });

  window.addEventListener('resize', () => {
    const maxX = Math.max(0, dinoInner.clientWidth - dinoImg.offsetWidth);
    x = Math.min(x, maxX);
    dinoImg.style.left = x + 'px';
  });

  requestAnimationFrame(animateDino);
}


// ── Custom Cursor Follower ───────────────────────────
(function () {
  // Skip on touch devices
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx, ry = my;
  const LERP = 0.13;
  let started = false;

  // Move cursor
  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;

    if (!started) {
      // Snap ring to mouse on first move so it doesn't slide in from corner
      rx = mx; ry = my;
      dot.classList.add('visible');
      ring.classList.add('visible');
      started = true;
    }
  });

  // Hide when mouse leaves the page
  document.addEventListener('mouseleave', () => {
    dot.classList.remove('visible');
    ring.classList.remove('visible');
  });
  document.addEventListener('mouseenter', () => {
    if (started) {
      dot.classList.add('visible');
      ring.classList.add('visible');
    }
  });

  // Click feedback
  document.addEventListener('mousedown', () => dot.classList.add('clicking'));
  document.addEventListener('mouseup',   () => dot.classList.remove('clicking'));

  // Hover: grow ring on interactive elements
  const HOVER_SEL = 'a, button, [role="button"], input, textarea, label, .btn, .project-box, .contact-link, .footer-social, .menu-toggle, .nav-cta';

  document.addEventListener('mouseover', e => {
    if (e.target.closest(HOVER_SEL)) ring.classList.add('hovering');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(HOVER_SEL)) ring.classList.remove('hovering');
  });

  // Animation loop — dot snaps, ring lerps
  function tick() {
    // Dot: instant snap
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';

    // Ring: smooth lerp
    rx += (mx - rx) * LERP;
    ry += (my - ry) * LERP;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();


