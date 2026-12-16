/**
 * Tentang Page Controller for Lelap Kecil
 * Menghitung kisaran harga dan jumlah produk dari LK.products, mengisi
 * ringkasan bisnis, kartu usia dari LK.sizeTable, dan teks proyek capstone.
 */
(function (LK) {
  'use strict';

  function computePriceRange(category) {
    var subset = LK.products.filter(function (p) { return p.category === category; });
    if (!subset.length) return null;
    var prices = subset.map(function (p) { return p.price; });
    return {
      min: Math.min.apply(null, prices),
      max: Math.max.apply(null, prices),
      count: subset.length
    };
  }

  function renderRingkasan() {
    var formatPrice = LK.formatPrice;
    var getCategoryLabel = LK.getCategoryLabel;
    var config = LK.config;

    var hargaEl = document.getElementById('ringkasan-harga');
    if (hargaEl) {
      var pakaian = computePriceRange('pakaian');
      var aksesori = computePriceRange('aksesori');
      var paket = computePriceRange('paket');

      var lines = [];
      if (pakaian) lines.push('Pakaian: ' + formatPrice(pakaian.min) + ' sampai ' + formatPrice(pakaian.max));
      if (aksesori) lines.push('Aksesori: ' + formatPrice(aksesori.min) + ' sampai ' + formatPrice(aksesori.max));
      if (paket) lines.push('Paket kado: ' + formatPrice(paket.min) + ' sampai ' + formatPrice(paket.max));

      hargaEl.innerHTML =
        '<span class="meta-list-label" style="display:block; margin-bottom: 6px;">Kisaran Harga</span>' +
        '<ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 4px;">' +
          lines.map(function (l) { return '<li style="font-size: 0.93rem; color: var(--color-ink);">' + l + '</li>'; }).join('') +
        '</ul>';
    }

    var produkEl = document.getElementById('ringkasan-produk');
    if (produkEl) {
      var categories = ['pakaian', 'aksesori', 'paket'];
      var counts = categories.map(function (cat) {
        var c = LK.products.filter(function (p) { return p.category === cat; }).length;
        return c + ' ' + getCategoryLabel(cat).toLowerCase();
      });

      produkEl.innerHTML =
        '<span class="meta-list-label" style="display:block; margin-bottom: 6px;">Produk dan Layanan</span>' +
        '<p style="font-size: 0.95rem; color: var(--color-ink); line-height: 1.6;">' + counts.join(', ') + ', pemesanan melalui WhatsApp.</p>';
    }

    var kanalEl = document.getElementById('ringkasan-kanal');
    if (kanalEl) {
      kanalEl.innerHTML =
        '<span class="meta-list-label" style="display:block; margin-bottom: 6px;">Kanal Penjualan</span>' +
        '<ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 6px;">' +
          '<li>' +
            '<a href="https://wa.me/' + String(config.whatsapp || '').replace(/\D/g, '') + '" target="_blank" rel="noopener noreferrer" style="color: var(--color-primary); text-decoration: underline; font-size: 0.93rem;">WhatsApp</a>' +
          '</li>' +
          (String(config.instagram || '').trim()
            ? '<li><a href="' + config.instagram + '" target="_blank" rel="noopener noreferrer" data-instagram-link style="color: var(--color-primary); text-decoration: underline; font-size: 0.93rem;">Instagram</a></li>'
            : '') +
        '</ul>';
    }
  }


  function renderAgeCards() {
    var wrap = document.getElementById('age-cards');
    if (!wrap || !Array.isArray(LK.sizeTable)) return;
    wrap.innerHTML = LK.sizeTable.map(function (s) {
      return (
        '<div class="surface-card age-card">' +
          '<span class="step-badge" aria-hidden="true">' + s.code + '</span>' +
          '<h3 style="font-size: 1.05rem; margin-bottom: 6px;">' + s.label + '</h3>' +
          '<p style="font-size: 0.95rem; color: var(--color-ink); font-weight: 600;">Usia ' + s.ageLabel + '</p>' +
          '<p style="font-size: 0.9rem; color: var(--color-muted); line-height: 1.6;">Panjang badan ' + s.heightRange + '. ' + s.description + '</p>' +
        '</div>'
      );
    }).join('');
  }

  function renderCapstone() {
    var el = document.getElementById('capstone-text');
    if (!el) return;
    var c = LK.config;
    el.textContent =
      'Proyek capstone ini membangun situs e-commerce dari awal menggunakan HTML, CSS, dan JavaScript. ' +
      'Situs diterbitkan dan dapat diakses secara online sehingga dapat dibuka dari mana saja. ' +
      'Proyek ini dibuat untuk mata kuliah ' + c.course + ' pada program studi ' + c.program + ', ' + c.university + '. ' +
      'Dosen pengampu mata kuliah ini adalah ' + c.lecturer;
  }

  function setupIbuBayi() {
    var foto = document.getElementById('ibu-bayi-foto');
    var ilustrasi = document.getElementById('ibu-bayi-ilustrasi');
    var caption = document.getElementById('ibu-bayi-caption');
    if (!foto || !ilustrasi) return;
    var probe = new Image();
    probe.onload = function () {
      foto.src = probe.src;
      foto.hidden = false;
      ilustrasi.hidden = true;
      if (caption) caption.textContent = 'Ibu menggendong bayi.';
    };
    probe.onerror = function () {
      foto.hidden = true;
      ilustrasi.hidden = false;
    };
    probe.src = foto.getAttribute('data-src');
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderRingkasan();
    renderAgeCards();
    renderCapstone();
    setupIbuBayi();
    if (LK.setupVideo) LK.setupVideo('video-produksi', 'video-produksi-placeholder');
    if (LK.syncInstagramLinks) LK.syncInstagramLinks();
    if (LK.syncFictionalNotes) LK.syncFictionalNotes();
    if (LK.initMotion) LK.initMotion();
  });
})(window.LK = window.LK || {});
