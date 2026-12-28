/* Solo.Pov — stran AI telefonski asistent: jezik, predvajalnik, obrazec */
(function () {
  'use strict';
  var CFG = window.TF_CONFIG || {};
  var ALL = window.TF_I18N, META = window.TF_META;
  var L = 'sl', D = ALL.sl;
  function $(id) { return document.getElementById(id); }
  function track(name, params) { if (window.soloTrack) window.soloTrack(name, params || {}); }

  /* ---------- jezik: ?lang= ima prednost, UTM oznake v naslovu ostanejo ---------- */
  function pickLang() {
    var l = new URLSearchParams(location.search).get('lang') || '';
    if (!l) { try { l = localStorage.getItem('solo-lang') || ''; } catch (e) {} }
    l = String(l).toLowerCase().slice(0, 2);
    return ALL.hasOwnProperty(l) ? l : 'sl';
  }
  function setMeta(sel, v) { var m = document.querySelector(sel); if (m) m.setAttribute('content', v); }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  function applyLang(l) {
    L = l; D = ALL[l];
    try { localStorage.setItem('solo-lang', l); } catch (e) {}
    document.documentElement.lang = l;
    document.title = META[l].title;
    setMeta('meta[name="description"]', META[l].desc);
    setMeta('meta[property="og:title"]', META[l].title);
    setMeta('meta[property="og:description"]', META[l].desc);
    each('[data-i18n]', function (el) { var k = el.getAttribute('data-i18n'); if (D[k]) el.textContent = D[k]; });
    each('[data-i18n-html]', function (el) { var k = el.getAttribute('data-i18n-html'); if (D[k]) el.innerHTML = D[k]; });
    each('.tf-lang button', function (b) {
      var on = b.getAttribute('data-l') === l;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    each('[data-err]', function (el) { el.textContent = D[el.getAttribute('data-err')]; });
    $('tfSeek').setAttribute('aria-label', D['demo.seek']);
    playLabel();
  }

  /* ---------- predvajalnik ---------- */
  var audio = null, played = false, playBtn = $('tfPlay'), seek = $('tfSeek'), time = $('tfTime'), msg = $('tfAudioMsg');
  function playLabel() { playBtn.setAttribute('aria-label', D[audio && !audio.paused ? 'demo.pause' : 'demo.play']); }
  function mmss(s) { s = Math.floor(isFinite(s) ? s : 0); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function showTime() {
    time.textContent = mmss(audio.currentTime) + (isFinite(audio.duration) ? ' / ' + mmss(audio.duration) : '');
    if (audio.duration) seek.value = audio.currentTime / audio.duration * 100;
    seek.setAttribute('aria-valuetext', time.textContent);
  }
  function audioError() {
    playBtn.disabled = true; seek.disabled = true; playBtn.classList.remove('on');
    msg.setAttribute('data-i18n', 'demo.err'); msg.textContent = D['demo.err']; msg.hidden = false;
  }
  function initAudio() {
    if (!CFG.audio) return;
    audio = new Audio();
    audio.preload = 'metadata';
    audio.addEventListener('loadedmetadata', showTime);
    audio.addEventListener('timeupdate', showTime);
    audio.addEventListener('error', audioError);
    audio.addEventListener('play', function () {
      playBtn.classList.add('on'); playLabel();
      if (!played) { played = true; track('demo_play', { form: 'ai-telefon' }); }
    });
    audio.addEventListener('pause', function () { playBtn.classList.remove('on'); playLabel(); });
    audio.addEventListener('ended', function () { audio.currentTime = 0; });
    audio.src = CFG.audio;
    playBtn.disabled = false; seek.disabled = false; msg.hidden = true;
    playBtn.addEventListener('click', function () {
      if (!audio.paused) { audio.pause(); return; }
      var p = audio.play(); if (p && p.catch) p.catch(function () {});
    });
    seek.addEventListener('input', function () { if (audio.duration) audio.currentTime = seek.value / 100 * audio.duration; });
  }

  /* ---------- obrazec ---------- */
  var form = $('tfForm'), btn = $('tfBtn'), sending = false;
  function val(id) { return $(id).value.trim(); }
  function setErr(id, key) {
    var f = $(id), e = $(id + 'E');
    if (key) { f.setAttribute('aria-invalid', 'true'); e.setAttribute('data-err', key); e.textContent = D[key]; e.hidden = false; }
    else { f.removeAttribute('aria-invalid'); e.removeAttribute('data-err'); e.textContent = ''; e.hidden = true; }
    return !key;
  }
  function sendErr(on) {
    var e = $('tfErr');
    if (on) { e.setAttribute('data-err', 'form.eSend'); e.textContent = D['form.eSend']; } else e.removeAttribute('data-err');
    e.hidden = !on;
  }
  function contactKind(v) {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'email';
    var digits = v.replace(/\D/g, '');
    if (/^[+()\d\s\/.-]+$/.test(v) && digits.length >= 8 && digits.length <= 15) return 'telefon';
    return '';
  }
  var CHECKS = [
    ['tfName', function (v) { return v ? '' : 'form.eName'; }],
    ['tfCompany', function (v) { return v ? '' : 'form.eCompany'; }],
    ['tfIndustry', function (v) { return v ? '' : 'form.eIndustry'; }],
    ['tfContact', function (v) { return contactKind(v) ? '' : 'form.eContact'; }]
  ];
  CHECKS.forEach(function (c) {
    $(c[0]).addEventListener(c[0] === 'tfIndustry' ? 'change' : 'input', function () {
      if (this.getAttribute('aria-invalid')) setErr(c[0], c[1](val(c[0])));
    });
  });

  function buildLead() {
    var kind = contactKind(val('tfContact')), contact = val('tfContact');
    var plan = $('tfPlan').value, calls = $('tfCalls').value, goal = val('tfGoal');
    var S = ALL.sl;
    var answers = [
      { question: S['form.company'], answers: [val('tfCompany')] },
      { question: S['form.industry'], answers: [$('tfIndustry').value] }
    ];
    if (plan) answers.push({ question: S['form.plan'], answers: [plan] });
    if (calls) answers.push({ question: S['form.calls'], answers: [calls] });
    if (goal) answers.push({ question: S['form.goal'], answers: [goal] });
    return {
      id: 'lead_' + Date.now(),
      date: new Date().toISOString(),
      /* type 'contact': strežnik ne pošlje samodejnega pisma o vprašalniku in popustu. */
      type: 'contact',
      form: 'ai-telefon',
      service: 'ai-telefonski-asistent',
      interest: 'ai_automation',
      branchTitle: '[AI TELEFON] AI telefonski asistent' + (plan ? ' · ' + plan : ''),
      industry: $('tfIndustry').value,
      email: kind === 'email' ? contact : '',
      phone: kind === 'telefon' ? contact : '',
      contact: val('tfName') + ' · ' + val('tfCompany') + ' · ' + contact,
      contactChannel: kind,
      message: goal,
      notes: '[AI TELEFON] ' + val('tfCompany') + (plan ? ', paket: ' + plan : '') + (calls ? ', klicev na dan: ' + calls : '') + (goal ? ' · ' + goal : ''),
      answers: answers,
      page: '/pages/ai-telefonski-asistent.html',
      lang: L,
      marketingConsent: false,
      consentTextVersion: 'ai-telefon-2026-12',
      status: 'new'
    };
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    sendErr(false); $('tfDraftOk').hidden = true;
    var bad = null;
    CHECKS.forEach(function (c) { if (!setErr(c[0], c[1](val(c[0]))) && !bad) bad = c[0]; });
    if (bad) {
      $(bad).focus();
      if (window.soloFormError) window.soloFormError('ai-telefon', bad);
      return;
    }
    if (CFG.draft) {
      var d = $('tfDraftOk');
      d.setAttribute('data-err', 'form.draftOk'); d.textContent = D['form.draftOk']; d.hidden = false;
      return;
    }
    var crm = (window.SOLO_CONFIG && SOLO_CONFIG.crm) || {};
    if (!crm.enabled || !crm.endpoint || !window.soloSubmitLead) { sendErr(true); return; }
    sending = true; btn.disabled = true;
    btn.setAttribute('data-i18n', 'form.sending'); btn.textContent = D['form.sending'];
    window.soloSubmitLead(crm.endpoint, buildLead()).then(function () {
      track('lead_form_submit', { form: 'ai-telefon' });
      if (window.soloTrackLead) window.soloTrackLead('ai-telefon');
      form.hidden = true;
      $('tfOk').hidden = false; $('tfOk').focus();
    }).catch(function () {
      if (window.soloFormError) window.soloFormError('ai-telefon', 'send');
      sending = false; btn.disabled = false;
      btn.setAttribute('data-i18n', 'form.btn'); btn.textContent = D['form.btn'];
      sendErr(true);
    });
  });

  each('[data-plan]', function (a) {
    a.addEventListener('click', function () { $('tfPlan').value = a.getAttribute('data-plan'); });
  });

  /* ---------- osnutek, posnetek, demo številka ---------- */
  if (CFG.draft) { $('tfDraft').hidden = false; $('tfPriceDraft').hidden = false; }
  else if (!CFG.audio) {
    /* Objavljena stran brez potrjenega posnetka ne obljublja poslušanja. */
    $('primer-klica').hidden = true;
    $('tfListen').setAttribute('href', '#pogovor');
    $('tfListen').setAttribute('data-i18n', 'hero.cta2alt');
  }
  if (CFG.demoPhone) {
    var c = $('tfDemoCall');
    c.href = 'tel:' + CFG.demoPhone; c.hidden = false;
    c.addEventListener('click', function () { track('demo_call_click', { form: 'ai-telefon' }); });
  }

  initAudio();
  applyLang(pickLang());
  each('.tf-lang button', function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-l');
      applyLang(l);
      var sp = new URLSearchParams(location.search);
      sp.set('lang', l);
      try { history.replaceState(null, '', '?' + sp.toString() + location.hash); } catch (e) {}
    });
  });
  $('year').textContent = new Date().getFullYear();
})();
