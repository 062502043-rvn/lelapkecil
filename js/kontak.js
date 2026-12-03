/**
 * Kontak Page Controller for Lelap Kecil
 * Populates contact cards from LK.config, handles the WhatsApp message composer
 * with accessible form validation, URL length guard, and clipboard copy.
 */
(function (LK) {
  'use strict';

  var toastTimer = null;

  function showToast(msg) {
    var toast = document.getElementById('kontak-toast');
    var textEl = document.getElementById('kontak-toast-msg');
    if (!toast || !textEl) return;
    textEl.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3500);
  }

  function populateContactInfo() {
    var config = LK.config;

    var waLink = document.getElementById('kontak-wa-link');
    if (waLink) {
      var phone = String(config.whatsapp || '').replace(/\D/g, '');
      waLink.href = 'https://wa.me/' + phone;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
    }

    var igLink = document.getElementById('kontak-ig-link');
    if (igLink) {
      igLink.href = config.instagram || 'https://instagram.com/';
    }

    var hoursEl = document.getElementById('kontak-service-hours');
    if (hoursEl) {
      hoursEl.textContent = config.serviceHours || '';
    }

    var shipEl = document.getElementById('kontak-ship-from');
    if (shipEl) {
      shipEl.textContent = config.shipFrom || '';
    }
  }

  function setFieldError(fieldId, errorId, message) {
    var field = document.getElementById(fieldId);
    var errEl = document.getElementById(errorId);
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
    var namaVal = (document.getElementById('kontak-nama') ? document.getElementById('kontak-nama').value : '').trim();
    if (!namaVal) {
      errors.push({ id: 'kontak-nama', label: 'Nama', errorId: 'kontak-nama-error', message: 'Nama wajib diisi.' });
    }

    var pesanVal = (document.getElementById('kontak-pesan') ? document.getElementById('kontak-pesan').value : '').trim();
    if (!pesanVal) {
      errors.push({ id: 'kontak-pesan', label: 'Pesan', errorId: 'kontak-pesan-error', message: 'Pesan wajib diisi.' });
    }

    return errors;
  }

  function buildMessage() {
    var nama = (document.getElementById('kontak-nama') ? document.getElementById('kontak-nama').value : '').trim();
    var topik = document.getElementById('kontak-topik') ? document.getElementById('kontak-topik').value : 'Lainnya';
    var pesan = (document.getElementById('kontak-pesan') ? document.getElementById('kontak-pesan').value : '').trim();
    return 'Halo ' + LK.config.brand + ', nama saya ' + nama + '. Topik: ' + topik + '. ' + pesan;
  }

  function updateWaButton() {
    var btn = document.getElementById('kontak-wa-btn');
    var warningEl = document.getElementById('kontak-url-warning');
    if (!btn) return;

    var errors = validateForm();
    if (errors.length > 0) {
      btn.setAttribute('aria-disabled', 'true');
      if (warningEl) warningEl.hidden = true;
      return;
    }

    var msg = buildMessage();
    var wa = LK.buildWhatsAppLink(msg);

    if (wa.isTooLong) {
      btn.setAttribute('aria-disabled', 'true');
      if (warningEl) warningEl.hidden = false;
    } else {
      btn.setAttribute('aria-disabled', 'false');
      btn.dataset.waUrl = wa.url;
      if (warningEl) warningEl.hidden = true;
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    var errors = validateForm();
    var namaErr = errors.find(function (x) { return x.id === 'kontak-nama'; });
    var pesanErr = errors.find(function (x) { return x.id === 'kontak-pesan'; });

    setFieldError('kontak-nama', 'kontak-nama-error', namaErr ? namaErr.message : '');
    setFieldError('kontak-pesan', 'kontak-pesan-error', pesanErr ? pesanErr.message : '');

    var summaryEl = document.getElementById('kontak-error-summary');
    var listEl = document.getElementById('kontak-error-list');
    if (errors.length > 0) {
      if (summaryEl && listEl) {
        listEl.innerHTML = errors.map(function (err) {
          return '<li><a href="#' + err.id + '">' + err.label + ': ' + err.message + '</a></li>';
        }).join('');
        summaryEl.hidden = false;
        summaryEl.focus();
      }
      return;
    }

    if (summaryEl) summaryEl.hidden = true;

    var btn = document.getElementById('kontak-wa-btn');
    if (btn && btn.getAttribute('aria-disabled') === 'true') return;

    var url = btn && btn.dataset.waUrl;
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  async function handleCopy() {
    var errors = validateForm();
    if (errors.length > 0) {
      showToast('Isi nama dan pesan terlebih dahulu sebelum menyalin.');
      return;
    }

    var msg = buildMessage();

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(msg);
        showToast('Pesan berhasil disalin. Tempel langsung di WhatsApp.');
      } else {
        var ta = document.createElement('textarea');
        ta.value = msg;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Pesan berhasil disalin.');
      }
    } catch (err) {
      showToast('Gagal menyalin. Salin teks secara manual dari kolom pesan.');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    populateContactInfo();

    var pesanEl = document.getElementById('kontak-pesan');
    var counterEl = document.getElementById('kontak-pesan-counter');
    if (pesanEl && counterEl) {
      var updateCounter = function () {
        counterEl.textContent = pesanEl.value.length + ' / 300';
      };
      pesanEl.addEventListener('input', function () {
        updateCounter();
        updateWaButton();
      });
      updateCounter();
    }

    ['kontak-nama', 'kontak-topik'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', updateWaButton);
        el.addEventListener('change', updateWaButton);
      }
    });

    var formEl = document.getElementById('kontak-form');
    if (formEl) formEl.addEventListener('submit', handleSubmit);

    var copyBtn = document.getElementById('kontak-copy-btn');
    if (copyBtn) copyBtn.addEventListener('click', handleCopy);

    var waBtn = document.getElementById('kontak-wa-btn');
    if (waBtn) {
      waBtn.addEventListener('click', function (e) {
        if (waBtn.getAttribute('aria-disabled') === 'true') {
          e.preventDefault();
        }
      });
    }

    updateWaButton();
    if (LK.initMotion) LK.initMotion();
  });
})(window.LK = window.LK || {});
