/* Solo.Pov — soglasje za piškotke + Google Analytics/Google Ads + Meta Pixel
   Naloži se šele po privolitvi. Pred privolitvijo velja Consent Mode v2 (denied). */
(function () {
  var KEY = 'solo_consent_v1';
  var cfg = window.SOLO_CONFIG || window.CONFIG || {};
  var an = cfg.analytics || {};
  var gaId = an.ga4 || 'G-1CY1DLCCV9';
  var adsId = an.googleAds || 'AW-18616168440';
  var pixelId = an.metaPixel || '2502882293571816';
  var lang = (document.documentElement.lang || 'sl').slice(0, 2);

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function () { window.dataLayer.push(arguments); };
  }
  /* Consent Mode v2: privzeto zavrnjeno, dokler obiskovalec ne klikne »Sprejmi«. */
  if (!window.__soloConsentDefaultSet) {
    try {
      window.gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied'
      });
    } catch (e) {}
    window.__soloConsentDefaultSet = true;
  }

  function loadGA() {
    if (window.__soloGaLoaded) return;
    window.__soloGaLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(adsId || gaId);
    document.head.appendChild(s);
    window.gtag('js', new Date());
    if (adsId) window.gtag('config', adsId, { anonymize_ip: true });
    if (gaId) window.gtag('config', gaId, { anonymize_ip: true });
  }

  /* Microsoft Clarity: naloži se šele po soglasju, brez osebnih podatkov. */
  function loadClarity() {
    if (window.__soloClarityLoaded) return;
    window.__soloClarityLoaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'zpi30d67qs');
    window.clarity('consent');
  }

  /* Meta Pixel: brez zahteve do Facebooka pred soglasjem. */
  function loadMeta() {
    if (!pixelId || window.__soloFbLoaded) return;
    window.__soloFbLoaded = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('set', 'autoConfig', false, pixelId);
    window.fbq('init', pixelId, {}, { autoConfig: false });
    window.fbq('consent', 'grant');
    window.fbq('track', 'PageView');
  }

  function grant() {
    try {
      window.gtag('consent', 'update', {
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted',
        analytics_storage: 'granted'
      });
    } catch (e) {}
    loadGA();
    loadMeta();
    loadClarity();
  }

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function banner() {
    if (stored()) return;
    var T = {
      sl: { text: 'Uporabljamo nujne piškotke za delovanje strani. Analitične in oglaševalske piškotke (Google Analytics, Meta) naložimo le z vašim soglasjem.', yes: 'Sprejmite', no: 'Zavrnite', more: 'Politika zasebnosti' },
      ru: { text: 'Мы используем обязательные cookie для работы сайта. Аналитические и рекламные cookie (Google Analytics, Meta) подключаем только с вашего согласия.', yes: 'Принять', no: 'Отклонить', more: 'Политика конфиденциальности' },
      en: { text: 'We use essential cookies to make the site work. Analytics and advertising cookies (Google Analytics, Meta) are loaded only with your consent.', yes: 'Accept', no: 'Decline', more: 'Privacy policy' },
      de: { text: 'Wir verwenden notwendige Cookies für den Betrieb der Website. Analyse- und Werbe-Cookies (Google Analytics, Meta) laden wir nur mit Ihrer Einwilligung.', yes: 'Akzeptieren', no: 'Ablehnen', more: 'Datenschutzerklärung' }
    };
    var t = T[lang] || T.sl;
    var d = document.createElement('div');
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Cookies');
    d.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:720px;margin:0 auto;padding:16px 18px;border-radius:14px;background:#141416;color:#F4F3EF;border:1px solid #2A2A2E;box-shadow:0 10px 40px rgba(0,0,0,.45);font:14px/1.5 Inter,system-ui,sans-serif;display:flex;gap:12px;flex-wrap:wrap;align-items:center';
    d.innerHTML = '<div style="flex:1 1 320px">' + t.text + ' <a href="/pages/zasebnost.html" style="color:#FFD400">' + t.more + '</a></div>' +
      '<div style="display:flex;gap:10px;flex:1 1 240px">' +
      '<button type="button" data-c="1" style="flex:1 1 0;min-width:0;padding:11px 16px;border-radius:999px;border:1px solid transparent;background:#FFD400;color:#111003;min-height:44px;font:inherit;font-weight:600;cursor:pointer">' + t.yes + '</button>' +
      '<button type="button" data-c="0" style="flex:1 1 0;min-width:0;padding:11px 16px;border-radius:999px;border:1px solid #2A2A2E;background:transparent;color:#F4F3EF;min-height:44px;font:inherit;cursor:pointer">' + t.no + '</button>' +
      '</div>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-c]');
      if (!b) return;
      var ok = b.getAttribute('data-c') === '1';
      store(ok ? 'granted' : 'denied');
      if (ok) grant();
      d.remove();
    });
    document.body.appendChild(d);
  }

  var FB_EVENTS = { quiz_start: 'QuizStart', click_telegram: 'Contact', click_email: 'Contact', click_phone: 'Contact', click_whatsapp: 'Contact' };

  window.soloTrack = function (name, params) {
    try {
      if (window.__soloGaLoaded && typeof window.gtag === 'function') {
        window.gtag('event', name, params || {});
      }
    } catch (e) {}
    try {
      if (window.__soloFbLoaded && typeof window.fbq === 'function' && FB_EVENTS[name]) {
        var p = {};
        if (params && params.form) p.content_name = params.form;
        if (params && params.branch) p.content_category = params.branch;
        window.fbq('track', FB_EVENTS[name], p);
      }
    } catch (e) {}
  };

  /* Konverzija »zahteva poslana« — kliči samo po uspešnem odgovoru strežnika, enkrat na oddajo. */
  window.soloTrackLead = function (formName) {
    try {
      if (window.__soloGaLoaded && typeof window.gtag === 'function') {
        window.gtag('event', 'conversion', {
          'send_to': 'AW-18616168440/xNJqCLmt_cUdEPjf8KxF',
          'value': 1.0,
          'currency': 'EUR'
        });
      }
    } catch (e) {}
    try {
      if (window.__soloFbLoaded && typeof window.fbq === 'function') {
        window.fbq('track', 'Lead', { content_name: formName || 'obrazec' });
      }
    } catch (e) {}
    try {
      if (typeof window.clarity === 'function') {
        window.clarity('set', 'lead', formName || 'obrazec');
        window.clarity('upgrade', 'lead');
      }
    } catch (e) {}
  };

  /* Napake obrazcev: v analitiko gre samo ime obrazca in razlog, nikoli vneseni podatki. */
  window.soloFormError = function (formName, reason) {
    reason = reason || 'unknown';
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'form_error', { form: formName || 'obrazec', reason: reason });
      }
    } catch (e) {}
    try {
      if (typeof window.clarity === 'function') {
        window.clarity('event', 'form_error_' + reason);
        window.clarity('set', 'form_error', reason);
      }
    } catch (e) {}
  };

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) { if (window.soloTrack) window.soloTrack('click_whatsapp', { form: 'whatsapp' }); }
    else if (/^https?:\/\/(t\.me|telegram\.me)\//i.test(href)) { if (window.soloTrack) window.soloTrack('click_telegram', { form: 'telegram' }); }
    else if (/^mailto:/i.test(href)) { if (window.soloTrack) window.soloTrack('click_email', { form: 'email' }); }
    else if (/^tel:/i.test(href)) { if (window.soloTrack) window.soloTrack('click_phone', { form: 'phone' }); }
  }, true);

  /* Polja z osebnimi podatki: Clarity jih ne beleži (tudi dinamično dodana). */
  function maskSensitive(root) {
    try {
      var list = [];
      if (root && root.nodeType === 1 && /^(input|textarea|select)$/i.test(root.tagName)) list.push(root);
      var scope = root || document;
      var nodes = scope.querySelectorAll ? scope.querySelectorAll('input, textarea, select') : [];
      for (var k = 0; k < nodes.length; k++) list.push(nodes[k]);
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        var type = (el.getAttribute('type') || '').toLowerCase();
        if (type === 'checkbox' || type === 'radio' || type === 'hidden' || type === 'submit' || type === 'button') continue;
        /* Polje z izrecnim dovoljenjem (npr. naslov strani) ostane vidno v Clarity. */
        if (el.getAttribute('data-clarity-unmask') === 'true') { el.removeAttribute('data-clarity-mask'); continue; }
        el.setAttribute('data-clarity-mask', 'true');
      }
    } catch (e) {}
  }

  function watchForms() {
    maskSensitive(document);
    if (typeof MutationObserver === 'undefined') return;
    try {
      new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) {
          var added = muts[i].addedNodes || [];
          for (var j = 0; j < added.length; j++) {
            if (added[j].nodeType === 1) maskSensitive(added[j]);
          }
        }
      }).observe(document.body || document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }

  function start() { watchForms(); banner(); }

  if (stored() === 'granted') { grant(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
