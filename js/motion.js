/**
 * Animasi Lelap Kecil.
 * Hanya animasi yang disetujui: salinan gambar produk terbang ke ikon
 * keranjang lalu lencana memantul sekali. Animasi lain (kartu produk,
 * dekorasi hero, hasil pencari ukuran, FAQ, pesan kesalahan) memakai CSS.
 * Bila CDN Anime.js tidak terjangkau, animasi terbang memakai Web
 * Animations API bawaan peramban. Semua dimatikan bila
 * prefers-reduced-motion aktif.
 */
(function (LK) {
  'use strict';
  var initialized = false;

  function bounceBadge() {
    document.querySelectorAll('[data-cart-badge]').forEach(function (badge) {
      if (badge.hidden) return;
      badge.classList.remove('badge-bounce');
      void badge.offsetWidth;
      badge.classList.add('badge-bounce');
    });
  }

  function initMotion() {
    if (initialized) return;
    initialized = true;
    var prefersReduced = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    document.addEventListener('click', function (e) {
      var btn = e.target.closest ?
        e.target.closest('.btn-add-cart, #dialog-add-btn, #dialog-buy-now-btn') : null;
      if (!btn) return;
      var cartBtn = document.getElementById('header-cart-btn');
      var card = btn.closest ? btn.closest('.product-card, .product-dialog') : null;
      var img = card ? card.querySelector('img') : null;
      var cartRect = cartBtn ? cartBtn.getBoundingClientRect() : null;
      var cartVisible = !!(cartBtn && cartRect && cartRect.width > 0 &&
        cartRect.bottom > 0 && cartRect.top < window.innerHeight &&
        cartRect.right > 0 && cartRect.left < window.innerWidth);
      if (!cartVisible || !img) {
        window.setTimeout(bounceBadge, 60);
        return;
      }
      var from = img.getBoundingClientRect();
      var w = Math.min(from.width, 120);
      var h = Math.min(from.height, 120);
      var clone = img.cloneNode();
      clone.className = 'fly-to-cart-img';
      clone.removeAttribute('id');
      clone.setAttribute('aria-hidden', 'true');
      clone.style.left = from.left + 'px';
      clone.style.top = from.top + 'px';
      clone.style.width = w + 'px';
      clone.style.height = h + 'px';
      document.body.appendChild(clone);
      var dx = cartRect.left + cartRect.width / 2 - (from.left + w / 2);
      var dy = cartRect.top + cartRect.height / 2 - (from.top + h / 2);
      var finished = false;
      var done = function () {
        if (finished) return;
        finished = true;
        if (clone.parentNode) clone.parentNode.removeChild(clone);
        bounceBadge();
      };
      var animeObj = window.anime;
      if (animeObj && typeof animeObj.animate === 'function') {
        animeObj.animate(clone, {
          translateX: [0, dx], translateY: [0, dy],
          scale: [1, 0.15], opacity: [1, 0.4],
          duration: 500, ease: 'inOutQuad', onComplete: done
        });
        window.setTimeout(done, 700);
      } else if (clone.animate) {
        var wa = clone.animate([
          { transform: 'translate(0, 0) scale(1)', opacity: 1 },
          { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(0.15)', opacity: 0.4 }
        ], { duration: 500, easing: 'cubic-bezier(0.45, 0, 0.55, 1)', fill: 'forwards' });
        wa.onfinish = done;
        wa.oncancel = done;
      } else {
        done();
      }
    }, true);
  }

  LK.initMotion = initMotion;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMotion);
  } else {
    initMotion();
  }
})(window.LK = window.LK || {});
