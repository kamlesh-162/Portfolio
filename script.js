
/* =============================================
   KAMLESH SHINDE — PORTFOLIO SCRIPT
   Plane.so-inspired: minimal, clean
   ============================================= */

'use strict';

// ── Prevent scroll restore on refresh (preserve explicit URL #hash) ──
const initialHashTarget = (() => {
  try {
    return window.location.hash ? document.querySelector(window.location.hash) : null;
  } catch (e) {
    return null;
  }
})();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!initialHashTarget) window.scrollTo(0, 0);


// ── Variable-Speed Smooth Scroll (Slow → Normal → Slow) ──
let lenis = null;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (typeof Lenis === 'function' && !prefersReducedMotion) {
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // Slightly slow at start (0-12%), normal in middle (12-85%), slightly slow at bottom (85-100%)
  const TOP_END = 0.12;
  const BOTTOM_START = 0.85;
  const MIN_SPEED = 0.68;
  const MAX_SPEED = 1.05;
  const MIN_LERP = 0.09;
  const MAX_LERP = 0.14;

  const getScrollProfile = (progress) => {
    const rampUp = smoothstep(0, TOP_END, progress);
    const rampDown = 1 - smoothstep(BOTTOM_START, 1, progress);
    const midWeight = Math.min(rampUp, rampDown);
    return {
      speed: MIN_SPEED + (MAX_SPEED - MIN_SPEED) * midWeight,
      lerp: MIN_LERP + (MAX_LERP - MIN_LERP) * midWeight,
    };
  };

  let deltaRemainder = 0;

  lenis = new Lenis({
    smoothWheel: true,
    lerp: MIN_LERP,
    virtualScroll: (e) => {
      if (!e.event || !e.event.type.includes('wheel') || e.deltaY === 0) return;

      const limit = lenis.limit;
      const progress = limit > 0 ? clamp(lenis.targetScroll / limit, 0, 1) : 0;
      const { speed, lerp } = getScrollProfile(progress);

      lenis.options.lerp = lerp;

      if (deltaRemainder !== 0 && Math.sign(e.deltaY) !== Math.sign(deltaRemainder)) {
        deltaRemainder = 0;
      }

      const scaled = e.deltaY * speed + deltaRemainder;
      const whole = Math.trunc(scaled);
      deltaRemainder = scaled - whole;
      // Preserve non-zero micro-delta so Lenis prevents native wheel scroll while accumulating <1px
      e.deltaY = whole !== 0 ? whole : Math.sign(scaled) * 0.001;
    },
  });

  const lenisRaf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(lenisRaf);
  };
  requestAnimationFrame(lenisRaf);

  // Slow-fast-slow easing for in-page anchor jumps
  const easeInOutQuart = (t) =>
    t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

  const getHeaderOffset = () => {
    const hdr = document.getElementById('main-header');
    return hdr ? -hdr.offsetHeight : 0;
  };

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const isTop = href === '#home' || href === '#top';
      const target = isTop ? 0 : document.querySelector(href);
      if (!isTop && !target) return;

      e.preventDefault();
      lenis.scrollTo(target, {
        offset: isTop ? 0 : getHeaderOffset(),
        duration: 1.1,
        easing: easeInOutQuart,
      });
    });
  });
}

window.addEventListener('load', () => {
  if (lenis) lenis.resize();
  if (!initialHashTarget) {
    window.scrollTo(0, 0);
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  } else if (!document.querySelector('.loader') || prefersReducedMotion) {
    const hdr = document.getElementById('main-header');
    const offset = hdr ? -hdr.offsetHeight : 0;
    if (lenis) {
      lenis.scrollTo(initialHashTarget, { offset, immediate: true, force: true });
    }
  }
});


// ── Intro Loader Lock & Hero Marquee Scale ──────────
const loaderEl = document.querySelector('.loader');
if (loaderEl && !prefersReducedMotion) {
  if (lenis) lenis.stop();
  setTimeout(() => {
    document.documentElement.classList.remove('lock');
    if (lenis) {
      lenis.start();
      lenis.resize();
      if (initialHashTarget) {
        const hdr = document.getElementById('main-header');
        lenis.scrollTo(initialHashTarget, {
          offset: hdr ? -hdr.offsetHeight : 0,
          duration: 1.0,
        });
      }
    } else if (initialHashTarget) {
      initialHashTarget.scrollIntoView({ behavior: 'smooth' });
    }
  }, 2850);
} else {
  document.documentElement.classList.remove('lock');
}

const heroMarquee = document.querySelector('.hero .marquee');
const growEls = document.querySelectorAll('[data-grow]');

if ((heroMarquee || growEls.length) && !prefersReducedMotion) {
  const updateScrollEffects = () => {
    const vh = window.innerHeight || 1;
    const clamp01 = (n) => Math.max(0, Math.min(1, n));

    if (heroMarquee) {
      const progress = clamp01(window.scrollY / vh);
      heroMarquee.style.transform = `scale(${1 + 0.5 * progress})`;
    }

    growEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      const t = clamp01((vh - r.top) / (vh * 0.6));
      el.style.transform = `scale(${0.6 + 0.4 * t})`;
    });
  };

  if (lenis) {
    lenis.on('scroll', updateScrollEffects);
  } else {
    let scrollQueued = false;
    window.addEventListener('scroll', () => {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        updateScrollEffects();
      });
    }, { passive: true });
  }
  window.addEventListener('resize', updateScrollEffects, { passive: true });
  updateScrollEffects();
}

// Keep Lenis scroll limits synced when FAQ accordions toggle
document.querySelectorAll('#faq details').forEach((item) => {
  item.addEventListener('toggle', () => {
    if (lenis) lenis.resize();
  });
});


// ── Header: add .scrolled class on scroll ──────────
const mainHeader = document.getElementById('main-header');
if (mainHeader) {
  const onScroll = () => {
    mainHeader.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}


// ── Theme Toggle (Light / Dark) ─────────────────────
const themeToggle = document.getElementById('themeToggle');
const rootEl = document.documentElement;

const syncThemeUI = (isDark) => {
  if (!themeToggle) return;
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
};

syncThemeUI(rootEl.getAttribute('data-theme') === 'dark');

if (themeToggle) {
  const applyTheme = (nextDark) => {
    if (nextDark) {
      rootEl.setAttribute('data-theme', 'dark');
    } else {
      rootEl.removeAttribute('data-theme');
    }
    syncThemeUI(nextDark);
    try {
      localStorage.setItem('theme', nextDark ? 'dark' : 'light');
    } catch (e) {}
  };

  themeToggle.addEventListener('click', () => {
    const nextDark = rootEl.getAttribute('data-theme') !== 'dark';

    themeToggle.classList.remove('is-animating');
    void themeToggle.offsetWidth;
    themeToggle.classList.add('is-animating');

    if (prefersReducedMotion || typeof document.startViewTransition !== 'function') {
      applyTheme(nextDark);
      return;
    }

    const rect = themeToggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    rootEl.classList.add('theme-animating');
    const transition = document.startViewTransition(() => {
      applyTheme(nextDark);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 600,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});

    transition.finished.finally(() => {
      rootEl.classList.remove('theme-animating');
    });
  });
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
          link.style.color = isActive ? 'var(--text-1)' : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sectionObserver.observe(s));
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


