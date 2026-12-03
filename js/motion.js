/**
 * Optional Motion Helper via Anime.js v4 (classic IIFE build)
 * Uses window.anime if loaded via <script defer> and gracefully falls back
 * if offline, CDN blocked, or prefers-reduced-motion is enabled.
 * Never hides content with CSS by default.
 */
(function (LK) {
  'use strict';

  function initMotion() {
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return;
    }

    try {
      var animeObj = window.anime;
      var animateFn = animeObj && typeof animeObj.animate === 'function'
        ? animeObj.animate
        : (typeof animeObj === 'function' ? animeObj : null);
      var staggerFn = animeObj && typeof animeObj.stagger === 'function'
        ? animeObj.stagger
        : null;

      if (!animateFn) return;

      // Staggered hero or banner text reveal on load
      var heroElements = document.querySelectorAll('.hero-animate');
      if (heroElements.length) {
        heroElements.forEach(function (el) {
          el.style.opacity = '0';
          el.style.transform = 'translateY(20px)';
        });

        animateFn(heroElements, {
          opacity: [0, 1],
          translateY: [20, 0],
          delay: staggerFn ? staggerFn(100, { start: 150 }) : 150,
          duration: 800,
          ease: 'outCubic'
        });
      }

      // Gentle floating motion for hero chat card
      var heroCard = document.querySelector('.hero-hours-card');
      if (heroCard) {
        animateFn(heroCard, {
          translateY: [-4, 4],
          duration: 3200,
          alternate: true,
          loop: true,
          ease: 'inOutSine'
        });
      }

      // Staggered reveal for section cards on scroll
      if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var cards = entry.target.querySelectorAll('.reveal-card');
              if (cards.length) {
                cards.forEach(function (c) {
                  c.style.opacity = '0';
                  c.style.transform = 'translateY(18px)';
                });

                animateFn(cards, {
                  opacity: [0, 1],
                  translateY: [18, 0],
                  delay: staggerFn ? staggerFn(80) : 0,
                  duration: 700,
                  ease: 'outCubic'
                });
              }
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12 });

        document.querySelectorAll('.reveal-section').forEach(function (sec) {
          observer.observe(sec);
        });
      }
    } catch (error) {
      // Graceful fallback: all elements remain completely visible
      console.info('Motion library skipped or unavailable; rendering static layout.');
    }
  }

  LK.initMotion = initMotion;
})(window.LK = window.LK || {});
