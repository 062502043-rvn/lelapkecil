/**
 * Shared Layout Injection for Lelap Kecil
 * Injects a unified, accessible header, slide-in mini cart drawer, and footer into every page.
 * Reads brand, tagline, student metadata, and contact links strictly from LK.config.
 */
(function (LK) {
  'use strict';

  var cartDrawerTriggerEl = null;

  // Tampilkan tautan Instagram hanya bila config.instagram berisi URL.
  function syncInstagramLinks() {
    var url = String((LK.config && LK.config.instagram) || '').trim();
    document.querySelectorAll('[data-instagram-link]').forEach(function (el) {
      if (url) { el.href = url; el.hidden = false; } else { el.hidden = true; }
    });
    document.querySelectorAll('[data-instagram-wrap]').forEach(function (el) {
      el.hidden = !url;
    });
  }
  LK.syncInstagramLinks = syncInstagramLinks;

  // Tampilkan disclaimer fiktif hanya bila config.isFictional bernilai true.
  function syncFictionalNotes() {
    var show = !!(LK.config && LK.config.isFictional);
    document.querySelectorAll('[data-fictional-note]').forEach(function (el) {
      el.hidden = !show;
    });
  }
  LK.syncFictionalNotes = syncFictionalNotes;

  // Video hanya diputar saat pengunjung menekan tombol putar.
  // Bila poster atau berkas video belum ada, tampilkan kartu placeholder.
  function setupVideo(videoId, placeholderId) {
    var video = document.getElementById(videoId);
    var placeholder = document.getElementById(placeholderId);
    if (!video || !placeholder) return;
    function showPlaceholder() {
      video.hidden = true;
      placeholder.hidden = false;
    }
    video.addEventListener('error', showPlaceholder);
    var source = video.querySelector('source');
    if (source) source.addEventListener('error', showPlaceholder);
    var poster = video.getAttribute('poster');
    if (poster) {
      var probe = new Image();
      probe.onerror = showPlaceholder;
      probe.src = poster;
    }
  }
  LK.setupVideo = setupVideo;


  // Logo inline: bulan sabit tertidur dan awan kecil.
  function logoSvg(size) {
    return '<svg class="brand-logo" viewBox="0 0 64 64" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' +
      '<path d="M38 6a24 24 0 1 0 16 40A27 27 0 0 1 38 6z" fill="var(--logo-moon, var(--primary))"/>' +
      '<path d="M20 30c2.5 2 6 2 8.5 0" fill="none" stroke="var(--logo-eye, var(--bg))" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M34 48a8 8 0 0 1 1-15.8A10 10 0 0 1 54 34a7.5 7.5 0 0 1-2 14z" fill="var(--accent)" stroke="var(--primary)" stroke-width="1.5"/>' +
      '</svg>';
  }
  LK.logoSvg = logoSvg;

  function getCurrentPage() {
    var path = window.location.pathname;
    var filename = path.split('/').pop() || 'home.html';
    if (filename === '' || filename === 'index.html') return 'home.html';
    return filename;
  }

  function renderHeader() {
    var headerContainer = document.getElementById('site-header');
    if (!headerContainer) return;

    var config = LK.config;
    var currentPage = getCurrentPage();

    var navItems = [
      { label: 'Beranda', href: 'home.html' },
      { label: 'Katalog', href: 'katalog.html' },
      { label: 'Pesan', href: 'pesan.html' },
      { label: 'Panduan Ukuran', href: 'panduan-ukuran.html' },
      { label: 'Customer Service', href: 'customer-service.html' },
      { label: 'Tentang', href: 'tentang.html' }
    ];

    var desktopNavHtml = navItems.map(function (item) {
      var isCurrent = currentPage === item.href;
      var activeClass = isCurrent ? 'nav-link is-active' : 'nav-link';
      var ariaAttr = isCurrent ? ' aria-current="page"' : '';
      return '<a href="' + item.href + '" class="' + activeClass + '"' + ariaAttr + '>' + item.label + '</a>';
    }).join('\n      ');

    var mobileNavLinksHtml = navItems.map(function (item) {
      var isCurrent = currentPage === item.href;
      var activeClass = isCurrent ? 'mobile-link is-active' : 'mobile-link';
      var ariaAttr = isCurrent ? ' aria-current="page"' : '';
      return '<a href="' + item.href + '" class="' + activeClass + '"' + ariaAttr + '>' + item.label + '</a>';
    }).join('\n        ');

    var isProfileCurrent = currentPage === 'profile.html';

    var skip=document.createElement('a');skip.className='skip-link';skip.href='#main-content';skip.textContent='Lewati ke isi utama';document.body.insertBefore(skip,document.body.firstChild);

    headerContainer.innerHTML =
      '<header class="site-header" id="main-header">' +
        '<div class="header-inner container">' +
          '<a href="home.html" class="brand" aria-label="Lelap Kecil, ke beranda">' +
            logoSvg(40) +
            '<span class="brand-text">' +
              '<span class="brand-title">' + config.brand + '</span>' +
              '<span class="brand-tagline">' + config.tagline + '</span>' +
            '</span>' +
          '</a>' +
          '<nav class="desktop-nav" aria-label="Navigasi Utama">' +
            desktopNavHtml +
          '</nav>' +
          '<div class="header-actions">' +
            '<button type="button" class="header-cart-btn" id="header-cart-btn" aria-label="Buka keranjang belanja" aria-expanded="false" aria-controls="cart-drawer">' +
              '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="9" cy="21" r="1"></circle>' +
                '<circle cx="20" cy="21" r="1"></circle>' +
                '<path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>' +
              '</svg>' +
              '<span class="cart-badge" data-cart-badge hidden>0</span>' +
            '</button>' +
            '<a href="pesan.html" class="btn btn-primary header-cta">' +
              '<span>Pesan Sekarang</span>' +
            '</a>' +
            '<a href="profile.html" class="header-profile' + (isProfileCurrent ? ' is-active' : '') + '" aria-label="Profil Pelanggan"' + (isProfileCurrent ? ' aria-current="page"' : '') + '>' +
              '<svg class="profile-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>' +
                '<circle cx="12" cy="7" r="4"></circle>' +
              '</svg>' +
            '</a>' +
            '<button class="mobile-menu-btn" id="mobile-menu-btn" type="button" aria-label="Buka menu navigasi" aria-expanded="false" aria-controls="mobile-nav">' +
              '<span class="hamburger-bar"></span>' +
              '<span class="hamburger-bar"></span>' +
              '<span class="hamburger-bar"></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<div class="mobile-nav" id="mobile-nav" aria-hidden="true">' +
        '<div class="mobile-nav-backdrop" id="mobile-nav-backdrop" tabindex="-1"></div>' +
        '<div class="mobile-nav-panel" role="dialog" aria-modal="true" aria-label="Menu Navigasi Mobile">' +
          '<div class="mobile-nav-header">' +
            '<div class="brand">' +
              logoSvg(32) +
              '<span class="brand-text">' +
                '<span class="brand-title">' + config.brand + '</span>' +
                '<span class="brand-tagline">' + config.tagline + '</span>' +
              '</span>' +
            '</div>' +
            '<button class="mobile-nav-close" id="mobile-nav-close" type="button" aria-label="Tutup menu navigasi">&times;</button>' +
          '</div>' +
          '<nav class="mobile-nav-links" aria-label="Navigasi Menu Mobile">' +
            mobileNavLinksHtml +
            '<a href="profile.html" class="mobile-link' + (isProfileCurrent ? ' is-active' : '') + '"' + (isProfileCurrent ? ' aria-current="page"' : '') + '>Profil Pelanggan</a>' +
          '</nav>' +
          '<div class="mobile-nav-footer">' +
            '<a href="pesan.html" class="btn btn-primary btn-block">' +
              '<span>Pesan Sekarang</span>' +
              '<span class="cart-badge" data-cart-badge hidden>0</span>' +
            '</a>' +
            '<p class="mobile-nav-hours">' + config.serviceHours + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="cart-drawer" id="cart-drawer" aria-hidden="true">' +
        '<div class="cart-drawer-backdrop" id="cart-drawer-backdrop" tabindex="-1"></div>' +
        '<div class="cart-drawer-panel" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">' +
          '<div class="cart-drawer-header">' +
            '<h2 class="cart-drawer-title" id="cart-drawer-title">Keranjang Belanja</h2>' +
            '<button type="button" class="cart-drawer-close" id="cart-drawer-close" aria-label="Tutup keranjang">&times;</button>' +
          '</div>' +
          '<div class="cart-drawer-body" id="cart-drawer-body">' +
            '<div class="cart-drawer-empty" id="cart-drawer-empty" hidden>' +
              '<p>Keranjang belanja masih kosong.</p>' +
              '<a href="katalog.html" class="btn btn-primary btn-sm">Lihat Katalog</a>' +
            '</div>' +
            '<div class="cart-drawer-list" id="cart-drawer-list"></div>' +
          '</div>' +
          '<div class="cart-drawer-footer" id="cart-drawer-footer" hidden>' +
            '<div class="cart-drawer-subtotal">' +
              '<span>Subtotal</span>' +
              '<span id="cart-drawer-subtotal-val">Rp0</span>' +
            '</div>' +
            '<a href="pesan.html" class="btn btn-primary btn-block" id="cart-drawer-checkout">Lanjut ke Pesanan</a>' +
          '</div>' +
        '</div>' +
      '</div>';

    initHeaderInteractions();
    initCartDrawer();
    updateCartBadges();
    renderCartDrawer();
  }

  function renderCartDrawer() {
    var emptyEl = document.getElementById('cart-drawer-empty');
    var listEl = document.getElementById('cart-drawer-list');
    var footerEl = document.getElementById('cart-drawer-footer');
    var subtotalEl = document.getElementById('cart-drawer-subtotal-val');
    if (!emptyEl || !listEl || !footerEl || !LK.cart) return;

    var items = LK.cart.getItems();
    if (items.length === 0) {
      emptyEl.hidden = false;
      listEl.innerHTML = '';
      footerEl.hidden = true;
      return;
    }

    emptyEl.hidden = true;
    footerEl.hidden = false;
    if (subtotalEl) {
      subtotalEl.textContent = LK.formatPrice(LK.cart.subtotal());
    }

    listEl.innerHTML = items.map(function (item) {
      return (
        '<div class="cart-drawer-item" data-drawer-key="' + item.key + '">' +
          '<img src="' + item.product.image + '" alt="' + item.product.name + '" class="cart-drawer-img" width="64" height="64" onerror="this.onerror=null; this.src=\'' + LK.FALLBACK_SVG + '\';" />' +
          '<div>' +
            '<p class="cart-drawer-item-name">' + item.product.name + '</p>' +
            '<p class="cart-drawer-item-meta">Ukuran ' + item.size + ' | ' + item.colorName + ' | ' + LK.formatPrice(item.product.price) + '</p>' +
            '<div class="cart-drawer-item-controls">' +
              '<div class="cart-drawer-qty">' +
                '<button type="button" data-drawer-minus="' + item.key + '" aria-label="Kurangi jumlah ' + item.product.name + '"' + (item.qty <= 1 ? ' disabled' : '') + '>−</button>' +
                '<span>' + item.qty + '</span>' +
                '<button type="button" data-drawer-plus="' + item.key + '" aria-label="Tambah jumlah ' + item.product.name + '"' + (item.qty >= 20 ? ' disabled' : '') + '>+</button>' +
              '</div>' +
              '<button type="button" class="cart-drawer-remove" data-drawer-remove="' + item.key + '">Hapus</button>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function initCartDrawer() {
    var cartBtn = document.getElementById('header-cart-btn');
    var drawer = document.getElementById('cart-drawer');
    var closeBtn = document.getElementById('cart-drawer-close');
    var backdrop = document.getElementById('cart-drawer-backdrop');
    var listEl = document.getElementById('cart-drawer-list');
    var panel = drawer ? drawer.querySelector('.cart-drawer-panel') : null;

    if (!cartBtn || !drawer || !panel) return;

    function openDrawer() {
      cartDrawerTriggerEl = (document.activeElement && document.activeElement !== document.body)
        ? document.activeElement
        : cartBtn;
      renderCartDrawer();
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      cartBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('nav-locked');
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      cartBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-locked');
      if (cartDrawerTriggerEl && typeof cartDrawerTriggerEl.focus === 'function') {
        cartDrawerTriggerEl.focus();
      } else {
        cartBtn.focus();
      }
      cartDrawerTriggerEl = null;
    }

    LK.openCartDrawer = openDrawer;
    LK.closeCartDrawer = closeDrawer;

    cartBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key === 'Tab') {
        var focusables = Array.prototype.slice.call(
          panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter(function (el) {
          return !el.closest('[hidden]');
        });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    if (listEl) {
      listEl.addEventListener('click', function (e) {
        var minusBtn = e.target.closest('[data-drawer-minus]');
        if (minusBtn) {
          var k1 = minusBtn.dataset.drawerMinus;
          var item1 = LK.cart.getItems().find(function (i) { return i.key === k1; });
          if (item1 && item1.qty > 1) LK.cart.setQty(k1, item1.qty - 1);
          return;
        }

        var plusBtn = e.target.closest('[data-drawer-plus]');
        if (plusBtn) {
          var k2 = plusBtn.dataset.drawerPlus;
          var item2 = LK.cart.getItems().find(function (i) { return i.key === k2; });
          if (item2 && item2.qty < 20) LK.cart.setQty(k2, item2.qty + 1);
          return;
        }

        var remBtn = e.target.closest('[data-drawer-remove]');
        if (remBtn) {
          LK.cart.removeItem(remBtn.dataset.drawerRemove);
        }
      });
    }
  }

  function updateCartBadges() {
    var total = LK.cart ? LK.cart.count() : 0;
    var badges = document.querySelectorAll('[data-cart-badge]');
    badges.forEach(function (badge) {
      if (total > 0) {
        badge.textContent = total > 99 ? '99+' : String(total);
        badge.hidden = false;
      } else {
        badge.textContent = '0';
        badge.hidden = true;
      }
    });
  }

  window.addEventListener('cart:change', function () {
    updateCartBadges();
    renderCartDrawer();
  });

  window.addEventListener('storage', function (e) {
    if (e.key === 'lelap_cart') {
      updateCartBadges();
      renderCartDrawer();
    }
  });

  function initHeaderInteractions() {
    var header = document.getElementById('main-header');
    var menuBtn = document.getElementById('mobile-menu-btn');
    var closeBtn = document.getElementById('mobile-nav-close');
    var backdrop = document.getElementById('mobile-nav-backdrop');
    var mobileNav = document.getElementById('mobile-nav');

    if (!header) return;

    var handleScroll = function () {
      if (window.scrollY > 15) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (menuBtn && mobileNav) {
      var openMenu = function () {
        mobileNav.classList.add('is-open');
        mobileNav.setAttribute('aria-hidden', 'false');
        menuBtn.setAttribute('aria-expanded', 'true');
        document.body.classList.add('nav-locked');
        if (closeBtn) closeBtn.focus();
      };

      var closeMenu = function () {
        mobileNav.classList.remove('is-open');
        mobileNav.setAttribute('aria-hidden', 'true');
        menuBtn.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('nav-locked');
        menuBtn.focus();
      };

      menuBtn.addEventListener('click', function () {
        if (mobileNav.classList.contains('is-open')) {
          closeMenu();
        } else {
          openMenu();
        }
      });

      if (closeBtn) closeBtn.addEventListener('click', closeMenu);
      if (backdrop) backdrop.addEventListener('click', closeMenu);

      var mobileLinks = mobileNav.querySelectorAll('a');
      mobileLinks.forEach(function (link) {
        link.addEventListener('click', closeMenu);
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
          closeMenu();
        }
      });
    }
  }

  function renderFooter() {
    var footerContainer = document.getElementById('site-footer');
    if (!footerContainer) return;

    var config = LK.config;
    var waLink = 'https://wa.me/' + config.whatsapp + '?text=Halo%20' + encodeURIComponent(config.brand) + '%2C%20saya%20ingin%20bertanya%20tentang%20produk.';
    var waDisplay = '+62 ' + String(config.whatsapp).slice(2).replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3');
    var igUrl = String(config.instagram || '').trim();

    footerContainer.innerHTML =
      '<footer class="site-footer">' +
        '<div class="container">' +
          '<div class="footer-card">' +
            '<div class="footer-top">' +
              '<div class="footer-col-brand">' +
                '<a href="home.html" class="footer-brand" aria-label="Lelap Kecil, ke beranda">' +
                  logoSvg(40) +
                  '<span class="footer-title">' + config.brand + '</span>' +
                '</a>' +
                '<p class="footer-desc">' +
                  'Pakaian bayi baru lahir berbahan katun dengan panduan ukuran berdasarkan usia dan panjang badan, serta pilihan paket kado siap kirim.' +
                '</p>' +
                '<p class="footer-ship">Pengiriman dari ' + config.shipFrom + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="footer-grid">' +
              '<div class="footer-col footer-col-links">' +
                '<h3 class="footer-heading">Perusahaan</h3>' +
                '<ul class="footer-links">' +
                  '<li><a href="home.html">Beranda</a></li>' +
                  '<li><a href="katalog.html">Katalog Produk</a></li>' +
                  '<li><a href="pesan.html">Cara Pesan</a></li>' +
                  '<li><a href="panduan-ukuran.html">Panduan Ukuran</a></li>' +
                  '<li><a href="customer-service.html">Customer Service</a></li>' +
                  '<li><a href="tentang.html">Tentang Kami</a></li>' +
                  '<li><a href="profile.html">Profil Pelanggan</a></li>' +
                  '<li><a href="privasi.html">Kebijakan Privasi</a></li>' +
                  '<li><a href="syarat.html">Syarat dan Ketentuan</a></li>' +
                '</ul>' +
              '</div>' +
              '<div class="footer-col">' +
                '<h3 class="footer-heading">Kontak</h3>' +
                '<ul class="footer-contact-list">' +
                  '<li>' +
                    '<span class="footer-contact-label">Pengiriman dari</span>' +
                    '<span class="footer-contact-val">' + config.shipFrom + '</span>' +
                  '</li>' +
                  '<li>' +
                    '<span class="footer-contact-label">WhatsApp</span>' +
                    '<a class="footer-contact-link" href="' + waLink + '" target="_blank" rel="noopener noreferrer">' + waDisplay + '</a>' +
                  '</li>' +
                  '<li>' +
                    '<span class="footer-contact-label">Jam layanan chat</span>' +
                    '<span class="footer-contact-val">' + config.serviceHours + '</span>' +
                  '</li>' +
                '</ul>' +
              '</div>' +
              '<div class="footer-col">' +
                '<h3 class="footer-heading">Ikuti Kami</h3>' +
                '<div class="footer-socials">' +
                  '<a href="' + waLink + '" target="_blank" rel="noopener noreferrer" class="footer-social" aria-label="WhatsApp Lelap Kecil">' +
                    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>' +
                  '</a>' +
                  '<a href="' + (igUrl || '#') + '" target="_blank" rel="noopener noreferrer" class="footer-social" aria-label="Instagram Lelap Kecil" data-instagram-link' + (igUrl ? '' : ' hidden') + '>' +
                    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/></svg>' +
                  '</a>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="footer-bottom">' +
              '<p class="footer-credits">' +
                '&copy; 2026 ' + config.studentName + ' | NIM ' + config.nim + ' | ' + config.brand + ' | Digital Business Capstone Project 2026 | All Rights Reserved' +
              '</p>' +
              '<p class="footer-license-note">' +
                'Foto ilustrasi dari situs foto bebas lisensi: Unsplash (lihat <a href="../assets/CREDITS.md" target="_blank">CREDITS.md</a>).' +
              '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</footer>';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      renderHeader();
      renderFooter();
      syncInstagramLinks();
      syncFictionalNotes();
    });
  } else {
    renderHeader();
    renderFooter();
    syncInstagramLinks();
    syncFictionalNotes();
  }
})(window.LK = window.LK || {});
