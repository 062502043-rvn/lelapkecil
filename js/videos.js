/**
 * Try-On Video Catalog for Lelap Kecil
 * Used by Home ("Lihat Cara Pakainya") and Katalog product detail dialog.
 * If video or poster fails to load, renders a friendly placeholder card.
 */
(function (LK) {
  'use strict';

  var videos = [
    {
      id: "vid-bodysuit",
      title: "Cara Memakai Bodysuit Lengan Pendek",
      productId: "bodysuit-katun",
      src: "../assets/videos/bodysuit-katun.mp4",
      poster: "../assets/videos/bodysuit-katun.jpg"
    },
    {
      id: "vid-kimono",
      title: "Cara Memakai Setelan Kimono Newborn",
      productId: "kimono-newborn",
      src: "../assets/videos/kimono-newborn.mp4",
      poster: "../assets/videos/kimono-newborn.jpg"
    },
    {
      id: "vid-jumper",
      title: "Tampilan Jumper Rajut Berkancing",
      productId: "jumper-rajut",
      src: "../assets/videos/jumper-rajut.mp4",
      poster: "../assets/videos/jumper-rajut.jpg"
    },
    {
      id: "vid-piyama",
      title: "Detail Piyama Set Lengan Panjang",
      productId: "piyama-set",
      src: "../assets/videos/piyama-set.mp4",
      poster: "../assets/videos/piyama-set.jpg"
    },
    {
      id: "vid-bedong",
      title: "Cara Membedong dengan Bedong Katun",
      productId: "bedong-katun",
      src: "../assets/videos/bedong-katun.mp4",
      poster: "../assets/videos/bedong-katun.jpg"
    },
    {
      id: "vid-kado5",
      title: "Isi Paket Kado Lahiran 5 Item",
      productId: "kado-5-item",
      src: "../assets/videos/kado-5-item.mp4",
      poster: "../assets/videos/kado-5-item.jpg"
    }
  ];

  function createPlaceholderHtml(title) {
    return (
      '<div class="video-placeholder" role="img" aria-label="Video try-on segera hadir: ' + title + '">' +
        '<span class="video-placeholder-icon" aria-hidden="true">' +
          '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<polygon points="5 3 19 12 5 21 5 3"></polygon>' +
          '</svg>' +
        '</span>' +
        '<span class="video-placeholder-title">Video try-on segera hadir</span>' +
      '</div>'
    );
  }

  /**
   * Bind graceful error handling on a video wrapper so missing poster or mp4
   * swaps to the friendly placeholder card instead of a broken player.
   * @param {HTMLElement} container
   * @param {object} videoItem
   */
  function mountVideoPlayer(container, videoItem) {
    if (!container || !videoItem) return;

    container.innerHTML =
      '<video class="tryon-video" controls preload="none" playsinline poster="' + videoItem.poster + '">' +
        '<source src="' + videoItem.src + '" type="video/mp4" />' +
      '</video>';

    var videoEl = container.querySelector('video');
    var showFallback = function () {
      container.innerHTML = createPlaceholderHtml(videoItem.title);
    };

    if (videoEl) {
      videoEl.addEventListener('error', showFallback);
      var sourceEl = videoEl.querySelector('source');
      if (sourceEl) sourceEl.addEventListener('error', showFallback);
    }

    // Also check if poster fails to load (since preload="none" does not fetch video until play)
    if (videoItem.poster) {
      var probe = new Image();
      probe.onerror = showFallback;
      probe.src = videoItem.poster;
    }
  }

  function getVideoForProduct(productId) {
    return videos.find(function (v) { return v.productId === productId; }) || null;
  }

  LK.videos = videos;
  LK.mountVideoPlayer = mountVideoPlayer;
  LK.getVideoForProduct = getVideoForProduct;
})(window.LK = window.LK || {});
