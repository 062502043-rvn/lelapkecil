/**
 * Catalog Page Controller for Lelap Kecil
 * Manages search, category & size filters, sorting, URL query synchronization,
 * product detail <dialog> modal, and adding items to the order cart.
 */
(function (LK) {
  'use strict';

  var state = {
    search: '',
    category: 'semua',
    size: 'semua',
    sort: 'rekomendasi'
  };

  var toastTimer = null;
  var lastTriggerEl = null;

  var activeProduct = null;
  var selectedSize = '';
  var selectedColorIndex = 0;
  var selectedQty = 1;

  function readQueryParams() {
    var params = new URLSearchParams(window.location.search);
    var cat = params.get('kategori');
    var size = params.get('ukuran');
    var q = params.get('q');
    var sort = params.get('urut');
    var prodId = params.get('produk');

    if (cat && ['semua', 'pakaian', 'aksesori', 'paket'].indexOf(cat) !== -1) {
      state.category = cat;
    }
    if (size && ['semua', 'NB', 'S', 'M', 'All size'].indexOf(size) !== -1) {
      state.size = size;
    }
    if (q) {
      state.search = q;
    }
    if (sort && ['rekomendasi', 'harga-asc', 'harga-desc', 'nama-asc'].indexOf(sort) !== -1) {
      state.sort = sort;
    }

    return prodId;
  }

  function syncQueryParams() {
    var params = new URLSearchParams();
    if (state.category !== 'semua') params.set('kategori', state.category);
    if (state.size !== 'semua') params.set('ukuran', state.size);
    if (state.search.trim()) params.set('q', state.search.trim());
    if (state.sort !== 'rekomendasi') params.set('urut', state.sort);

    var qs = params.toString();
    var nextUrl = qs ? (window.location.pathname + '?' + qs) : window.location.pathname;
    try {
      window.history.replaceState(null, '', nextUrl);
    } catch (err) {
      // Ignore history errors on restricted file:// origins
    }
  }

  function getFilteredProducts() {
    var query = state.search.trim().toLowerCase();
    var list = LK.products.filter(function (p) {
      if (state.category !== 'semua' && p.category !== state.category) {
        return false;
      }
      if (state.size !== 'semua' && (p.sizes || []).indexOf(state.size) === -1) {
        return false;
      }
      if (query) {
        var hay = (p.name + ' ' + p.description + ' ' + (p.material || '')).toLowerCase();
        if (hay.indexOf(query) === -1) return false;
      }
      return true;
    });

    if (state.sort === 'harga-asc') {
      list = list.slice().sort(function (a, b) { return a.price - b.price; });
    } else if (state.sort === 'harga-desc') {
      list = list.slice().sort(function (a, b) { return b.price - a.price; });
    } else if (state.sort === 'nama-asc') {
      list = list.slice().sort(function (a, b) { return a.name.localeCompare(b.name, 'id'); });
    }

    return list;
  }

  function syncControlsUI() {
    var searchInput = document.getElementById('catalog-search');
    var sortSelect = document.getElementById('catalog-sort');

    if (searchInput && searchInput.value !== state.search) {
      searchInput.value = state.search;
    }
    if (sortSelect) {
      sortSelect.value = state.sort;
    }

    document.querySelectorAll('[data-filter-cat]').forEach(function (btn) {
      var active = btn.dataset.filterCat === state.category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    document.querySelectorAll('[data-filter-size]').forEach(function (btn) {
      var active = btn.dataset.filterSize === state.size;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function renderCatalog() {
    var grid = document.getElementById('catalog-grid');
    var countEl = document.getElementById('catalog-count');
    var emptyEl = document.getElementById('catalog-empty');
    if (!grid) return;

    var filtered = getFilteredProducts();

    if (countEl) {
      countEl.textContent = 'Menampilkan ' + filtered.length + ' dari ' + LK.products.length + ' produk';
    }

    if (filtered.length === 0) {
      grid.innerHTML = '';
      grid.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
    } else {
      grid.hidden = false;
      if (emptyEl) emptyEl.hidden = true;
      grid.innerHTML = filtered
        .map(function (p) { return LK.renderProductCard(p, { mode: 'catalog' }); })
        .join('');
    }
  }

  function showToast() {
    var toast = document.getElementById('catalog-toast');
    if (!toast) return;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 4500);
  }

  function updateDialogVariants() {
    if (!activeProduct) return;

    document.querySelectorAll('#dialog-sizes .variant-btn').forEach(function (btn) {
      var isSel = btn.dataset.size === selectedSize;
      btn.classList.toggle('is-selected', isSel);
      btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    });

    document.querySelectorAll('#dialog-colors .variant-btn').forEach(function (btn) {
      var isSel = Number(btn.dataset.colorIndex) === selectedColorIndex;
      btn.classList.toggle('is-selected', isSel);
      btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    });

    var colorName = (activeProduct.colorNames && activeProduct.colorNames[selectedColorIndex]) || 'Standar';
    var colorLabelEl = document.getElementById('dialog-color-name');
    if (colorLabelEl) colorLabelEl.textContent = colorName;

    var qtyValEl = document.getElementById('dialog-qty-val');
    var minusBtn = document.getElementById('dialog-qty-minus');
    var plusBtn = document.getElementById('dialog-qty-plus');
    if (qtyValEl) qtyValEl.textContent = String(selectedQty);
    if (minusBtn) minusBtn.disabled = selectedQty <= 1;
    if (plusBtn) plusBtn.disabled = selectedQty >= 20;

    var waBtn = document.getElementById('dialog-wa-btn');
    if (waBtn) {
      var total = activeProduct.price * selectedQty;
      var msg = 'Halo ' + LK.config.brand + ', saya ingin memesan ' + activeProduct.name +
        ' | Ukuran ' + selectedSize + ' | Warna ' + colorName +
        ' | Jumlah ' + selectedQty + ' (' + LK.formatPrice(total) + '). Apakah produk ini tersedia?';
      var wa = LK.buildWhatsAppLink(msg);
      waBtn.href = wa.url;
    }
  }

  function openProductDialog(productId, triggerEl) {
    if (triggerEl === undefined) triggerEl = null;
    var product = LK.products.find(function (p) { return p.id === productId; });
    var dialog = document.getElementById('product-dialog');
    if (!product || !dialog) return;

    lastTriggerEl = triggerEl;
    activeProduct = product;
    selectedSize = (product.sizes && product.sizes[0]) || 'All size';
    selectedColorIndex = 0;
    selectedQty = 1;

    var imgEl = document.getElementById('dialog-img');
    if (imgEl) {
      imgEl.src = product.image;
      imgEl.alt = product.name + ', ' + LK.getCategoryLabel(product.category) + ' ' + LK.config.brand;
      imgEl.onerror = function () {
        imgEl.onerror = null;
        imgEl.src = LK.FALLBACK_SVG;
      };
    }

    document.getElementById('dialog-category').textContent = LK.getCategoryLabel(product.category);
    document.getElementById('dialog-product-title').textContent = product.name;
    document.getElementById('dialog-price').textContent = LK.formatPrice(product.price);
    document.getElementById('dialog-desc').textContent = product.description;
    document.getElementById('dialog-material').textContent = product.material || '-';
    document.getElementById('dialog-care').textContent = product.care || '-';

    var detailsList = document.getElementById('dialog-details');
    detailsList.innerHTML = (product.details || []).map(function (d) { return '<li>' + d + '</li>'; }).join('');

    var sizesContainer = document.getElementById('dialog-sizes');
    sizesContainer.innerHTML = (product.sizes || ['All size']).map(function (sz) {
      var info = LK.getSizeInfo(sz);
      var extra = info ? ' (' + info.ageLabel + ', ' + info.heightRange + ')' : '';
      return '<button type="button" class="variant-btn" data-size="' + sz + '" aria-pressed="false">' + sz + extra + '</button>';
    }).join('');

    var colorsContainer = document.getElementById('dialog-colors');
    colorsContainer.innerHTML = (product.colors || []).map(function (hex, idx) {
      var name = (product.colorNames && product.colorNames[idx]) || hex;
      return (
        '<button type="button" class="variant-btn" data-color-index="' + idx + '" aria-pressed="false">' +
          '<span class="swatch-circle" style="background-color: ' + hex + ';"></span>' +
          '<span>' + name + '</span>' +
        '</button>'
      );
    }).join('');

    var videoWrap = document.getElementById('dialog-video-wrap');
    var videoSlot = document.getElementById('dialog-video-slot');
    if (videoWrap && videoSlot) {
      var videoItem = LK.getVideoForProduct ? LK.getVideoForProduct(product.id) : null;
      if (videoItem && LK.mountVideoPlayer) {
        videoWrap.hidden = false;
        LK.mountVideoPlayer(videoSlot, videoItem);
      } else {
        videoWrap.hidden = true;
        videoSlot.innerHTML = '';
      }
    }

    updateDialogVariants();

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', 'true');
    }
  }

  function resetFilters() {
    state.search = '';
    state.category = 'semua';
    state.size = 'semua';
    state.sort = 'rekomendasi';
    syncControlsUI();
    syncQueryParams();
    renderCatalog();
  }

  function bindEvents() {
    var searchInput = document.getElementById('catalog-search');
    var sortSelect = document.getElementById('catalog-sort');
    var resetBtn = document.getElementById('catalog-reset-btn');
    var emptyResetBtn = document.getElementById('catalog-empty-reset');
    var grid = document.getElementById('catalog-grid');
    var dialog = document.getElementById('product-dialog');
    var closeBtn = document.getElementById('dialog-close-btn');

    var debounceTimer = null;
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () {
          state.search = searchInput.value;
          syncQueryParams();
          renderCatalog();
        }, 200);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sort = sortSelect.value;
        syncQueryParams();
        renderCatalog();
      });
    }

    document.querySelectorAll('[data-filter-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.category = btn.dataset.filterCat;
        syncControlsUI();
        syncQueryParams();
        renderCatalog();
      });
    });

    document.querySelectorAll('[data-filter-size]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.size = btn.dataset.filterSize;
        syncControlsUI();
        syncQueryParams();
        renderCatalog();
      });
    });

    if (resetBtn) resetBtn.addEventListener('click', resetFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);

    if (grid) {
      grid.addEventListener('click', function (e) {
        var detailBtn = e.target.closest('.btn-view-detail');
        if (detailBtn) {
          openProductDialog(detailBtn.dataset.productId, detailBtn);
          return;
        }

        var addBtn = e.target.closest('.btn-add-cart');
        if (addBtn) {
          var product = LK.products.find(function (p) { return p.id === addBtn.dataset.productId; });
          if (product) {
            var hasVariants = (product.sizes && product.sizes.length > 1) || (product.colors && product.colors.length > 1);
            if (hasVariants) {
              openProductDialog(product.id, addBtn);
            } else {
              LK.cart.addItem(product.id, product.sizes[0] || 'All size', 0, 1);
              showToast();
            }
          }
        }
      });
    }

    if (dialog) {
      if (closeBtn) {
        closeBtn.addEventListener('click', function () { dialog.close(); });
      }

      dialog.addEventListener('click', function (e) {
        if (e.target === dialog) {
          dialog.close();
        }
      });

      dialog.addEventListener('close', function () {
        if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
          lastTriggerEl.focus();
        }
        lastTriggerEl = null;
      });

      dialog.addEventListener('click', function (e) {
        var sizeBtn = e.target.closest('[data-size]');
        if (sizeBtn) {
          selectedSize = sizeBtn.dataset.size;
          var videoWrap = document.getElementById('dialog-video-wrap');
    var videoSlot = document.getElementById('dialog-video-slot');
    if (videoWrap && videoSlot) {
      var videoItem = LK.getVideoForProduct ? LK.getVideoForProduct(product.id) : null;
      if (videoItem && LK.mountVideoPlayer) {
        videoWrap.hidden = false;
        LK.mountVideoPlayer(videoSlot, videoItem);
      } else {
        videoWrap.hidden = true;
        videoSlot.innerHTML = '';
      }
    }

    updateDialogVariants();
          return;
        }

        var colorBtn = e.target.closest('[data-color-index]');
        if (colorBtn) {
          selectedColorIndex = Number(colorBtn.dataset.colorIndex);
          var videoWrap = document.getElementById('dialog-video-wrap');
    var videoSlot = document.getElementById('dialog-video-slot');
    if (videoWrap && videoSlot) {
      var videoItem = LK.getVideoForProduct ? LK.getVideoForProduct(product.id) : null;
      if (videoItem && LK.mountVideoPlayer) {
        videoWrap.hidden = false;
        LK.mountVideoPlayer(videoSlot, videoItem);
      } else {
        videoWrap.hidden = true;
        videoSlot.innerHTML = '';
      }
    }

    updateDialogVariants();
        }
      });

      var minusBtn = document.getElementById('dialog-qty-minus');
      if (minusBtn) {
        minusBtn.addEventListener('click', function () {
          if (selectedQty > 1) {
            selectedQty -= 1;
            var videoWrap = document.getElementById('dialog-video-wrap');
    var videoSlot = document.getElementById('dialog-video-slot');
    if (videoWrap && videoSlot) {
      var videoItem = LK.getVideoForProduct ? LK.getVideoForProduct(product.id) : null;
      if (videoItem && LK.mountVideoPlayer) {
        videoWrap.hidden = false;
        LK.mountVideoPlayer(videoSlot, videoItem);
      } else {
        videoWrap.hidden = true;
        videoSlot.innerHTML = '';
      }
    }

    updateDialogVariants();
          }
        });
      }

      var plusBtn = document.getElementById('dialog-qty-plus');
      if (plusBtn) {
        plusBtn.addEventListener('click', function () {
          if (selectedQty < 20) {
            selectedQty += 1;
            var videoWrap = document.getElementById('dialog-video-wrap');
    var videoSlot = document.getElementById('dialog-video-slot');
    if (videoWrap && videoSlot) {
      var videoItem = LK.getVideoForProduct ? LK.getVideoForProduct(product.id) : null;
      if (videoItem && LK.mountVideoPlayer) {
        videoWrap.hidden = false;
        LK.mountVideoPlayer(videoSlot, videoItem);
      } else {
        videoWrap.hidden = true;
        videoSlot.innerHTML = '';
      }
    }

    updateDialogVariants();
          }
        });
      }

      var addBtn = document.getElementById('dialog-add-btn');
      if (addBtn) {
        addBtn.addEventListener('click', function () {
          if (!activeProduct) return;
          LK.cart.addItem(activeProduct.id, selectedSize, selectedColorIndex, selectedQty);
          dialog.close();
          showToast();
        });
      }

      var buyNowBtn = document.getElementById('dialog-buy-now-btn');
      if (buyNowBtn) {
        buyNowBtn.addEventListener('click', function () {
          if (!activeProduct) return;
          LK.cart.addItem(activeProduct.id, selectedSize, selectedColorIndex, selectedQty);
          dialog.close();
          window.location.href = 'pesan.html';
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var initialProductId = readQueryParams();
    syncControlsUI();
    renderCatalog();
    bindEvents();
    if (LK.initMotion) LK.initMotion();

    if (initialProductId) {
      openProductDialog(initialProductId, null);
    }
  });
})(window.LK = window.LK || {});
