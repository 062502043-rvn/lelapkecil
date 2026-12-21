/**
 * Panduan Ukuran Page Controller for Lelap Kecil
 * Renders the interactive size finder, size table, and product-size reference table.
 * Imports size data from LK.sizeTable (single source of truth).
 */
(function (LK) {
  'use strict';

  var selectedAge = null;    // "0-3" | "3-6" | "6-12" | null
  var enteredHeight = null;  // number (cm) | null

  function computeRecommendation() {
    var sizeTable = LK.sizeTable;
    var getSizeInfo = LK.getSizeInfo;
    if (!selectedAge && !enteredHeight) return null;

    var byAge = null;
    var byHeight = null;

    if (selectedAge) {
      byAge = getSizeInfo(selectedAge);
    }

    if (enteredHeight !== null && !isNaN(enteredHeight)) {
      byHeight = sizeTable.find(function (s) {
        return enteredHeight >= s.heightMin && enteredHeight < s.heightMax;
      });
      if (!byHeight && enteredHeight >= sizeTable[sizeTable.length - 1].heightMax) {
        byHeight = sizeTable[sizeTable.length - 1];
      }
    }

    if (byAge && byHeight) {
      var iAge = sizeTable.indexOf(byAge);
      var iHeight = sizeTable.indexOf(byHeight);
      return iAge >= iHeight ? byAge : byHeight;
    }

    return byAge || byHeight;
  }

  function updateResult() {
    var result = computeRecommendation();
    var resultEl = document.getElementById('size-result');
    var labelEl = document.getElementById('result-label');
    var detailEl = document.getElementById('result-detail');
    var linkEl = document.getElementById('result-catalog-link');
    var resetBtn = document.getElementById('finder-reset-btn');

    if (!resultEl || !labelEl || !detailEl || !linkEl || !resetBtn) return;

    if (!result) {
      resultEl.hidden = true;
      resetBtn.style.display = 'none';
      return;
    }

    labelEl.textContent = result.label;
    detailEl.textContent = 'Usia: ' + result.ageLabel + ' | Panjang badan: ' + result.heightRange;
    linkEl.href = 'katalog.html?ukuran=' + result.code;
    linkEl.textContent = 'Lihat Produk Ukuran ' + result.code;
    resultEl.hidden = false;
    labelEl.classList.remove('size-highlight'); void labelEl.offsetWidth; labelEl.classList.add('size-highlight');
    resetBtn.style.display = '';
  }

  function renderSizeTable() {
    var tbody = document.getElementById('size-table-body');
    if (!tbody) return;

    tbody.innerHTML = LK.sizeTable.map(function (s) {
      return (
        '<tr>' +
          '<td><strong>' + s.code + '</strong></td>' +
          '<td>' + s.ageLabel + '</td>' +
          '<td>' + s.heightRange + '</td>' +
          '<td style="font-size: 0.88rem; color: var(--color-muted);">' + s.description + '</td>' +
        '</tr>'
      );
    }).join('');
  }

  function renderProductSizeTable() {
    var tbody = document.getElementById('product-size-table-body');
    if (!tbody) return;

    tbody.innerHTML = LK.products.map(function (p) {
      var sizesText = p.sizes.join(', ');
      var categoryLabel = LK.getCategoryLabel(p.category);
      return (
        '<tr>' +
          '<td>' + p.name + '</td>' +
          '<td>' + categoryLabel + '</td>' +
          '<td>' + sizesText + '</td>' +
          '<td><a href="katalog.html?produk=' + p.id + '" style="color: var(--color-primary); text-decoration: underline; font-size: 0.88rem;">Detail</a></td>' +
        '</tr>'
      );
    }).join('');
  }

  function initFinder() {
    var ageBtnGroup = document.getElementById('age-btn-group');
    if (ageBtnGroup) {
      ageBtnGroup.querySelectorAll('[data-age]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var ageKey = btn.dataset.age;
          if (selectedAge === ageKey) {
            selectedAge = null;
            btn.classList.remove('is-active');
            btn.setAttribute('aria-pressed', 'false');
          } else {
            selectedAge = ageKey;
            ageBtnGroup.querySelectorAll('[data-age]').forEach(function (b) {
              b.classList.toggle('is-active', b.dataset.age === ageKey);
              b.setAttribute('aria-pressed', b.dataset.age === ageKey ? 'true' : 'false');
            });
          }
          updateResult();
        });
        btn.setAttribute('aria-pressed', 'false');
      });
    }

    var heightInput = document.getElementById('height-input');
    if (heightInput) {
      heightInput.addEventListener('input', function () {
        var val = parseFloat(heightInput.value);
        enteredHeight = isNaN(val) ? null : val;
        updateResult();
      });
    }

    var resetBtn = document.getElementById('finder-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        selectedAge = null;
        enteredHeight = null;
        if (heightInput) heightInput.value = '';
        if (ageBtnGroup) {
          ageBtnGroup.querySelectorAll('[data-age]').forEach(function (b) {
            b.classList.remove('is-active');
            b.setAttribute('aria-pressed', 'false');
          });
        }
        updateResult();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initFinder();
    renderSizeTable();
    renderProductSizeTable();
    if (LK.initMotion) LK.initMotion();
  });
})(window.LK = window.LK || {});
