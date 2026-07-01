/* =========================================================
   ISHANI — PORTFOLIO  ·  script.js
   ========================================================= */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------
     1. NAVBAR — scroll shrink + mobile toggle
  ------------------------------------------------------- */
  const navbar   = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  navToggle?.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks?.querySelectorAll('a').forEach(link =>
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle?.setAttribute('aria-expanded', 'false');
    })
  );

  /* -------------------------------------------------------
     2. PARTICLES — lightweight canvas
  ------------------------------------------------------- */
  const canvas = document.getElementById('particleCanvas');
  const ctx    = canvas?.getContext('2d');
  let   particles = [];
  let   rafId  = null;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  function spawnParticle(atRandom = false) {
    const w = canvas?.width  || window.innerWidth;
    const h = canvas?.height || window.innerHeight;
    return {
      x: Math.random() * w,
      y: atRandom ? Math.random() * h : h + 10,
      r: 0.8 + Math.random() * 2,
      vy: 0.15 + Math.random() * 0.28,
      vx: (Math.random() - 0.5) * 0.3,
      baseAlpha: 0.18 + Math.random() * 0.42,
      flicker: 0.3 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      // alternating white / rose tint
      color: Math.random() > 0.45 ? '255,255,255' : '244,187,220',
    };
  }

  function initParticles() {
    if (!canvas || !ctx || prefersReducedMotion) return;
    resizeCanvas();
    const count = window.innerWidth < 768 ? 18 : 34;
    particles = Array.from({ length: count }, () => spawnParticle(true));
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  function tick(time) {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of particles) {
      p.x += p.vx;
      p.y -= p.vy;

      if (p.y < -8) {
        Object.assign(p, spawnParticle(), { x: Math.random() * canvas.width });
      }

      const flicker = 0.5 + 0.5 * Math.sin(time * 0.001 * p.flicker + p.phase);
      const alpha   = p.baseAlpha * flicker;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle   = `rgba(${p.color},${alpha.toFixed(2)})`;
      ctx.shadowBlur  = 6;
      ctx.shadowColor = `rgba(${p.color},${(alpha * 0.5).toFixed(2)})`;
      ctx.fill();
    }

    rafId = requestAnimationFrame(tick);
  }

  // Pause when hero leaves viewport
  const heroEl = document.querySelector('.hero');
  if (heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!rafId && !prefersReducedMotion) rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }, { threshold: 0.05 }).observe(heroEl);
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(initParticles, 200);
  }, { passive: true });

  window.addEventListener('load', initParticles);

  /* -------------------------------------------------------
     3. SCROLL REVEALS
  ------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

    revealEls.forEach(el => obs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* -------------------------------------------------------
     4. STATS COUNTER — animate numbers on scroll
  ------------------------------------------------------- */
  const countEls = document.querySelectorAll('[data-count]');

  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  function animateCount(el) {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1500;
    const start = performance.now();

    function frame(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuart(progress);
      const value = Math.round(eased * target);
      el.textContent = value + suffix;

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = target + suffix;
      }
    }

    requestAnimationFrame(frame);
  }

  if (countEls.length) {
    if (prefersReducedMotion) {
      // Leave static fallback values in place — no animation needed.
    } else if ('IntersectionObserver' in window) {
      const countObs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            animateCount(e.target);
            countObs.unobserve(e.target);
          }
        });
      }, { threshold: 0.4 });

      countEls.forEach(el => countObs.observe(el));
    }
  }

  /* -------------------------------------------------------
     6. CONTACT FORM
  ------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const formStatus  = document.getElementById('formStatus');

  contactForm?.addEventListener('submit', () => {
    if (formStatus) {
      formStatus.textContent = "Sending message...";
    }
  });

})();
