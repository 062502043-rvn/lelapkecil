/**
 * Shared Product Card Renderer
 * Used by both Home carousel ("quick-order" mode) and Katalog grid ("catalog" mode).
 */
(function (LK) {
  'use strict';

  var FALLBACK_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 240' width='300' height='240' fill='%23F4EBD9'%3E%3Crect width='300' height='240' fill='%23F4EBD9'/%3E%3Cpath d='M110 80 C110 65 190 65 190 80 L205 110 L180 120 L170 180 L130 180 L120 120 L95 110 Z' fill='%234F6B56' opacity='0.7'/%3E%3Ctext x='50%25' y='85%25' text-anchor='middle' fill='%232B2A28' font-family='sans-serif' font-size='13'%3EGanti dengan foto produk%3C/text%3E%3C/svg%3E";

  /**
   * Render HTML markup for a single product card
   * @param {object} product
   * @param {object} [options]
   * @param {'home'|'catalog'|'complaint'} [options.mode='home']
   * @returns {string}
   */
  function renderProductCard(product, options) {
    var mode = (options && options.mode) || 'home';
    var config = LK.config;
    var categoryLabel = LK.getCategoryLabel(product.category);

    var colorDots = (product.colors || []).map(function (hex, idx) {
      var colorName = (product.colorNames && product.colorNames[idx]) || hex;
      return '<span class="color-dot" style="background-color: ' + hex + ';" title="' + colorName + '"></span>';
    }).join('');

    var actionsHtml = '';
    if (mode === 'complaint') {
      actionsHtml =
        '<div class="product-card-actions">' +
          '<button type="button" class="btn btn-outline btn-sm btn-choose-complaint-product" data-complaint-product-id="' + product.id + '" aria-pressed="false" aria-label="Pilih ' + product.name + ' untuk komplain produk">Pilih Produk</button>' +
        '</div>';
    } else if (mode === 'catalog') {
      actionsHtml =
        '<div class="product-card-actions">' +
          '<button type="button" class="btn btn-outline btn-sm btn-view-detail" data-product-id="' + product.id + '" aria-label="Lihat Detail ' + product.name + '">Lihat Detail</button>' +
          '<button type="button" class="btn btn-primary btn-sm btn-add-cart" data-product-id="' + product.id + '" aria-label="Tambah ' + product.name + ' ke Keranjang">Tambah ke Keranjang</button>' +
        '</div>';
    } else {
      var wa = LK.buildWhatsAppLink(
        'Halo ' + config.brand + ', saya ingin memesan ' + product.name + ' (' + LK.formatPrice(product.price) + '). Apakah produk ini tersedia?'
      );
      actionsHtml =
        '<a href="' + wa.url + '" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm btn-quick-order" aria-label="Pesan Cepat ' + product.name + ' via WhatsApp">Pesan Cepat</a>';
    }

    return (
      '<article class="product-card" data-category="' + product.category + '" id="card-' + product.id + '">' +
        '<div class="product-card-media">' +
          (product.badge ? '<span class="product-badge">' + product.badge + '</span>' : '') +
          '<img src="' + product.image + '" alt="' + product.name + ', ' + categoryLabel + ' ' + config.brand + '" class="product-img" loading="lazy" width="360" height="450" onerror="this.onerror=null; this.src=\'' + FALLBACK_SVG + '\'; this.parentElement.classList.add(\'has-fallback\');" />' +
        '</div>' +
        '<div class="product-card-body">' +
          '<div class="product-meta">' +
            '<span class="product-category">' + categoryLabel + '</span>' +
            '<span class="product-size">' + product.sizeLabel + '</span>' +
          '</div>' +
          '<h3 class="product-name">' + product.name + '</h3>' +
          '<p class="product-desc">' + product.description + '</p>' +
          '<div class="product-footer' + (mode === 'catalog' ? ' is-catalog-footer' : '') + '">' +
            '<div class="product-price-wrap">' +
              '<span class="product-price">' + LK.formatPrice(product.price) + '</span>' +
              '<div class="product-variant-hint">' +
                '<span class="variant-hint-sizes">' + (product.sizes || []).join(' · ') + '</span>' +
                '<div class="product-colors" aria-label="Pilihan warna">' + colorDots + '</div>' +
              '</div>' +
            '</div>' +
            actionsHtml +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  LK.FALLBACK_SVG = FALLBACK_SVG;
  LK.renderProductCard = renderProductCard;
})(window.LK = window.LK || {});
