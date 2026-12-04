/* Ship Welder Portfolio - tiny first-party enhancement.
   Theme toggle + footer-year auto sync. No external requests. No PII.
   Progressive enhancement: page works without JS. */
(function () {
  'use strict';

  var KEY = 'theme';
  var root = document.documentElement;

  function currentTheme() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  function setMetaThemeColor(theme) {
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      var media = metas[i].getAttribute('media') || '';
      if (media.indexOf('dark') !== -1) continue;
      metas[i].setAttribute('content', theme === 'dark' ? '#14171a' : '#f4f5f3');
    }
  }

  function applyTheme(theme, btn) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEY, theme); } catch (e) { /* storage unavailable */ }
    setMetaThemeColor(theme);
    if (btn) {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      var label = btn.querySelector('[data-theme-label]');
      if (label) {
        label.textContent = theme === 'dark'
          ? (btn.getAttribute('data-dark-label') || 'Dark')
          : (btn.getAttribute('data-light-label') || 'Light');
      }
    }
  }

  function syncYear() {
    var year = String(new Date().getFullYear());
    var nodes = document.querySelectorAll('[data-year]');
    for (var i = 0; i < nodes.length; i++) { nodes[i].textContent = year; }
  }

  function initNavDrawer() {
    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('site-nav');
    var closeBtn = document.getElementById('nav-close');
    var backdrop = document.getElementById('nav-backdrop');
    var main = document.getElementById('main');
    if (!toggle || !nav) return;
    var lastFocused = null;

    function focusables() {
      return Array.prototype.slice.call(nav.querySelectorAll('a[href], button:not([disabled])')).filter(function (el) { return el.offsetParent !== null || el === closeBtn; });
    }
    function openNav() {
      lastFocused = document.activeElement;
      nav.classList.add('open');
      if (backdrop) backdrop.classList.add('open');
      document.body.classList.add('nav-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', toggle.getAttribute('data-close-label') || 'Close menu');
      if (main) main.inert = true;
      var items = focusables();
      (items[0] || closeBtn || nav).focus();
    }
    function closeNav() {
      nav.classList.remove('open');
      if (backdrop) backdrop.classList.remove('open');
      document.body.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', toggle.getAttribute('data-open-label') || 'Open menu');
      if (main) main.inert = false;
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    }
    function isOpen() { return nav.classList.contains('open'); }

    toggle.addEventListener('click', function () { if (isOpen()) closeNav(); else openNav(); });
    if (closeBtn) closeBtn.addEventListener('click', closeNav);
    if (backdrop) backdrop.addEventListener('click', closeNav);
    // close when a nav link is chosen
    nav.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (a) closeNav(); });
    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); closeNav(); return; }
      if (e.key === 'Tab') {
        var items = focusables();
        if (!items.length) { e.preventDefault(); return; }
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  function initCopy() {
    var buttons = document.querySelectorAll('.copy-btn');
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          var value = btn.getAttribute('data-copy-value') || '';
          var copyLabel = btn.getAttribute('data-copy-label') || 'Copy';
          var copiedLabel = btn.getAttribute('data-copied-label') || 'Copied';
          var note = btn.getAttribute('data-copied-note') || '';
          var failMsg = btn.getAttribute('data-copy-failed') || 'Could not copy.';
          var status = btn.parentNode ? btn.parentNode.querySelector('.copy-status') : null;
          function markCopied() {
            btn.classList.add('is-copied');
            btn.setAttribute('aria-pressed', 'true');
            btn.textContent = copiedLabel;
            if (status) status.textContent = note;
          }
          function reset() {
            btn.classList.remove('is-copied');
            btn.setAttribute('aria-pressed', 'false');
            btn.textContent = copyLabel;
          }
          function fallbackCopy(text) {
            try {
              var ta = document.createElement('textarea');
              ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px';
              document.body.appendChild(ta); ta.select();
              var ok = document.execCommand('copy');
              document.body.removeChild(ta);
              return ok;
            } catch (e) { return false; }
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(value).then(function () {
              markCopied(); setTimeout(reset, 2000);
            }).catch(function () {
              if (fallbackCopy(value)) { markCopied(); setTimeout(reset, 2000); }
              else if (status) status.textContent = failMsg;
            });
          } else if (fallbackCopy(value)) { markCopied(); setTimeout(reset, 2000); }
          else if (status) status.textContent = failMsg;
        });
      })(buttons[i]);
    }
  }

  function init() {
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', currentTheme() === 'dark' ? 'true' : 'false');
      var label = btn.querySelector('[data-theme-label]');
      if (label) {
        label.textContent = currentTheme() === 'dark'
          ? (btn.getAttribute('data-dark-label') || 'Dark')
          : (btn.getAttribute('data-light-label') || 'Light');
      }
      btn.addEventListener('click', function () {
        applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', btn);
      });
    }
    syncYear();
    initNavDrawer();
    initCopy();

    // React to OS-level theme changes when user hasn't chosen explicitly.
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function () {
        var stored = null;
        try { stored = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
        if (stored !== 'dark' && stored !== 'light') {
          applyTheme(mq.matches ? 'dark' : 'light', btn);
        }
      };
      if (mq.addEventListener) { mq.addEventListener('change', onChange); }
      else if (mq.addListener) { mq.addListener(onChange); }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
