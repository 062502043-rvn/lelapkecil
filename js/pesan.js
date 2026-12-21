/**
 * Order Page Controller for Lelap Kecil
 * Manages the shopping cart list, variant switching (merge on collision),
 * recipient form with draft persistence in localStorage, accessible validation,
 * WhatsApp link builder, URL length guard, and clipboard copy.
 *
 * Note: Shipping options (Reguler, Hemat, Same Day) and payment methods
 * (Transfer bank, Dompet digital, QRIS) are sample operational policies for this academic project.
 */
(function (LK) {
  'use strict';

  var DRAFT_STORAGE_KEY = 'lelap_order_draft';

  var toastTimer = null;
  var orderCode = (function () {
    var d = new Date();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return 'LK-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + rand;
  })();
  var confirmClearPending = false;
  var confirmClearTimer = null;

  function showToast(msg) {
    var toast = document.getElementById('pesan-toast');
    var textEl = document.getElementById('pesan-toast-msg');
    if (!toast || !textEl) return;
    textEl.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 3500);
  }

  function syncGiftCardVisibility() {
    var toggle = document.getElementById('gift-card-toggle');
    var wrap = document.getElementById('gift-card-wrap');
    if (toggle && wrap) {
      wrap.hidden = !toggle.checked;
    }
  }

  function updateGiftCardCounter() {
    var textarea = document.getElementById('gift-card-text');
    var counter = document.getElementById('gift-card-counter');
    if (textarea && counter) {
      counter.textContent = textarea.value.length + ' / 120 karakter';
    }
  }

  function loadFormDraft() {
    try {
      var raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      var draft = JSON.parse(raw);
      if (!draft || typeof draft !== 'object') return;

      var setVal = function (id, val) {
        var el = document.getElementById(id);
        if (el && typeof val === 'string') el.value = val;
      };

      setVal('receiver-name', draft.name);
      setVal('receiver-city', draft.city);
      setVal('receiver-phone', draft.phone);
      setVal('receiver-postal', draft.postal);
      setVal('receiver-address', draft.address);
      setVal('shipping-method', draft.shipping);
      setVal('payment-method', draft.payment);
      setVal('gift-card-text', draft.giftCardText);
      setVal('order-notes', draft.notes);

      var giftToggle = document.getElementById('gift-card-toggle');
      if (giftToggle) {
        giftToggle.checked = Boolean(draft.useGiftCard);
        syncGiftCardVisibility();
      }
      updateGiftCardCounter();
    } catch (err) {
      // Ignore storage errors
    }
  }

  // Fill empty checkout fields from the locally saved customer profile.
  function loadProfilePrefill() {
    try {
      var raw = window.localStorage.getItem('lelap_customer_profile');
      if (!raw) return;
      var profile = JSON.parse(raw);
      if (!profile || typeof profile !== 'object') return;

      var fillIfEmpty = function (id, val) {
        var el = document.getElementById(id);
        if (el && !el.value && typeof val === 'string' && val.trim()) el.value = val.trim();
      };

      var addressParts = [profile.address, profile.district, profile.province, profile.landmark]
        .filter(function (part) { return typeof part === 'string' && part.trim(); });

      fillIfEmpty('receiver-name', profile.fullName);
      fillIfEmpty('receiver-city', profile.city);
      fillIfEmpty('receiver-phone', profile.whatsapp);
      fillIfEmpty('receiver-postal', profile.postal);
      fillIfEmpty('receiver-address', addressParts.join(', '));
    } catch (err) {
      // Ignore storage errors
    }
  }

  function saveFormDraft() {
    var draft = {
      name: (document.getElementById('receiver-name') || {}).value || '',
      city: (document.getElementById('receiver-city') || {}).value || '',
      phone: (document.getElementById('receiver-phone') || {}).value || '',
      postal: (document.getElementById('receiver-postal') || {}).value || '',
      address: (document.getElementById('receiver-address') || {}).value || '',
      shipping: (document.getElementById('shipping-method') || {}).value || 'Reguler',
      payment: (document.getElementById('payment-method') || {}).value || 'Transfer bank',
      useGiftCard: Boolean((document.getElementById('gift-card-toggle') || {}).checked),
      giftCardText: (document.getElementById('gift-card-text') || {}).value || '',
      notes: (document.getElementById('order-notes') || {}).value || ''
    };
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    } catch (err) {
      // Ignore storage errors
    }
  }

  function buildOrderMessage() {
    var items = LK.cart.getItems();
    var formatPrice = LK.formatPrice;
    var name = ((document.getElementById('receiver-name') || {}).value || '').trim() || '-';
    var city = ((document.getElementById('receiver-city') || {}).value || '').trim() || '-';
    var phone = ((document.getElementById('receiver-phone') || {}).value || '').trim() || '-';
    var postal = ((document.getElementById('receiver-postal') || {}).value || '').trim() || '-';
    var address = ((document.getElementById('receiver-address') || {}).value || '').trim() || '-';
    var shipping = (document.getElementById('shipping-method') || {}).value || 'Reguler';
    var payment = (document.getElementById('payment-method') || {}).value || 'Transfer bank';
    var useGift = Boolean((document.getElementById('gift-card-toggle') || {}).checked);
    var giftText = useGift
      ? (((document.getElementById('gift-card-text') || {}).value || '').trim() || 'Ya (pesan belum diisi)')
      : 'Tidak';
    var notes = ((document.getElementById('order-notes') || {}).value || '').trim() || '-';

    var lines = ['Halo ' + LK.config.brand + ', saya ingin memesan:', 'Kode pesanan: ' + orderCode];

    if (items.length === 0) {
      lines.push('(Belum ada produk di keranjang)');
    } else {
      items.forEach(function (item, index) {
        lines.push(
          (index + 1) + '. ' + item.product.name + ' | Ukuran ' + item.size +
          ' | Warna ' + item.colorName + ' | ' + item.qty + ' x ' +
          formatPrice(item.product.price) + ' = ' + formatPrice(item.lineTotal)
        );
      });
    }

    lines.push('Subtotal produk: ' + formatPrice(LK.cart.subtotal()));
    lines.push('Ongkos kirim dihitung terpisah.');
    lines.push('');
    lines.push('Data penerima:');
    lines.push('Nama: ' + name);
    lines.push('Kota/Kabupaten: ' + city);
    lines.push('Nomor WhatsApp: ' + phone);
    lines.push('Kode pos: ' + postal);
    lines.push('Alamat: ' + address);
    lines.push('Jasa kirim: ' + shipping);
    lines.push('Pembayaran: ' + payment);
    lines.push('Kartu ucapan: ' + giftText);
    lines.push('Catatan: ' + notes);
    lines.push('Terima kasih.');

    return lines.join('\n');
  }

  function validateOrder(showErrors) {
    if (showErrors === undefined) showErrors = false;
    var items = LK.cart.getItems();
    var nameInput = document.getElementById('receiver-name');
    var cityInput = document.getElementById('receiver-city');
    var nameErrEl = document.getElementById('receiver-name-err');
    var cityErrEl = document.getElementById('receiver-city-err');
    var phoneInput = document.getElementById('receiver-phone');
    var phoneErrEl = document.getElementById('receiver-phone-err');
    var postalInput = document.getElementById('receiver-postal');
    var postalErrEl = document.getElementById('receiver-postal-err');
    var summaryBox = document.getElementById('order-error-summary');
    var summaryList = document.getElementById('order-error-list');

    var errors = [];

    if (items.length === 0) {
      errors.push({ href: '#summary-heading', message: 'Tambahkan minimal 1 produk ke pesanan terlebih dahulu.' });
    }

    var nameVal = (nameInput ? nameInput.value : '').trim();
    if (!nameVal) {
      errors.push({ href: '#receiver-name', message: 'Nama penerima wajib diisi.' });
    }

    var cityVal = (cityInput ? cityInput.value : '').trim();
    if (!cityVal) {
      errors.push({ href: '#receiver-city', message: 'Kota atau kabupaten tujuan wajib diisi.' });
    }

    var phoneVal = (phoneInput ? phoneInput.value : '').replace(/[\s\-().]/g, '');
    var phoneOk = /^(\+62|62|0)8\d{7,12}$/.test(phoneVal);
    if (!phoneOk) {
      errors.push({ href: '#receiver-phone', message: 'Nomor WhatsApp penerima wajib diisi dengan nomor Indonesia yang valid.' });
    }

    var postalVal = (postalInput ? postalInput.value : '').trim();
    var postalOk = postalVal === '' || /^\d{5}$/.test(postalVal);
    if (!postalOk) {
      errors.push({ href: '#receiver-postal', message: 'Kode pos harus terdiri dari 5 angka.' });
    }

    if (showErrors) {
      if (nameInput && nameErrEl) {
        if (!nameVal) {
          nameInput.setAttribute('aria-invalid', 'true');
          nameErrEl.textContent = 'Nama penerima wajib diisi.';
          nameErrEl.hidden = false;
        } else {
          nameInput.setAttribute('aria-invalid', 'false');
          nameErrEl.textContent = '';
          nameErrEl.hidden = true;
        }
      }

      if (cityInput && cityErrEl) {
        if (!cityVal) {
          cityInput.setAttribute('aria-invalid', 'true');
          cityErrEl.textContent = 'Kota atau kabupaten tujuan wajib diisi.';
          cityErrEl.hidden = false;
        } else {
          cityInput.setAttribute('aria-invalid', 'false');
          cityErrEl.textContent = '';
          cityErrEl.hidden = true;
        }
      }

      [[phoneInput, phoneErrEl, phoneOk, 'Nomor WhatsApp penerima wajib diisi dengan nomor Indonesia yang valid.'],
       [postalInput, postalErrEl, postalOk, 'Kode pos harus terdiri dari 5 angka.']].forEach(function (f) {
        if (f[0] && f[1]) {
          f[0].setAttribute('aria-invalid', f[2] ? 'false' : 'true');
          f[1].textContent = f[2] ? '' : f[3];
          f[1].hidden = f[2];
        }
      });

      if (summaryBox && summaryList) {
        if (errors.length > 0) {
          summaryList.innerHTML = errors.map(function (err) {
            return '<li><a href="' + err.href + '">' + err.message + '</a></li>';
          }).join('');
          summaryBox.hidden = false;
          summaryBox.focus();
        } else {
          summaryList.innerHTML = '';
          summaryBox.hidden = true;
        }
      }
    } else if (errors.length === 0 && summaryBox) {
      summaryBox.hidden = true;
      if (nameInput && nameErrEl) {
        nameInput.setAttribute('aria-invalid', 'false');
        nameErrEl.hidden = true;
      }
      if (cityInput && cityErrEl) {
        cityInput.setAttribute('aria-invalid', 'false');
        cityErrEl.hidden = true;
      }
    }

    return errors.length === 0;
  }

  function updatePreviewAndLinks() {
    var message = buildOrderMessage();
    var waBtn = document.getElementById('send-wa-btn');
    var warnBanner = document.getElementById('wa-length-warning');

    var isValid = validateOrder(false);
    var wa = LK.buildWhatsAppLink(message);

    if (warnBanner) {
      warnBanner.hidden = !wa.isTooLong;
    }

    if (waBtn) {
      waBtn.href = wa.url;
      waBtn.setAttribute('aria-disabled', isValid ? 'false' : 'true');
    }
  }

  function renderCart() {
    var items = LK.cart.getItems();
    var formatPrice = LK.formatPrice;
    var emptyState = document.getElementById('cart-empty-state');
    var cartContent = document.getElementById('cart-content');
    var listEl = document.getElementById('cart-items-list');
    var subtotalEl = document.getElementById('cart-subtotal-val');
    var clearBtn = document.getElementById('clear-cart-btn');

    if (items.length === 0) {
      if (emptyState) emptyState.hidden = false;
      if (cartContent) cartContent.hidden = true;
      if (clearBtn) clearBtn.hidden = true;
    } else {
      if (emptyState) emptyState.hidden = true;
      if (cartContent) cartContent.hidden = false;
      if (clearBtn) clearBtn.hidden = false;

      if (listEl) {
        listEl.innerHTML = items.map(function (item) {
          var sizeOptions = (item.product.sizes || ['All size']).map(function (sz) {
            return '<option value="' + sz + '"' + (sz === item.size ? ' selected' : '') + '>Ukuran: ' + sz + '</option>';
          }).join('');

          var colorOptions = (item.product.colors || []).map(function (_, idx) {
            var cname = (item.product.colorNames && item.product.colorNames[idx]) || ('Warna ' + (idx + 1));
            return '<option value="' + idx + '"' + (idx === item.colorIndex ? ' selected' : '') + '>Warna: ' + cname + '</option>';
          }).join('');

          return (
            '<div class="cart-item" data-item-key="' + item.key + '">' +
              '<img src="' + item.product.image + '" alt="' + item.product.name + '" class="cart-item-img" width="76" height="76" onerror="this.onerror=null; this.src=\'' + LK.FALLBACK_SVG + '\';" />' +
              '<div class="cart-item-info">' +
                '<div class="cart-item-top">' +
                  '<h3 class="cart-item-name">' + item.product.name + '</h3>' +
                  '<button type="button" class="cart-remove-btn" data-remove-key="' + item.key + '" aria-label="Hapus ' + item.product.name + ' dari pesanan">Hapus</button>' +
                '</div>' +
                '<div class="cart-item-variants">' +
                  '<select class="form-select" data-variant-size="' + item.key + '" aria-label="Pilih ukuran ' + item.product.name + '">' + sizeOptions + '</select>' +
                  '<select class="form-select" data-variant-color="' + item.key + '" aria-label="Pilih warna ' + item.product.name + '">' + colorOptions + '</select>' +
                '</div>' +
                '<div class="cart-item-bottom">' +
                  '<div class="qty-stepper">' +
                    '<button type="button" class="qty-btn" data-qty-minus="' + item.key + '" aria-label="Kurangi jumlah ' + item.product.name + '"' + (item.qty <= 1 ? ' disabled' : '') + '>−</button>' +
                    '<span class="qty-value">' + item.qty + '</span>' +
                    '<button type="button" class="qty-btn" data-qty-plus="' + item.key + '" aria-label="Tambah jumlah ' + item.product.name + '"' + (item.qty >= 20 ? ' disabled' : '') + '>+</button>' +
                  '</div>' +
                  '<span class="cart-line-total">' + formatPrice(item.lineTotal) + '</span>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    }

    if (subtotalEl) {
      subtotalEl.textContent = formatPrice(LK.cart.subtotal());
    }

    updatePreviewAndLinks();
  }

  async function copyOrderMessage() {
    var text = buildOrderMessage();

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast('Pesan pesanan berhasil disalin ke papan klip.');
    } catch (err) {
      showToast('Gagal menyalin pesan. Silakan coba lagi.');
    }
  }

  function bindEvents() {
    var form = document.getElementById('order-form');
    var listEl = document.getElementById('cart-items-list');
    var waBtn = document.getElementById('send-wa-btn');
    var copyBtn = document.getElementById('copy-msg-btn');
    var clearBtn = document.getElementById('clear-cart-btn');
    var giftToggle = document.getElementById('gift-card-toggle');
    var giftText = document.getElementById('gift-card-text');

    if (listEl) {
      listEl.addEventListener('click', function (e) {
        var removeBtn = e.target.closest('[data-remove-key]');
        if (removeBtn) {
          LK.cart.removeItem(removeBtn.dataset.removeKey);
          return;
        }

        var minusBtn = e.target.closest('[data-qty-minus]');
        if (minusBtn) {
          var key = minusBtn.dataset.qtyMinus;
          var item = LK.cart.getItems().find(function (i) { return i.key === key; });
          if (item && item.qty > 1) {
            LK.cart.setQty(key, item.qty - 1);
          }
          return;
        }

        var plusBtn = e.target.closest('[data-qty-plus]');
        if (plusBtn) {
          var keyPlus = plusBtn.dataset.qtyPlus;
          var itemPlus = LK.cart.getItems().find(function (i) { return i.key === keyPlus; });
          if (itemPlus && itemPlus.qty < 20) {
            LK.cart.setQty(keyPlus, itemPlus.qty + 1);
          }
        }
      });

      listEl.addEventListener('change', function (e) {
        var sizeSelect = e.target.closest('[data-variant-size]');
        if (sizeSelect) {
          var oldKey = sizeSelect.dataset.variantSize;
          var item = LK.cart.getItems().find(function (i) { return i.key === oldKey; });
          if (item) {
            LK.cart.updateItemVariant(oldKey, sizeSelect.value, item.colorIndex);
          }
          return;
        }

        var colorSelect = e.target.closest('[data-variant-color]');
        if (colorSelect) {
          var oldKeyCol = colorSelect.dataset.variantColor;
          var itemCol = LK.cart.getItems().find(function (i) { return i.key === oldKeyCol; });
          if (itemCol) {
            LK.cart.updateItemVariant(oldKeyCol, itemCol.size, Number(colorSelect.value));
          }
        }
      });
    }

    if (form) {
      form.addEventListener('input', function () {
        saveFormDraft();
        updatePreviewAndLinks();
      });

      form.addEventListener('change', function () {
        saveFormDraft();
        updatePreviewAndLinks();
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (validateOrder(true)) {
          showToast('Data pesanan sudah lengkap dan siap dikirim lewat WhatsApp.');
        }
      });
    }

    if (giftToggle) {
      giftToggle.addEventListener('change', function () {
        syncGiftCardVisibility();
        saveFormDraft();
        updatePreviewAndLinks();
      });
    }

    if (giftText) {
      giftText.addEventListener('input', updateGiftCardCounter);
    }

    if (waBtn) {
      waBtn.addEventListener('click', function (e) {
        if (!validateOrder(true)) {
          e.preventDefault();
        }
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', copyOrderMessage);
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!confirmClearPending) {
          confirmClearPending = true;
          clearBtn.textContent = 'Klik lagi untuk konfirmasi hapus semua';
          clearTimeout(confirmClearTimer);
          confirmClearTimer = setTimeout(function () {
            confirmClearPending = false;
            clearBtn.textContent = 'Kosongkan Pesanan';
          }, 4000);
        } else {
          confirmClearPending = false;
          clearBtn.textContent = 'Kosongkan Pesanan';
          LK.cart.clear();
          showToast('Daftar pesanan telah dikosongkan.');
        }
      });
    }

    window.addEventListener('cart:change', renderCart);
    window.addEventListener('storage', function (e) {
      if (e.key === 'lelap_cart') renderCart();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadFormDraft();
    loadProfilePrefill();
    renderCart();
    bindEvents();
    if (LK.initMotion) LK.initMotion();
  });
})(window.LK = window.LK || {});
