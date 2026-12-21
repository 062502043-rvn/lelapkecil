/**
 * Site Configuration for Lelap Kecil
 * Central configuration holding all dynamic brand information, student details,
 * and contact channels. All UI elements read from this single source of truth.
 *
 * Isi instagram dengan URL profil asli bila sudah ada. Nilai kosong menyembunyikan semua tautan Instagram.
 */
(function (LK) {
  'use strict';

  LK.config = {
    brand: "Lelap Kecil",
    tagline: "NEWBORN · KADO · SIAP KIRIM",
    studentName: "Rivan Soni Pratama",
    nim: "062502043",
    whatsapp: "6285181666994",
    instagram: "",
    isFictional: true,
    shipFrom: "Wonogiri",
    serviceOpenHour: 8,
    serviceCloseHour: 20,
    serviceHours: "Senin sampai Minggu, 08.00 sampai 20.00 WIB",

    // Academic project metadata (rendered on Profile and Tentang pages)
    program: "S1 Bisnis Digital",
    university: "Universitas Sugeng Hartono",
    semester: 3,
    course: "Web Development",
    lecturer: "Fauzia Dhiyaa' Farros, S.Kom., M.Kom.",
    tools: [
      "HTML5",
      "CSS3",
      "JavaScript",
      "Anime.js",
      "Antigravity IDE (asisten pemrograman AI)"
    ]
  };
})(window.LK = window.LK || {});
