/**
 * Customer Service Page Controller for Lelap Kecil
 * Mengisi info layanan dari LK.config, daftar produk dari LK.products,
 * memvalidasi formulir komplain dan layanan, lalu menyusun pesan WhatsApp.
 */
(function (LK) {
  'use strict';

  var toastTimer = null;
  var FIELD_IDS = ['kontak-nama', 'kontak-wa', 'kontak-produk', 'kontak-tanggal', 'kontak-layanan', 'kontak-pesan'];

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

    var produkSelect = document.getElementById('kontak-produk');
    if (produkSelect && Array.isArray(LK.products)) {
      LK.products.forEach(function (p) {
        var opt = document.createElement('option');
        opt.value = p.name;
        opt.textContent = p.name;
        produkSelect.appendChild(opt);
      });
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

    if (!valueOf('kontak-produk')) {
      errors.push({ id: 'kontak-produk', label: 'Nama produk', message: 'Nama produk wajib dipilih.' });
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

    if (!valueOf('kontak-layanan')) {
      errors.push({ id: 'kontak-layanan', label: 'Jenis layanan', message: 'Jenis layanan wajib dipilih.' });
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
    return [
      'Halo ' + LK.config.brand + ', saya ingin menghubungi Customer Service.',
      'Nama pemesan: ' + valueOf('kontak-nama'),
      'Nomor WhatsApp: ' + valueOf('kontak-wa'),
      'Nama produk: ' + valueOf('kontak-produk'),
      'Tanggal pemesanan: ' + formatTanggal(valueOf('kontak-tanggal')),
      'Jenis layanan: ' + valueOf('kontak-layanan'),
      'Pesan: ' + valueOf('kontak-pesan')
    ].join('\n');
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

    var formEl = document.getElementById('kontak-form');
    if (formEl) formEl.addEventListener('submit', handleSubmit);

    var copyBtn = document.getElementById('kontak-copy-btn');
    if (copyBtn) copyBtn.addEventListener('click', handleCopy);

    if (LK.initMotion) LK.initMotion();
  });
})(window.LK = window.LK || {});
