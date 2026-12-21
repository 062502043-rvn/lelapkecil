/**
 * Customer Profile Page Controller for Lelap Kecil
 * Stores customer identity and shipping address in localStorage only.
 * No account, no login, and no data is sent to a server.
 */
(function (LK) {
  'use strict';

  var PROFILE_STORAGE_KEY = 'lelap_customer_profile';

  var FIELDS = [
    { id: 'profile-full-name', key: 'fullName' },
    { id: 'profile-whatsapp', key: 'whatsapp' },
    { id: 'profile-email', key: 'email' },
    { id: 'profile-province', key: 'province' },
    { id: 'profile-city', key: 'city' },
    { id: 'profile-district', key: 'district' },
    { id: 'profile-postal', key: 'postal' },
    { id: 'profile-address', key: 'address' },
    { id: 'profile-landmark', key: 'landmark' }
  ];

  var confirmDeletePending = false;
  var confirmDeleteTimer = null;

  function readProfile() {
    try {
      var raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      return data && typeof data === 'object' ? data : null;
    } catch (err) {
      return null;
    }
  }

  function computeInitials(name) {
    if (!name || typeof name !== 'string' || !name.trim()) return 'LK';
    var words = name.trim().split(/\s+/);
    if (words.length === 1) return words[0].charAt(0).toUpperCase();
    return words[0].charAt(0).toUpperCase() + words[words.length - 1].charAt(0).toUpperCase();
  }

  function showStatus(message) {
    var statusEl = document.getElementById('profile-status');
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.hidden = false;
  }

  function setFieldError(inputId, message) {
    var input = document.getElementById(inputId);
    var errEl = document.getElementById(inputId + '-err');
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errEl) {
      errEl.textContent = message || '';
      errEl.hidden = !message;
    }
    return !message;
  }

  function renderSummary(profile) {
    var avatarEl = document.getElementById('profile-avatar');
    var nameEl = document.getElementById('profile-display-name');
    var subEl = document.getElementById('profile-display-sub');
    if (profile && profile.fullName) {
      if (avatarEl) avatarEl.textContent = computeInitials(profile.fullName);
      if (nameEl) nameEl.textContent = profile.fullName;
      if (subEl) {
        var parts = [];
        if (profile.whatsapp) parts.push(profile.whatsapp);
        if (profile.city) parts.push(profile.city);
        subEl.textContent = parts.length ? parts.join(' · ') : 'Data profil tersimpan di peramban ini.';
      }
    } else {
      if (avatarEl) avatarEl.textContent = 'LK';
      if (nameEl) nameEl.textContent = 'Pelanggan Lelap Kecil';
      if (subEl) subEl.textContent = 'Belum ada data tersimpan di peramban ini.';
    }
  }

  function loadProfile() {
    var profile = readProfile();
    if (profile) {
      FIELDS.forEach(function (field) {
        var el = document.getElementById(field.id);
        if (el && typeof profile[field.key] === 'string') el.value = profile[field.key];
      });
    }
    renderSummary(profile);
  }

  function collectProfile() {
    var profile = {};
    FIELDS.forEach(function (field) {
      var el = document.getElementById(field.id);
      profile[field.key] = el ? el.value.trim() : '';
    });
    return profile;
  }

  function validateProfile(profile) {
    var valid = true;
    var firstInvalidId = null;
    var check = function (id, message) {
      if (!setFieldError(id, message)) {
        valid = false;
        if (!firstInvalidId) firstInvalidId = id;
      }
    };

    check('profile-full-name', profile.fullName ? '' : 'Nama lengkap wajib diisi.');

    var phone = profile.whatsapp.replace(/[\s\-().]/g, '');
    check('profile-whatsapp', /^(\+62|62|0)8\d{7,12}$/.test(phone)
      ? ''
      : 'Nomor WhatsApp wajib diisi dengan nomor Indonesia yang valid.');

    check('profile-email', !profile.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)
      ? ''
      : 'Format email belum benar.');

    check('profile-postal', !profile.postal || /^\d{5}$/.test(profile.postal)
      ? ''
      : 'Kode pos harus terdiri dari 5 angka.');

    if (firstInvalidId) {
      var el = document.getElementById(firstInvalidId);
      if (el) el.focus();
    }
    return valid;
  }

  function saveProfile(event) {
    event.preventDefault();
    var profile = collectProfile();
    if (!validateProfile(profile)) {
      showStatus('Mohon periksa kembali isian yang ditandai.');
      return;
    }
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
      renderSummary(profile);
      showStatus('Profil berhasil disimpan di peramban ini.');
    } catch (err) {
      showStatus('Profil tidak dapat disimpan karena penyimpanan peramban tidak tersedia.');
    }
  }

  function deleteProfile() {
    var deleteBtn = document.getElementById('profile-delete-btn');
    if (!confirmDeletePending) {
      confirmDeletePending = true;
      if (deleteBtn) deleteBtn.textContent = 'Klik lagi untuk konfirmasi hapus';
      clearTimeout(confirmDeleteTimer);
      confirmDeleteTimer = setTimeout(function () {
        confirmDeletePending = false;
        if (deleteBtn) deleteBtn.textContent = 'Hapus Data';
      }, 4000);
      return;
    }
    confirmDeletePending = false;
    if (deleteBtn) deleteBtn.textContent = 'Hapus Data';
    try {
      window.localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch (err) {
      // Ignore storage errors
    }
    FIELDS.forEach(function (field) {
      var el = document.getElementById(field.id);
      if (el) el.value = '';
      setFieldError(field.id, '');
    });
    renderSummary(null);
    showStatus('Data profil telah dihapus dari peramban ini.');
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadProfile();
    var form = document.getElementById('profile-form');
    if (form) form.addEventListener('submit', saveProfile);
    var deleteBtn = document.getElementById('profile-delete-btn');
    if (deleteBtn) deleteBtn.addEventListener('click', deleteProfile);
    if (LK.syncFictionalNotes) LK.syncFictionalNotes();
    if (LK.initMotion) LK.initMotion();
  });
})(window.LK = window.LK || {});
