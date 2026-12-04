/* Root redirect to default locale. Relative target only (never canonical/site URL).
   Meta refresh + noscript link are the no-JS fallbacks. */
(function () {
  var target = '/en/';
  var lang = (document.documentElement.getAttribute('lang') || 'en').split('-')[0];
  if (lang) target = '/' + lang + '/';
  // never redirect to an external origin; always a same-site relative path
  try { location.replace(target); } catch (e) { location.href = target; }
})();
