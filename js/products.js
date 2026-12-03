/**
 * Sample Product Catalog Data for Lelap Kecil
 *
 * Note: Prices, material specifications, color names, product details, and washing care tips
 * are sample academic project content designed for this prototype and must be verified
 * against actual production specifications before commercial use.
 *
 * Badge rule: Always use "Pilihan Kami" (Our Pick). Never use "Best Seller" or "Terlaris"
 * as this fictional startup has no sales transaction history yet.
 */

(function (LK) {
  'use strict';

  var products = [
  {
    id: "bodysuit-katun",
    name: "Bodysuit Lengan Pendek Katun",
    category: "pakaian",
    description: "Bodysuit katun lengan pendek untuk pemakaian harian bayi newborn.",
    price: 59000,
    sizeLabel: "NB, S, M",
    sizes: ["NB", "S", "M"],
    colors: ["#E8DCC4", "#C5D0C0", "#EAD8C7"],
    colorNames: ["Krem", "Sage", "Peach"],
    material: "Katun (contoh)",
    details: [
      "Model lengan pendek dengan kancing jepret di bagian bawah",
      "Bukaan bahu lipat untuk memudahkan saat mengganti pakaian",
      "Tersedia dalam ukuran NB, S, dan M"
    ],
    care: "Cuci dengan air bersuhu normal menggunakan deterjen bayi dan jemur di tempat teduh.",
    image: "../assets/products/bodysuit-katun.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "kimono-newborn",
    name: "Setelan Kimono Newborn",
    category: "pakaian",
    description: "Setelan atasan kimono dan celana panjang untuk bayi baru lahir.",
    price: 79000,
    sizeLabel: "NB, S",
    sizes: ["NB", "S"],
    colors: ["#DCE4DC", "#F4EBD9"],
    colorNames: ["Sage Muda", "Krem"],
    material: "Katun (contoh)",
    details: [
      "Atasan model kimono dengan kancing di bagian samping",
      "Dilengkapi celana panjang dengan pinggang berkaret",
      "Label ukuran dicetak di bagian luar kain"
    ],
    care: "Cuci terpisah dengan tangan atau siklus pencucian ringan lalu jemur di tempat teduh.",
    image: "../assets/products/kimono-newborn.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "jumper-rajut",
    name: "Jumper Rajut Berkancing",
    category: "pakaian",
    description: "Jumper rajut katun berkancing untuk pakaian luar atau cuaca sejuk.",
    price: 119000,
    sizeLabel: "S, M",
    sizes: ["S", "M"],
    colors: ["#C7BAA7", "#D5DEC8"],
    colorNames: ["Cokelat Pasir", "Hijau Zaitun Muda"],
    material: "Benang rajut katun (contoh)",
    details: [
      "Dilengkapi kancing di bagian bahu dan bawah",
      "Rajutan lengan panjang untuk dipakai di ruangan sejuk",
      "Tersedia dalam ukuran S dan M"
    ],
    care: "Cuci dengan tangan tanpa diperas keras lalu keringkan secara mendatar.",
    image: "../assets/products/jumper-rajut.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "piyama-set",
    name: "Piyama Set Lengan Panjang",
    category: "pakaian",
    description: "Setelan baju tidur lengan panjang dan celana panjang untuk bayi.",
    price: 89000,
    sizeLabel: "NB, S, M",
    sizes: ["NB", "S", "M"],
    colors: ["#E5DDD0", "#CAD2C5"],
    colorNames: ["Krem Gading", "Sage Abu"],
    material: "Katun (contoh)",
    details: [
      "Terdiri dari atasan lengan panjang dan celana panjang",
      "Pinggang celana menggunakan karet elastis",
      "Tersedia dalam ukuran NB, S, dan M"
    ],
    care: "Cuci dengan siklus ringan menggunakan kantong cuci dan setrika dengan suhu rendah.",
    image: "../assets/products/piyama-set.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "romper-overall",
    name: "Romper Overall Katun",
    category: "pakaian",
    description: "Romper overall katun berkancing bahu untuk pakaian harian bayi.",
    price: 99000,
    sizeLabel: "S, M",
    sizes: ["S", "M"],
    colors: ["#84A98C", "#E3D5CA"],
    colorNames: ["Sage Tua", "Krem Moka"],
    material: "Katun linen (contoh)",
    details: [
      "Tali bahu memiliki dua posisi kancing yang dapat diatur",
      "Potongan longgar untuk dipadukan dengan kaus dalam",
      "Tersedia dalam ukuran S dan M"
    ],
    care: "Cuci dengan air dingin bersama warna senada lalu jemur gantung.",
    image: "../assets/products/romper-overall.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "set-topi-sarung",
    name: "Set Topi, Sarung Tangan, Kaos Kaki",
    category: "aksesori",
    description: "Set aksesori penutup kepala, tangan, dan kaki untuk bayi newborn.",
    price: 45000,
    sizeLabel: "All Size Newborn",
    sizes: ["All size"],
    colors: ["#F2EDE4", "#D8E2DC"],
    colorNames: ["Putih Tulang", "Sage Pastel"],
    material: "Rajut katun (contoh)",
    details: [
      "Berisi 1 topi kupluk, 1 pasang sarung tangan, dan 1 pasang kaos kaki",
      "Ukuran all size untuk bayi baru lahir",
      "Bagian pergelangan menggunakan rajutan elastis"
    ],
    care: "Cuci dengan tangan menggunakan air dingin dan jemur tanpa dijepit terlalu keras.",
    image: "../assets/products/set-topi-sarung.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "bedong-katun",
    name: "Bedong Katun",
    category: "aksesori",
    description: "Kain bedong katun ukuran 100 x 100 cm untuk bayi baru lahir.",
    price: 49000,
    sizeLabel: "100 x 100 cm",
    sizes: ["All size"],
    colors: ["#FAF0CA", "#E0ECE4"],
    colorNames: ["Kuning Mentega", "Hijau Mint"],
    material: "Katun muslin (contoh)",
    details: [
      "Ukuran kain 100 x 100 cm untuk membedong bayi",
      "Dapat digunakan sebagai selimut tipis atau alas ganti",
      "Tepi kain dijahit kelim rapi"
    ],
    care: "Cuci dengan siklus ringan sebelum pemakaian pertama dan hindari suhu setrika tinggi.",
    image: "../assets/products/bedong-katun.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "slabber-3pcs",
    name: "Slabber Katun 3 pcs",
    category: "aksesori",
    description: "Paket tiga buah celemek segitiga berkancing belakang untuk bayi.",
    price: 39000,
    sizeLabel: "All Size",
    sizes: ["All size"],
    colors: ["#F4ACB7", "#D8E2DC", "#FFE5D9"],
    colorNames: ["Merah Muda", "Sage", "Peach Muda"],
    material: "Katun (contoh)",
    details: [
      "Satu paket berisi 3 buah slabber berbentuk segitiga",
      "Dilengkapi dua kancing jepret di bagian belakang leher",
      "Ukuran all size untuk bayi"
    ],
    care: "Bilas noda dengan air bersih lalu cuci dengan sabun bayi dan jemur hingga kering.",
    image: "../assets/products/slabber-3pcs.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "selimut-rajut",
    name: "Selimut Bayi Rajut",
    category: "aksesori",
    description: "Selimut rajut katun ukuran 90 x 90 cm untuk boks bayi atau stroller.",
    price: 85000,
    sizeLabel: "90 x 90 cm",
    sizes: ["All size"],
    colors: ["#C5C6C7", "#E3D5CA"],
    colorNames: ["Abu Muda", "Krem"],
    material: "Katun rajut (contoh)",
    details: [
      "Ukuran 90 x 90 cm untuk boks bayi atau stroller",
      "Menggunakan pola rajut wafel",
      "Pinggiran selimut dijahit keliling"
    ],
    care: "Cuci dengan air dingin menggunakan kantong cuci dan keringkan secara mendatar.",
    image: "../assets/products/selimut-rajut.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "kado-5-item",
    name: "Paket Kado Lahiran 5 Item",
    category: "paket",
    description: "Paket kado kotak berisi setelan kimono, topi, sarung tangan, kaus kaki, bedong, dan kartu ucapan.",
    price: 229000,
    sizeLabel: "Set Newborn",
    sizes: ["All size"],
    colors: ["#C5D0C0", "#F2C9B1"],
    colorNames: ["Tema Sage", "Tema Peach"],
    material: "Katun dan kotak kado (contoh)",
    details: [
      "Isi set: setelan kimono, topi, sarung tangan, kaus kaki, dan bedong",
      "Dikemas dalam kotak kado berpita beserta kartu ucapan",
      "Dapat dikirim langsung ke alamat penerima kado"
    ],
    care: "Cuci setiap pakaian di dalam paket menggunakan air dingin sebelum dipakai.",
    image: "../assets/products/kado-5-item.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "kado-3-item",
    name: "Paket Kado Lahiran 3 Item",
    category: "paket",
    description: "Paket kado berisi bodysuit, bedong, slabber, dan kartu ucapan.",
    price: 149000,
    sizeLabel: "Set Newborn",
    sizes: ["All size"],
    colors: ["#DCE4DC"],
    colorNames: ["Tema Sage Netral"],
    material: "Katun dan kotak kado (contoh)",
    details: [
      "Isi set: 1 bodysuit katun, 1 bedong katun, dan 1 slabber katun",
      "Dikemas dalam kotak kado bertali pita katun",
      "Termasuk kartu ucapan yang dapat diisi pesan melalui chat"
    ],
    care: "Cuci pakaian sebelum pemakaian pertama dengan deterjen bayi.",
    image: "../assets/products/kado-3-item.jpg",
    featured: true,
    badge: "Pilihan Kami"
  },
  {
    id: "hampers-premium",
    name: "Paket Hampers Lahiran Premium",
    category: "paket",
    description: "Paket hampers keranjang berisi romper, jumper rajut, selimut, mainan rajut, dan kartu ucapan.",
    price: 329000,
    sizeLabel: "Set Komplit",
    sizes: ["All size"],
    colors: ["#E8DCC4", "#84A98C"],
    colorNames: ["Krem Netral", "Sage"],
    material: "Katun, linen, dan keranjang anyam (contoh)",
    details: [
      "Isi set: romper overall, jumper rajut, selimut rajut, dan mainan rajut",
      "Disusun dalam keranjang anyam dengan pembungkus kain tulle",
      "Dilengkapi kartu ucapan yang dapat diisi pesan melalui chat"
    ],
    care: "Cuci pakaian secara terpisah sesuai bahan dan bersihkan keranjang dengan kain kering.",
    image: "../assets/products/hampers-premium.jpg",
    featured: true,
    badge: "Pilihan Kami"
  }
];

/**
 * Format a number to Indonesian Rupiah currency format.
 * Example: 59000 -> "Rp59.000"
 * @param {number} amount
 * @returns {string}
 */
function formatPrice(amount) {
  return "Rp" + amount.toLocaleString("id-ID");
}

/**
 * Get Indonesian display label for a product category
 * @param {string} category
 * @returns {string}
 */
function getCategoryLabel(category) {
  if (category === "pakaian") return "Pakaian";
  if (category === "aksesori") return "Aksesori";
  return "Paket Kado";
}

  LK.products = products;
  LK.formatPrice = formatPrice;
  LK.getCategoryLabel = getCategoryLabel;
})(window.LK = window.LK || {});
