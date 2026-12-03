/**
 * WhatsApp Link Builder with URL Length Guard
 * Builds wa.me links from LK.config.whatsapp and flags messages whose encoded URL
 * exceeds ~1800 characters so the UI can warn the user and suggest copying.
 */
(function (LK) {
  'use strict';

  var MAX_SAFE_URL_LENGTH = 1800;

  /**
   * Build a WhatsApp click-to-chat URL and check length safety
   * @param {string} message
   * @returns {{ url: string, isTooLong: boolean, length: number }}
   */
  function buildWhatsAppLink(message) {
    var cleanPhone = String((LK.config && LK.config.whatsapp) || '').replace(/\D/g, '');
    var encoded = encodeURIComponent(message || '');
    var url = 'https://wa.me/' + cleanPhone + '?text=' + encoded;
    return {
      url: url,
      isTooLong: url.length > MAX_SAFE_URL_LENGTH,
      length: url.length
    };
  }

  LK.buildWhatsAppLink = buildWhatsAppLink;
})(window.LK = window.LK || {});
