/* Solo.Pov — mobilni meni (burger) za sirovine <=980px.
   Markup se zgradi iz obstojecega <nav>, zato so povezave in prevodi
   (data-i18n) vedno enaki kot na namizju. */
(function () {
  'use strict';

  var LABELS = {
    sl: { menu: 'Meni', close: 'Zapri meni', nav: 'Mobilna navigacija' },
    ru: { menu: 'Меню', close: 'Закрыть меню', nav: 'Мобильная навигация' },
    en: { menu: 'Menu', close: 'Close menu', nav: 'Mobile navigation' },
    de: { menu: 'Menü', close: 'Menü schließen', nav: 'Mobile Navigation' }
  };

  var docEl = document.documentElement;
  var MQ = window.matchMedia ? window.matchMedia('(max-width: 980px)') : null;
  var hdr = null, nav = null, panel = null, list = null, langSlot = null, ctaSlot = null;
  var scrim = null, toggle = null, langGroup = null, langHome = null;
  var cloned = [], ctaSrc = null, ctaClone = null;
  var isOpen = false, closeTimer = null, lastFocus = null, built = false;

  function lang() {
    var l = (docEl.getAttribute('lang') || 'sl').toLowerCase().slice(0, 2);
    return LABELS[l] ? l : 'sl';
  }
  function t(key) { return LABELS[lang()][key]; }
  function mqOn() { return !MQ || MQ.matches; }

  function init() {
    if (built) return;
    var headers = document.querySelectorAll('header');
    for (var i = 0; i < headers.length && !hdr; i++) {
      var h = headers[i].querySelector('.hdr');
      if (h && h.querySelector('nav')) hdr = h;
    }
    if (!hdr) return;
    nav = hdr.querySelector('nav');
    if (!nav) return;
    document.body.classList.add('mnav-ready');
    build();
    bind();
    if (mqOn()) moveLang(true);
    applyLabels();
    syncAll();
    built = true;
  }

  function build() {
    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'mnav-toggle';
    toggle.setAttribute('aria-controls', 'mnavPanel');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<span></span><span></span><span></span>';
    toggle.addEventListener('click', function () { isOpen ? close() : open(); });

    panel = document.createElement('div');
    panel.className = 'mnav-panel';
    panel.id = 'mnavPanel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    var inner = document.createElement('div');
    inner.className = 'mnav-inner';
    list = document.createElement('nav');
    list.className = 'mnav-list';
    ctaSlot = document.createElement('div');
    ctaSlot.className = 'mnav-cta';
    langSlot = document.createElement('div');
    langSlot.className = 'mnav-lang-slot';
    langSlot.hidden = true;
    inner.appendChild(list);
    inner.appendChild(ctaSlot);
    inner.appendChild(langSlot);
    panel.appendChild(inner);

    hdr.appendChild(toggle);
    hdr.appendChild(panel);

    scrim = document.createElement('div');
    scrim.className = 'mnav-scrim';
    scrim.hidden = true;
    document.body.appendChild(scrim);

    var links = nav.querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
      var src = links[i];
      var a = document.createElement('a');
      a.setAttribute('href', src.getAttribute('href') || '#');
      if (src.getAttribute('target')) a.setAttribute('target', src.getAttribute('target'));
      if (src.getAttribute('rel')) a.setAttribute('rel', src.getAttribute('rel'));
      if (src.getAttribute('style')) a.setAttribute('style', src.getAttribute('style'));
      if (src.getAttribute('data-i18n')) a.setAttribute('data-i18n', src.getAttribute('data-i18n'));
      if (src.getAttribute('aria-current')) a.setAttribute('aria-current', src.getAttribute('aria-current'));
      a.textContent = src.textContent;
      list.appendChild(a);
      cloned.push(a);
    }

    var kids = hdr.children;
    for (var k = 0; k < kids.length; k++) {
      var el = kids[k];
      if (el.classList && el.classList.contains('btn') && !el.classList.contains('ghost') && el !== toggle) {
        if (!ctaSrc) ctaSrc = el;
      }
    }
    if (ctaSrc) {
      ctaClone = ctaSrc.cloneNode(true);
      ctaClone.removeAttribute('id');
      ctaSlot.appendChild(ctaClone);
    }
  }

  function findLangGroup() {
    var wanted = ['langbox', 'an-lang', 'tc-lang'];
    for (var i = 0; i < hdr.children.length; i++) {
      var c = hdr.children[i];
      if (!c.classList) continue;
      for (var j = 0; j < wanted.length; j++) if (c.classList.contains(wanted[j])) return c;
    }
    return null;
  }

  function moveLang(intoPanel) {
    if (!langGroup) langGroup = findLangGroup();
    if (!langGroup) return;
    if (intoPanel) {
      if (!langHome) langHome = { parent: langGroup.parentNode, next: langGroup.nextSibling };
      if (langGroup.parentNode !== langSlot) langSlot.appendChild(langGroup);
      langSlot.hidden = false;
    } else {
      if (langHome && langHome.parent) langHome.parent.insertBefore(langGroup, langHome.next);
      langHome = null;
      langSlot.hidden = true;
    }
  }

  function syncAll() {
    var links = nav.querySelectorAll('a');
    for (var i = 0; i < links.length && i < cloned.length; i++) {
      var src = links[i], dst = cloned[i];
      if (dst.textContent !== src.textContent) dst.textContent = src.textContent;
      var href = src.getAttribute('href');
      if (href && dst.getAttribute('href') !== href) dst.setAttribute('href', href);
    }
    if (ctaSrc && ctaClone && ctaClone.textContent !== ctaSrc.textContent) {
      ctaClone.textContent = ctaSrc.textContent;
    }
  }

  function applyLabels() {
    if (!panel) return;
    panel.setAttribute('aria-label', t('menu'));
    list.setAttribute('aria-label', t('nav'));
    toggle.setAttribute('aria-label', isOpen ? t('close') : t('menu'));
    toggle.setAttribute('title', isOpen ? t('close') : t('menu'));
  }

  function open() {
    if (isOpen || !built) return;
    clearTimeout(closeTimer);
    isOpen = true;
    lastFocus = document.activeElement;
    panel.hidden = false;
    scrim.hidden = false;
    panel.style.maxHeight = Math.max(220, window.innerHeight - hdr.getBoundingClientRect().height - 6) + 'px';
    requestAnimationFrame(function () {
      panel.classList.add('is-open');
      scrim.classList.add('is-open');
    });
    toggle.setAttribute('aria-expanded', 'true');
    applyLabels();
    document.body.classList.add('mnav-open');
    var first = list.querySelector('a');
    if (first) setTimeout(function () { first.focus(); }, 40);
  }

  function close(silent) {
    if (!isOpen) return;
    isOpen = false;
    panel.classList.remove('is-open');
    scrim.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    applyLabels();
    document.body.classList.remove('mnav-open');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      panel.hidden = true;
      scrim.hidden = true;
    }, 200);
    if (!silent) {
      var back = lastFocus && lastFocus.focus && document.contains(lastFocus) ? lastFocus : toggle;
      if (back && back.focus && back.offsetParent !== null) back.focus();
    }
    lastFocus = null;
  }

  function trap(e) {
    if (!isOpen || e.key !== 'Tab') return;
    var nodes = panel.querySelectorAll('a[href],button:not([disabled])');
    if (!nodes.length) return;
    var first = nodes[0], last = nodes[nodes.length - 1], act = document.activeElement;
    if (e.shiftKey && (act === first || act === toggle)) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && act === last) {
      e.preventDefault(); first.focus();
    }
  }

  function bind() {
    scrim.addEventListener('click', function () { close(); });
    panel.addEventListener('keydown', trap);
    list.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a') : null;
      if (a) close(true);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) { e.preventDefault(); close(); }
    });
    if (MQ) {
      var onChange = function () {
        if (MQ.matches) { moveLang(true); }
        else { close(true); moveLang(false); }
      };
      if (MQ.addEventListener) MQ.addEventListener('change', onChange);
      else if (MQ.addListener) MQ.addListener(onChange);
    }
    window.addEventListener('orientationchange', function () { if (isOpen) close(true); });

    if (window.MutationObserver) {
      new MutationObserver(function () {
        applyLabels(); syncAll();
        setTimeout(syncAll, 120);
      }).observe(docEl, { attributes: true, attributeFilter: ['lang'] });
    }
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-lang-btn],[data-l]') : null;
      if (!b) return;
      setTimeout(function () { applyLabels(); syncAll(); }, 30);
      setTimeout(syncAll, 300);
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
