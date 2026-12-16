/**
 * Profile Page Controller for Lelap Kecil
 * Renders the student identity card and tech chips from LK.config.
 */
(function (LK) {
  'use strict';

  function computeInitials(name) {
    if (!name || typeof name !== 'string') return '??';
    var words = name.trim().split(/\s+/);
    if (words.length === 1) return words[0].charAt(0).toUpperCase();
    var first = words[0].charAt(0).toUpperCase();
    var last = words[words.length - 1].charAt(0).toUpperCase();
    return first + last;
  }

  function renderIdentity() {
    var config = LK.config;
    var avatarEl = document.getElementById('profile-avatar');
    var nameEl = document.getElementById('profile-name');
    var nimValEl = document.getElementById('profile-nim-val');
    var programEl = document.getElementById('profile-program');
    var universityEl = document.getElementById('profile-university');
    var semesterEl = document.getElementById('profile-semester');
    var courseEl = document.getElementById('profile-course');
    var lecturerEl = document.getElementById('profile-lecturer');

    if (avatarEl) avatarEl.textContent = computeInitials(config.studentName);
    if (nameEl) nameEl.textContent = config.studentName || '';
    if (nimValEl) nimValEl.textContent = config.nim || '';
    if (programEl) programEl.textContent = config.program || '';
    if (universityEl) universityEl.textContent = config.university || '';
    if (semesterEl) semesterEl.textContent = 'Semester ' + (config.semester || '');
    if (courseEl) courseEl.textContent = config.course || '';
    if (lecturerEl) lecturerEl.textContent = config.lecturer || '';
  }

  function renderTechChips() {
    var container = document.getElementById('profile-tech-chips');
    if (!container) return;

    var tools = Array.isArray(LK.config.tools) ? LK.config.tools : [];
    container.innerHTML = tools.map(function (tool) {
      return '<span class="tech-chip">' + tool + '</span>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderIdentity();
    renderTechChips();
    if (LK.syncFictionalNotes) LK.syncFictionalNotes();
    if (LK.initMotion) LK.initMotion();
  });
})(window.LK = window.LK || {});
