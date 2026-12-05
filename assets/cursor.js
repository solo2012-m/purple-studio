/* Solo.Pov — shared cursor light (firefly) */
(function () {
  'use strict';
  var KEY = 'solo-ff';
  function readPos() {
    try {
      var v = sessionStorage.getItem(KEY);
      if (!v) return null;
      var p = JSON.parse(v);
      if (p && typeof p.x === 'number' && typeof p.y === 'number' && isFinite(p.x) && isFinite(p.y)) return p;
    } catch (e) {}
    return null;
  }
  function savePos(x, y) {
    try { sessionStorage.setItem(KEY, JSON.stringify({ x: Math.round(x), y: Math.round(y) })); } catch (e) {}
  }
  function init() {
    var f = document.getElementById('firefly');
    if (!f || f.getAttribute('data-cursor-ready') === '1') return;
    f.setAttribute('data-cursor-ready', '1');
    var coarse = false, reduced = false;
    try { coarse = window.matchMedia('(pointer: coarse)').matches; } catch (e) {}
    try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (coarse) { f.style.display = 'none'; return; }
    if (reduced) f.style.transition = 'none';
    var x = -600, y = -600, tx = x, ty = y, active = false, raf = null;
    function place() {
      f.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%)';
    }
    function show() {
      if (!active) { f.classList.add('on'); }
      f.style.opacity = '1';
      active = true;
    }
    function hotFrom(t) {
      if (t && t.closest && t.closest('a,button,.pick,.opt,summary,.tariff-card,.solution-card,.sol-card,.sol-tecaji-cta,.info-wrap')) f.classList.add('hot');
      else f.classList.remove('hot');
    }
    function loop() {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      place();
      if (Math.abs(tx - x) < 0.5 && Math.abs(ty - y) < 0.5) { raf = null; return; }
      raf = requestAnimationFrame(loop);
    }
    function move(e) {
      tx = e.clientX; ty = e.clientY;
      if (!active) { x = tx; y = ty; place(); show(); }
      hotFrom(e.target);
      savePos(tx, ty);
      if (!raf) raf = requestAnimationFrame(loop);
    }
    function reappear(e) {
      if (e && e.pointerType === 'touch') return;
      if (!e || typeof e.clientX !== 'number') return;
      if (!active) { tx = e.clientX; ty = e.clientY; x = tx; y = ty; place(); show(); }
    }
    var saved = readPos();
    if (saved) { tx = saved.x; ty = saved.y; x = tx; y = ty; place(); show(); }
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', reappear, { passive: true });
    document.addEventListener('pointerenter', reappear, { passive: true });
    document.addEventListener('pointerleave', function () {
      f.classList.remove('on');
      f.style.opacity = '0';
      active = false;
    });
    window.addEventListener('pageshow', function (e) {
      var p = readPos();
      if (p) { tx = p.x; ty = p.y; x = tx; y = ty; place(); active = true; f.classList.add('on'); f.style.opacity = '1'; }
      else if (e && e.persisted) { show(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
