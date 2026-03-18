/**
 * Prisma – main.js
 * Handles: smooth scroll, sticky nav, mobile menu,
 *          FAQ accordion, intersection observer animations,
 *          pricing toggle, mockup chart animation
 */

(function () {
  'use strict';

  /* ── Helpers ── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ── DOM Ready ── */
  document.addEventListener('DOMContentLoaded', () => {
    initNav();
    initMobileMenu();
    initFAQ();
    initScrollAnimations();
    initPricingToggle();
    initSmoothScroll();
    initMockupCharts();
  });

  /* ─────────────────────────────────────────────
     NAV – sticky scroll shadow
  ───────────────────────────────────────────── */
  function initNav() {
    const nav = $('.nav');
    if (!nav) return;

    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 16);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // initial check
  }

  /* ─────────────────────────────────────────────
     MOBILE MENU
  ───────────────────────────────────────────── */
  function initMobileMenu() {
    const toggle = $('.nav-hamburger');
    const drawer = $('.nav-mobile');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close when a link is clicked
    $$('a', drawer).forEach(link => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', false);
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!drawer.contains(e.target) && !toggle.contains(e.target)) {
        drawer.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', false);
        document.body.style.overflow = '';
      }
    });
  }

  /* ─────────────────────────────────────────────
     FAQ ACCORDION
  ───────────────────────────────────────────── */
  function initFAQ() {
    const items = $$('.faq-item');
    if (!items.length) return;

    items.forEach(item => {
      const question = $('.faq-question', item);
      if (!question) return;

      question.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');

        // Close all others
        items.forEach(i => {
          i.classList.remove('open');
          const q = $('.faq-question', i);
          if (q) q.setAttribute('aria-expanded', false);
        });

        // Toggle this one
        if (!isOpen) {
          item.classList.add('open');
          question.setAttribute('aria-expanded', true);
        }
      });

      // Keyboard support
      question.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          question.click();
        }
      });
    });
  }

  /* ─────────────────────────────────────────────
     SCROLL ANIMATIONS – Intersection Observer
  ───────────────────────────────────────────── */
  function initScrollAnimations() {
    const elements = $$('.fade-up');
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach(el => observer.observe(el));
  }

  /* ─────────────────────────────────────────────
     PRICING TOGGLE (Monthly / Annual)
  ───────────────────────────────────────────── */
  function initPricingToggle() {
    const toggle = $('.toggle-switch');
    if (!toggle) return;

    const prices = {
      monthly:  { pro: '$29', team: '$79' },
      annual:   { pro: '$23', team: '$63' }
    };

    let isAnnual = false;

    toggle.addEventListener('click', () => {
      isAnnual = !isAnnual;
      toggle.classList.toggle('annual', isAnnual);

      const mode = isAnnual ? 'annual' : 'monthly';
      const proEl  = document.getElementById('price-pro');
      const teamEl = document.getElementById('price-team');

      if (proEl) {
        proEl.textContent = prices[mode].pro;
        animatePriceChange(proEl);
      }
      if (teamEl) {
        teamEl.textContent = prices[mode].team;
        animatePriceChange(teamEl);
      }
    });
  }

  function animatePriceChange(el) {
    el.style.transform = 'translateY(-6px)';
    el.style.opacity   = '0';
    el.style.transition = 'all 0.2s ease';
    setTimeout(() => {
      el.style.transform = 'translateY(0)';
      el.style.opacity   = '1';
    }, 200);
  }

  /* ─────────────────────────────────────────────
     SMOOTH SCROLL
  ───────────────────────────────────────────── */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const navHeight = parseInt(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-height') || '72'
        );
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* ─────────────────────────────────────────────
     MOCKUP CHART – animate bars on scroll into view
  ───────────────────────────────────────────── */
  function initMockupCharts() {
    const charts = $$('.mockup-chart');
    if (!charts.length) return;

    charts.forEach(chart => {
      const bars = $$('.chart-bar', chart);

      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            bars.forEach((bar, i) => {
              setTimeout(() => {
                bar.style.transition = 'height 0.6s ease';
              }, i * 60);
            });
            observer.unobserve(chart);
          }
        });
      }, { threshold: 0.5 });

      observer.observe(chart);
    });
  }

  /* ─────────────────────────────────────────────
     VIDEO MODAL (Watch Demo button)
  ───────────────────────────────────────────── */
  $$('[data-action="watch-demo"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      // In a real implementation this would open a modal with an embedded video.
      // For the template, we show a friendly alert.
      alert('Demo video coming soon! Replace this with your video modal.');
    });
  });

})();
