/*
 * Analytics for system.businessofaesthetics.org
 *
 * Fill in the two IDs below. While either is left as a placeholder, that
 * tracker is skipped, so this file is safe to deploy before launch.
 *
 * This file is self-hosted on purpose: the site's Content-Security-Policy
 * (vercel.json) allows scripts only from this domain plus the Google and
 * Meta hosts listed there. Do not paste tracking snippets inline into the
 * HTML, they will be blocked.
 */
(function () {
  var GA4_ID = 'G-XXXXXXXXXX';      // Google Analytics 4 measurement ID
  var META_PIXEL_ID = '000000000000000'; // Meta pixel ID

  function load(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  /* Google Analytics 4 */
  if (GA4_ID && GA4_ID.indexOf('X') === -1) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID, { anonymize_ip: true });
    load('https://www.googletagmanager.com/gtag/js?id=' + GA4_ID);
  }

  /* Meta pixel */
  if (META_PIXEL_ID && /^\d{8,}$/.test(META_PIXEL_ID) && META_PIXEL_ID.replace(/0/g, '') !== '') {
    var n = window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    load('https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }
})();
