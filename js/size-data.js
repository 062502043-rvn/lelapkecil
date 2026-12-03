/**
 * Single Source of Truth for Baby Clothing Sizes
 * Used by Home's Pencari Ukuran, Katalog filters/details, and Panduan Ukuran.
 */
(function (LK) {
  'use strict';

  var sizeTable = [
    {
      code: "NB",
      label: "Ukuran NB (Newborn)",
      ageKey: "0-3",
      ageLabel: "0 sampai 3 bulan",
      heightMin: 50,
      heightMax: 60,
      heightRange: "50 sampai 60 cm",
      description: "Ideal untuk bayi baru lahir hingga usia 3 bulan."
    },
    {
      code: "S",
      label: "Ukuran S (Small)",
      ageKey: "3-6",
      ageLabel: "3 sampai 6 bulan",
      heightMin: 60,
      heightMax: 70,
      heightRange: "60 sampai 70 cm",
      description: "Cocok untuk bayi usia 3 sampai 6 bulan yang mulai aktif bergerak."
    },
    {
      code: "M",
      label: "Ukuran M (Medium)",
      ageKey: "6-12",
      ageLabel: "6 sampai 12 bulan",
      heightMin: 70,
      heightMax: 80,
      heightRange: "70 sampai 80 cm",
      description: "Pas untuk usia 6 sampai 12 bulan yang belajar duduk dan merangkak."
    }
  ];

  /**
   * Look up size info by code ("NB", "S", "M") or ageKey ("0-3", "3-6", "6-12")
   * @param {string} key
   * @returns {object|undefined}
   */
  function getSizeInfo(key) {
    return sizeTable.find(function (item) {
      return item.code === key || item.ageKey === key;
    });
  }

  LK.sizeTable = sizeTable;
  LK.getSizeInfo = getSizeInfo;
})(window.LK = window.LK || {});
