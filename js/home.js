/**
 * Home Page Controller for Lelap Kecil
 * Handles dynamic content population, dynamic service hours badge (Asia/Jakarta),
 * "Pencari Ukuran" interactive widget, Product Carousel, and graceful Anime.js motion.
 */
(function (LK) {
  'use strict';

  function updateServiceStatusBadge() {
    var config = LK.config;
    var badgeEl = document.getElementById('chat-live-badge');
    var textEl = document.getElementById('chat-live-text');
    if (!badgeEl || !textEl) return;

    var openHour = typeof config.serviceOpenHour === 'number' ? config.serviceOpenHour : 8;
    var closeHour = typeof config.serviceCloseHour === 'number' ? config.serviceCloseHour : 20;

    var hour = 12;
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Jakarta',
        hour: 'numeric',
        hour12: false
      }).formatToParts(new Date());
      var hourPart = parts.find(function (p) { return p.type === 'hour'; });
      if (hourPart) {
        hour = parseInt(hourPart.value, 10);
        if (hour === 24) hour = 0;
      }
    } catch (err) {
      hour = new Date().getHours();
    }

    var isOpen = hour >= openHour && hour < closeHour;
    badgeEl.classList.toggle('is-open', isOpen);
    badgeEl.classList.toggle('is-closed', !isOpen);
    textEl.textContent = isOpen ? 'Buka sekarang' : 'Tutup, dibalas pada jam layanan';
  }

  function populateConfigData() {
    var config = LK.config;

    var heroEyebrow = document.getElementById('hero-eyebrow');
    if (heroEyebrow) {
      heroEyebrow.textContent = config.brand.toUpperCase() + ' · ' + config.studentName + ' (' + config.nim + ')';
    }

    var chatHours = document.getElementById('chat-service-hours');
    if (chatHours) {
      chatHours.textContent = config.serviceHours;
    }

    updateServiceStatusBadge();

    var chatWaBtn = document.getElementById('chat-card-btn');
    if (chatWaBtn) {
      var waChat = LK.buildWhatsAppLink('Halo ' + config.brand + ', saya ingin konsultasi mengenai pakaian bayi.');
      chatWaBtn.href = waChat.url;
    }

    var contactHours = document.getElementById('contact-hours-val');
    if (contactHours) contactHours.textContent = config.serviceHours;

    var contactShipFrom = document.getElementById('contact-ship-val');
    if (contactShipFrom) contactShipFrom.textContent = config.shipFrom;

    var contactWaBtn = document.getElementById('contact-wa-btn');
    if (contactWaBtn) {
      var waContact = LK.buildWhatsAppLink('Halo ' + config.brand + ', saya ingin bertanya seputar produk dan pemesanan.');
      contactWaBtn.href = waContact.url;
    }

    var contactIgBtn = document.getElementById('contact-ig-btn');
    if (contactIgBtn) contactIgBtn.href = config.instagram;
  }

  function initSizeFinder() {
    var ageButtons = document.querySelectorAll('.size-finder-btn');
    var resultCard = document.getElementById('size-finder-result');
    var sizeBadge = document.getElementById('size-result-badge');
    var sizeHeight = document.getElementById('size-result-height');
    var sizeDesc = document.getElementById('size-result-desc');
    var sizeLink = document.getElementById('size-result-link');

    if (!ageButtons.length || !resultCard) return;

    function updateSize(ageKey) {
      var data = LK.getSizeInfo(ageKey);
      if (!data) return;

      ageButtons.forEach(function (btn) {
        var isSelected = btn.dataset.age === ageKey;
        btn.classList.toggle('is-selected', isSelected);
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });

      if (sizeBadge) sizeBadge.textContent = data.label;
      if (sizeHeight) sizeHeight.textContent = 'Rentang tinggi badan: ' + data.heightRange;
      if (sizeDesc) sizeDesc.textContent = data.description;
      if (sizeLink) {
        sizeLink.href = 'katalog.html?ukuran=' + data.code;
        sizeLink.textContent = 'Lihat Katalog ' + data.code + ' →';
      }
    }

    ageButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateSize(btn.dataset.age);
      });
    });

    updateSize('0-3');
  }

  function initFavoritesCarousel() {
    var carouselTrack = document.getElementById('favorites-carousel');
    var prevBtn = document.getElementById('carousel-prev-btn');
    var nextBtn = document.getElementById('carousel-next-btn');
    var countBadge = document.getElementById('carousel-count');
    var filterChips = document.querySelectorAll('.filter-chip');

    if (!carouselTrack) return;

    function renderCards(category) {
      var products = LK.products;
      var filtered = category === 'semua'
        ? products
        : products.filter(function (p) { return p.category === category; });

      if (countBadge) {
        countBadge.textContent = filtered.length;
      }

      carouselTrack.innerHTML = filtered
        .map(function (p) { return LK.renderProductCard(p, { mode: 'home' }); })
        .join('');

      carouselTrack.scrollTo({ left: 0, behavior: 'smooth' });
      updateNavButtons();
    }

    function updateNavButtons() {
      if (!prevBtn || !nextBtn) return;
      var scrollLeft = carouselTrack.scrollLeft;
      var maxScroll = carouselTrack.scrollWidth - carouselTrack.clientWidth - 5;

      prevBtn.disabled = scrollLeft <= 5;
      nextBtn.disabled = scrollLeft >= maxScroll;
    }

    carouselTrack.addEventListener('scroll', updateNavButtons, { passive: true });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        var card = carouselTrack.querySelector('.product-card');
        var cardWidth = card ? card.offsetWidth : 300;
        carouselTrack.scrollBy({ left: -(cardWidth + 20), behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        var card = carouselTrack.querySelector('.product-card');
        var cardWidth = card ? card.offsetWidth : 300;
        carouselTrack.scrollBy({ left: cardWidth + 20, behavior: 'smooth' });
      });
    }

    carouselTrack.addEventListener('keydown', function (e) {
      var card = carouselTrack.querySelector('.product-card');
      var cardWidth = card ? card.offsetWidth : 300;
      if (e.key === 'ArrowLeft') {
        carouselTrack.scrollBy({ left: -(cardWidth + 20), behavior: 'smooth' });
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        carouselTrack.scrollBy({ left: cardWidth + 20, behavior: 'smooth' });
        e.preventDefault();
      }
    });

    var isDown = false;
    var startX;
    var scrollStart;
    var hasDragged = false;

    carouselTrack.addEventListener('mousedown', function (e) {
      isDown = true;
      hasDragged = false;
      carouselTrack.classList.add('is-dragging');
      startX = e.pageX - carouselTrack.offsetLeft;
      scrollStart = carouselTrack.scrollLeft;
    });

    window.addEventListener('mouseup', function () {
      if (!isDown) return;
      isDown = false;
      carouselTrack.classList.remove('is-dragging');
    });

    carouselTrack.addEventListener('mousemove', function (e) {
      if (!isDown) return;
      e.preventDefault();
      var x = e.pageX - carouselTrack.offsetLeft;
      var walk = (x - startX) * 1.5;
      if (Math.abs(walk) > 5) {
        hasDragged = true;
      }
      carouselTrack.scrollLeft = scrollStart - walk;
    });

    carouselTrack.addEventListener('click', function (e) {
      if (hasDragged) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    filterChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var cat = chip.dataset.category;
        filterChips.forEach(function (c) {
          var isCurrent = c === chip;
          c.classList.toggle('is-active', isCurrent);
          c.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
        });
        renderCards(cat);
      });
    });

    renderCards('semua');
  }

  function initTryOnVideos() {
    var grid = document.getElementById('video-tryon-grid');
    if (!grid || !LK.videos || !LK.mountVideoPlayer) return;

    grid.innerHTML = LK.videos.slice(0, 6).map(function (v) {
      return (
        '<article class="video-card reveal-card">' +
          '<div class="video-card-media" id="slot-' + v.id + '"></div>' +
          '<div class="video-card-body">' +
            '<h3 class="video-card-title">' + v.title + '</h3>' +
            '<a href="katalog.html?produk=' + v.productId + '" class="video-card-link">Lihat produk &rarr;</a>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    LK.videos.slice(0, 6).forEach(function (v) {
      var slot = document.getElementById('slot-' + v.id);
      if (slot) LK.mountVideoPlayer(slot, v);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    populateConfigData();
    initSizeFinder();
    initFavoritesCarousel();
    initTryOnVideos();
    if (LK.initMotion) LK.initMotion();
  });
})(window.LK = window.LK || {});
