/* Runs before body render to set theme from stored choice or OS preference.
   External (not inline) so Content-Security-Policy script-src 'self' allows it. */
(function () {
  try {
    var t = localStorage.getItem('theme');
    var d = document.documentElement;
    if (t === 'dark' || t === 'light') { d.setAttribute('data-theme', t); }
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) { d.setAttribute('data-theme', 'dark'); }
  } catch (e) { /* storage unavailable */ }
})();
