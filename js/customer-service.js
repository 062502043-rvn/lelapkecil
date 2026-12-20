/**
 * Customer Service Page Controller for Lelap Kecil
 * Mengisi info layanan dari LK.config, kartu produk komplain dari LK.products
 * memakai LK.renderProductCard yang sama dengan Beranda dan Katalog,
 * memvalidasi formulir komplain produk dan komplain layanan yang terpisah,
 * lalu menyusun pesan WhatsApp.
 */
(function (LK) {
  'use strict';

  var toastTimer = null;
  var FIELD_IDS = ['kontak-nama', 'kontak-wa', 'kontak-tanggal', 'kontak-produk-grid', 'kontak-ukuran-list', 'kontak-masalah-produk', 'kontak-masalah-layanan', 'kontak-pesan'];
  var complaintType = 'produk';
  var selectedProductId = '';
  var selectedSize = '';

  function showToast(msg) {
    var toast = document.getElementById('kontak-toast');
    var textEl = document.getElementById('kontak-toast-msg');
    if (!toast || !textEl) return;
    textEl.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3500);
  }

  function populateInfo() {
    var config = LK.config;
    var hoursEl = document.getElementById('kontak-service-hours');
    if (hoursEl) hoursEl.textContent = config.serviceHours || '';
    var shipEl = document.getElementById('kontak-ship-from');
    if (shipEl) shipEl.textContent = config.shipFrom || '';
    if (LK.syncInstagramLinks) LK.syncInstagramLinks();

    var produkGrid = document.getElementById('kontak-produk-grid');
    if (produkGrid && Array.isArray(LK.products) && LK.renderProductCard) {
      produkGrid.innerHTML = LK.products.map(function (p) {
        return LK.renderProductCard(p, { mode: 'complaint' });
      }).join('');
    }

    var tanggalEl = document.getElementById('kontak-tanggal');
    if (tanggalEl) {
      var today = new Date();
      var iso = today.getFullYear() + '-' +
        String(today.getMonth() + 1).padStart(2, '0') + '-' +
        String(today.getDate()).padStart(2, '0');
      tanggalEl.max = iso;
    }
  }

  function valueOf(id) {
    var el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }

  function setFieldError(fieldId, message) {
    var field = document.getElementById(fieldId);
    var errEl = document.getElementById(fieldId + '-error');
    if (!field || !errEl) return;
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      errEl.textContent = message;
      errEl.hidden = false;
    } else {
      field.removeAttribute('aria-invalid');
      errEl.textContent = '';
      errEl.hidden = true;
    }
  }


  function selectedProduct() {
    if (!Array.isArray(LK.products)) return null;
    return LK.products.find(function (p) { return p.id === selectedProductId; }) || null;
  }

  function renderSizeChoices() {
    var list = document.getElementById('kontak-ukuran-list');
    if (!list) return;
    var product = selectedProduct();
    if (!product) {
      list.innerHTML = '<span class="form-hint" id="kontak-ukuran-hint">Pilih produk terlebih dahulu, lalu pilih ukurannya.</span>';
      return;
    }
    list.innerHTML = (product.sizes || ['All size']).map(function (sz) {
      var info = LK.getSizeInfo ? LK.getSizeInfo(sz) : null;
      var extra = info ? ' (' + info.ageLabel + ', ' + info.heightRange + ')' : '';
      var isSel = sz === selectedSize;
      return '<button type="button" class="variant-btn' + (isSel ? ' is-selected' : '') + '" data-complaint-size="' + sz + '" aria-pressed="' + (isSel ? 'true' : 'false') + '">' + sz + extra + '</button>';
    }).join('');
  }

  function chooseProduct(productId) {
    selectedProductId = productId;
    selectedSize = '';
    document.querySelectorAll('#kontak-produk-grid .product-card').forEach(function (card) {
      var btn = card.querySelector('[data-complaint-product-id]');
      var isSel = btn && btn.dataset.complaintProductId === productId;
      card.classList.toggle('is-selected', !!isSel);
      if (btn) {
        btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        btn.textContent = isSel ? 'Terpilih' : 'Pilih Produk';
      }
    });
    setFieldError('kontak-produk-grid', '');
    setFieldError('kontak-ukuran-list', '');
    renderSizeChoices();
  }

  function chooseSize(size) {
    selectedSize = size;
    document.querySelectorAll('#kontak-ukuran-list [data-complaint-size]').forEach(function (btn) {
      var isSel = btn.dataset.complaintSize === size;
      btn.classList.toggle('is-selected', isSel);
      btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    });
    setFieldError('kontak-ukuran-list', '');
  }

  function setComplaintType(type, focusTab) {
    complaintType = type === 'layanan' ? 'layanan' : 'produk';
    document.querySelectorAll('[data-complaint-type]').forEach(function (tab) {
      var isSel = tab.dataset.complaintType === complaintType;
      tab.classList.toggle('is-active', isSel);
      tab.setAttribute('aria-selected', isSel ? 'true' : 'false');
      tab.tabIndex = isSel ? 0 : -1;
      if (isSel && focusTab) tab.focus();
    });
    var panelProduk = document.getElementById('panel-komplain-produk');
    var panelLayanan = document.getElementById('panel-komplain-layanan');
    if (panelProduk) panelProduk.hidden = complaintType !== 'produk';
    if (panelLayanan) panelLayanan.hidden = complaintType !== 'layanan';
  }

  function validateForm() {
    var errors = [];

    if (!valueOf('kontak-nama')) {
      errors.push({ id: 'kontak-nama', label: 'Nama pemesan', message: 'Nama pemesan wajib diisi.' });
    }

    var waRaw = valueOf('kontak-wa');
    var waDigits = waRaw.replace(/\D/g, '');
    if (!waRaw) {
      errors.push({ id: 'kontak-wa', label: 'Nomor WhatsApp', message: 'Nomor WhatsApp wajib diisi.' });
    } else if (!/^(\+?62|0)8\d{7,12}$/.test(waRaw.replace(/[\s.-]/g, '')) || waDigits.length < 10 || waDigits.length > 15) {
      errors.push({ id: 'kontak-wa', label: 'Nomor WhatsApp', message: 'Nomor WhatsApp belum valid. Gunakan format 08 atau +62 diikuti nomor yang aktif.' });
    }

    var tanggal = valueOf('kontak-tanggal');
    if (!tanggal) {
      errors.push({ id: 'kontak-tanggal', label: 'Tanggal pemesanan', message: 'Tanggal pemesanan wajib diisi.' });
    } else {
      var picked = new Date(tanggal + 'T00:00:00');
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      if (isNaN(picked.getTime())) {
        errors.push({ id: 'kontak-tanggal', label: 'Tanggal pemesanan', message: 'Tanggal pemesanan belum valid.' });
      } else if (picked > today) {
        errors.push({ id: 'kontak-tanggal', label: 'Tanggal pemesanan', message: 'Tanggal pemesanan tidak boleh melewati hari ini.' });
      }
    }

    if (complaintType === 'produk') {
      if (!selectedProduct()) {
        errors.push({ id: 'kontak-produk-grid', label: 'Produk yang dikomplain', message: 'Produk yang dikomplain wajib dipilih dari kartu produk.' });
      } else if (!selectedSize) {
        errors.push({ id: 'kontak-ukuran-list', label: 'Ukuran produk', message: 'Ukuran produk wajib dipilih.' });
      }
      if (!valueOf('kontak-masalah-produk')) {
        errors.push({ id: 'kontak-masalah-produk', label: 'Jenis masalah produk', message: 'Jenis masalah produk wajib dipilih.' });
      }
    } else if (!valueOf('kontak-masalah-layanan')) {
      errors.push({ id: 'kontak-masalah-layanan', label: 'Jenis masalah layanan', message: 'Jenis masalah layanan wajib dipilih.' });
    }

    var pesan = valueOf('kontak-pesan');
    if (!pesan) {
      errors.push({ id: 'kontak-pesan', label: 'Pesan', message: 'Pesan wajib diisi.' });
    } else if (pesan.length > 300) {
      errors.push({ id: 'kontak-pesan', label: 'Pesan', message: 'Pesan maksimal 300 karakter.' });
    }

    return errors;
  }

  function formatTanggal(iso) {
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso;
    try {
      return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (err) {
      return iso;
    }
  }

  function buildMessage() {
    var lines = [
      'Halo ' + LK.config.brand + ', saya ingin menghubungi Customer Service.',
      'Jenis komplain: ' + (complaintType === 'produk' ? 'Komplain Produk' : 'Komplain Layanan'),
      'Nama pemesan: ' + valueOf('kontak-nama'),
      'Nomor WhatsApp: ' + valueOf('kontak-wa'),
      'Tanggal pemesanan: ' + formatTanggal(valueOf('kontak-tanggal'))
    ];
    if (complaintType === 'produk') {
      var product = selectedProduct();
      lines.push('Nama produk: ' + (product ? product.name : ''));
      lines.push('Ukuran produk: ' + selectedSize);
      lines.push('Jenis masalah produk: ' + valueOf('kontak-masalah-produk'));
    } else {
      lines.push('Jenis masalah layanan: ' + valueOf('kontak-masalah-layanan'));
    }
    lines.push('Pesan: ' + valueOf('kontak-pesan'));
    return lines.join('\n');
  }
  LK.buildCustomerServiceMessage = buildMessage;

  function showErrors(errors) {
    FIELD_IDS.forEach(function (id) {
      var err = errors.find(function (x) { return x.id === id; });
      setFieldError(id, err ? err.message : '');
    });
    var summaryEl = document.getElementById('kontak-error-summary');
    var listEl = document.getElementById('kontak-error-list');
    if (errors.length > 0) {
      if (summaryEl && listEl) {
        listEl.innerHTML = errors.map(function (err) {
          return '<li><a href="#' + err.id + '">' + err.label + ': ' + err.message + '</a></li>';
        }).join('');
        summaryEl.hidden = false;
      }
    } else if (summaryEl) {
      summaryEl.hidden = true;
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    var errors = validateForm();
    showErrors(errors);
    if (errors.length > 0) {
      var summaryEl = document.getElementById('kontak-error-summary');
      if (summaryEl) summaryEl.focus();
      return;
    }
    var wa = LK.buildWhatsAppLink(buildMessage());
    var warningEl = document.getElementById('kontak-url-warning');
    if (wa.isTooLong) {
      if (warningEl) warningEl.hidden = false;
      showToast('Pesan terlalu panjang. Gunakan tombol Salin Pesan.');
      return;
    }
    if (warningEl) warningEl.hidden = true;
    window.open(wa.url, '_blank', 'noopener,noreferrer');
  }

  async function handleCopy() {
    var errors = validateForm();
    showErrors(errors);
    if (errors.length > 0) {
      showToast('Lengkapi formulir terlebih dahulu sebelum menyalin.');
      return;
    }
    var msg = buildMessage();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(msg);
      } else {
        var ta = document.createElement('textarea');
        ta.value = msg;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast('Pesan berhasil disalin. Tempel langsung di WhatsApp.');
    } catch (err) {
      showToast('Gagal menyalin. Salin teks secara manual dari kolom pesan.');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    populateInfo();

    var pesanEl = document.getElementById('kontak-pesan');
    var counterEl = document.getElementById('kontak-pesan-counter');
    if (pesanEl && counterEl) {
      var updateCounter = function () {
        counterEl.textContent = pesanEl.value.length + ' / 300';
      };
      pesanEl.addEventListener('input', updateCounter);
      updateCounter();
    }

    FIELD_IDS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', function () { setFieldError(id, ''); });
        el.addEventListener('change', function () { setFieldError(id, ''); });
      }
    });

    document.querySelectorAll('[data-complaint-type]').forEach(function (tab) {
      tab.addEventListener('click', function () { setComplaintType(tab.dataset.complaintType, false); });
      tab.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        setComplaintType(complaintType === 'produk' ? 'layanan' : 'produk', true);
      });
    });
    setComplaintType('produk', false);
    renderSizeChoices();

    var produkGrid = document.getElementById('kontak-produk-grid');
    if (produkGrid) {
      produkGrid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-complaint-product-id]');
        if (btn) chooseProduct(btn.dataset.complaintProductId);
      });
    }

    var ukuranList = document.getElementById('kontak-ukuran-list');
    if (ukuranList) {
      ukuranList.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-complaint-size]');
        if (btn) chooseSize(btn.dataset.complaintSize);
      });
    }

    var errorList = document.getElementById('kontak-error-list');
    if (errorList) {
      errorList.addEventListener('click', function (e) {
        var link = e.target.closest('a[href^="#"]');
        if (!link) return;
        var target = document.getElementById(link.getAttribute('href').slice(1));
        if (target) {
          e.preventDefault();
          target.focus();
          target.scrollIntoView({ block: 'center' });
        }
      });
    }

    var formEl = document.getElementById('kontak-form');
    if (formEl) formEl.addEventListener('submit', handleSubmit);

    var copyBtn = document.getElementById('kontak-copy-btn');
    if (copyBtn) copyBtn.addEventListener('click', handleCopy);

    if (LK.initMotion) LK.initMotion();
  });
})(window.LK = window.LK || {});
