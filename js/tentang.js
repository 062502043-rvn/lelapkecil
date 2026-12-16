/**
 * Tentang Page Controller for Lelap Kecil
 * Computes price ranges and product counts from LK.products,
 * populates the Ringkasan Bisnis section dynamically.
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

  document.addEventListener('DOMContentLoaded', function () {
    renderRingkasan();
    if (LK.syncInstagramLinks) LK.syncInstagramLinks();
    if (LK.syncFictionalNotes) LK.syncFictionalNotes();
    if (LK.initMotion) LK.initMotion();
  });
})(window.LK = window.LK || {});
