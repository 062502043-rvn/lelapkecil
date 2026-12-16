/**
 * Motion Helper via Anime.js v4 (classic IIFE build)
 * Interaksi: reveal bertahap, dekorasi hero melayang dan parallax,
 * kartu produk miring mengikuti kursor, tombol magnetik, titik terbang
 * ke keranjang, bilah progres gulir, dan tombol kembali ke atas.
 * Bila CDN Anime.js tidak terjangkau, animasi inti memakai Web Animations
 * API bawaan peramban. Semua dimatikan bila prefers-reduced-motion aktif.
 * Konten tidak pernah disembunyikan oleh CSS secara bawaan.
 */
(function (LK) {
  'use strict';

  var initialized = false;

  function initMotion() {
    if (initialized) return;
    initialized = true;

    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    var finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    try {
      var animeObj = window.anime;
      var animeAnimate = animeObj && typeof animeObj.animate === 'function' ? animeObj.animate : null;
      var staggerFn = animeObj && typeof animeObj.stagger === 'function' ? animeObj.stagger : null;

      // Cadangan WAAPI bila CDN Anime.js gagal dimuat.
      function waapiAnimate(targets, params) {
        var list = targets && targets.length !== undefined && !targets.nodeType
          ? Array.prototype.slice.call(targets) : [targets];
        list.forEach(function (el, i) {
          if (!el || !el.animate) return;
          var from = {}, to = {};
          if (params.opacity) { from.opacity = params.opacity[0]; to.opacity = params.opacity[1]; }
          var tf = [], tt = [];
          if (params.translateY) { tf.push('translateY(' + params.translateY[0] + 'px)'); tt.push('translateY(' + params.translateY[1] + 'px)'); }
          if (params.translateX) { tf.push('translateX(' + params.translateX[0] + 'px)'); tt.push('translateX(' + params.translateX[1] + 'px)'); }
          if (params.scale) { tf.push('scale(' + params.scale[0] + ')'); tt.push('scale(' + params.scale[1] + ')'); }
          if (params.rotate) { tf.push('rotate(' + params.rotate[0] + 'deg)'); tt.push('rotate(' + params.rotate[1] + 'deg)'); }
          if (tf.length) { from.transform = tf.join(' '); to.transform = tt.join(' '); }
          var delay = typeof params.delay === 'function' ? params.delay(el, i) : (params.delay || 0);
          el.animate([from, to], {
            duration: params.duration || 700,
            delay: delay,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            iterations: params.loop ? Infinity : 1,
            direction: params.alternate ? 'alternate' : 'normal',
            fill: 'both'
          });
        });
      }

      var animateFn = animeAnimate || waapiAnimate;
      function staggerDelay(step, base) {
        if (staggerFn) return staggerFn(step, { start: base || 0 });
        return function (el, i) { return (base || 0) + i * step; };
      }

      /* 1. Reveal hero dan banner */
      var heroElements = document.querySelectorAll('.hero-animate');
      if (heroElements.length) {
        heroElements.forEach(function (el) {
          el.style.opacity = '0';
          el.style.transform = 'translateY(20px)';
        });
        animateFn(heroElements, {
          opacity: [0, 1],
          translateY: [20, 0],
          delay: staggerDelay(100, 150),
          duration: 800,
          ease: 'outCubic'
        });
      }

      /* 2. Dekorasi hero melayang + parallax mengikuti kursor */
      var deco = document.querySelectorAll('.hero-cloud, .hero-star, .hero-dot');
      deco.forEach(function (el, i) {
        animateFn(el, {
          translateY: [-6 - i * 2, 6 + i * 2],
          rotate: i % 2 ? [-4, 4] : [0, 0],
          duration: 2600 + i * 450,
          alternate: true,
          loop: true,
          ease: 'inOutSine'
        });
      });
      var hero = document.querySelector('.hero');
      if (hero && finePointer && deco.length) {
        hero.addEventListener('pointermove', function (e) {
          var r = hero.getBoundingClientRect();
          var dx = (e.clientX - r.left) / r.width - 0.5;
          var dy = (e.clientY - r.top) / r.height - 0.5;
          deco.forEach(function (el, i) {
            var depth = 6 + i * 5;
            el.style.translate = (dx * depth) + 'px ' + (dy * depth) + 'px';
          });
        });
        hero.addEventListener('pointerleave', function () {
          deco.forEach(function (el) { el.style.translate = '0px 0px'; });
        });
      }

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

      /* 3. Reveal kartu saat masuk layar */
      if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries, obs) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var cards = entry.target.querySelectorAll('.reveal-card, .product-card, .surface-card');
            if (cards.length && !entry.target.dataset.motionDone) {
              entry.target.dataset.motionDone = '1';
              cards.forEach(function (c) {
                c.style.opacity = '0';
                c.style.transform = 'translateY(18px)';
              });
              animateFn(cards, {
                opacity: [0, 1],
                translateY: [18, 0],
                delay: staggerDelay(70),
                duration: 650,
                ease: 'outCubic'
              });
            }
            obs.unobserve(entry.target);
          });
        }, { threshold: 0.08 });

        document.querySelectorAll('.reveal-section, main section').forEach(function (sec) {
          observer.observe(sec);
        });
      }

      /* 4. Kartu produk miring mengikuti kursor (desktop) */
      if (finePointer) {
        document.addEventListener('pointermove', function (e) {
          var card = e.target.closest ? e.target.closest('.product-card') : null;
          document.querySelectorAll('.product-card.is-tilting').forEach(function (c) {
            if (c !== card) {
              c.classList.remove('is-tilting');
              c.style.transform = '';
            }
          });
          if (!card) return;
          var r = card.getBoundingClientRect();
          var rx = ((e.clientY - r.top) / r.height - 0.5) * -5;
          var ry = ((e.clientX - r.left) / r.width - 0.5) * 5;
          card.classList.add('is-tilting');
          card.style.transform = 'perspective(800px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)';
        });
      }

      /* 5. Tombol utama magnetik (desktop) */
      if (finePointer) {
        document.querySelectorAll('.btn-primary').forEach(function (btn) {
          btn.addEventListener('pointermove', function (e) {
            var r = btn.getBoundingClientRect();
            var dx = (e.clientX - r.left - r.width / 2) * 0.18;
            var dy = (e.clientY - r.top - r.height / 2) * 0.28;
            btn.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
          });
          btn.addEventListener('pointerleave', function () {
            btn.style.translate = '0px 0px';
          });
        });
      }

      /* 6. Titik terbang ke keranjang saat produk ditambah */
      document.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('.btn-add-cart, #dialog-add-btn, #dialog-buy-now-btn') : null;
        if (!btn) return;
        var cartBtn = document.getElementById('header-cart-btn');
        if (!cartBtn) return;
        var from = btn.getBoundingClientRect();
        var to = cartBtn.getBoundingClientRect();
        var dot = document.createElement('span');
        dot.className = 'fly-to-cart-dot';
        dot.setAttribute('aria-hidden', 'true');
        dot.style.left = (from.left + from.width / 2 - 9) + 'px';
        dot.style.top = (from.top + from.height / 2 - 9) + 'px';
        document.body.appendChild(dot);
        var dx = to.left + to.width / 2 - (from.left + from.width / 2);
        var dy = to.top + to.height / 2 - (from.top + from.height / 2);
        if (dot.animate) {
          var anim = dot.animate([
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: 'translate(' + (dx * 0.55) + 'px, ' + (dy - 70) + 'px) scale(0.85)', opacity: 1, offset: 0.55 },
            { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(0.35)', opacity: 0.5 }
          ], { duration: 750, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
          anim.onfinish = function () {
            dot.remove();
            animateFn(cartBtn, { scale: [1.22, 1], duration: 420, ease: 'outBack' });
          };
        } else {
          dot.remove();
        }
      });

      /* 7. Bilah progres gulir + tombol kembali ke atas */
      var progress = document.createElement('div');
      progress.className = 'scroll-progress';
      progress.setAttribute('aria-hidden', 'true');
      document.body.appendChild(progress);

      var toTop = document.createElement('button');
      toTop.type = 'button';
      toTop.className = 'back-to-top';
      toTop.setAttribute('aria-label', 'Kembali ke atas');
      toTop.textContent = '↑';
      toTop.hidden = true;
      document.body.appendChild(toTop);
      toTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      var ticking = false;
      function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          var ratio = max > 0 ? window.scrollY / max : 0;
          progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
          var show = window.scrollY > 600;
          if (show && toTop.hidden) {
            toTop.hidden = false;
            animateFn(toTop, { opacity: [0, 1], translateY: [14, 0], duration: 380, ease: 'outCubic' });
          } else if (!show) {
            toTop.hidden = true;
          }
          ticking = false;
        });
      }
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();

      /* 8. Logo berputar lembut saat disentuh kursor */
      var logo = document.querySelector('.brand-logo, .footer-brand img');
      if (logo && finePointer) {
        logo.addEventListener('pointerenter', function () {
          animateFn(logo, { rotate: [0, 360], duration: 900, ease: 'outCubic' });
        });
      }
    } catch (error) {
      console.info('Motion library skipped or unavailable; rendering static layout.');
    }
  }

  LK.initMotion = initMotion;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      window.setTimeout(initMotion, 60);
    });
  } else {
    window.setTimeout(initMotion, 60);
  }
})(window.LK = window.LK || {});
