/*!
 * side-rays.js — live "side rays" light background for solopov.si
 *
 * Ported to plain JavaScript + WebGL2 from the "SideRays" component
 * in React Bits by David Haz:
 *   source:  https://github.com/DavidHDev/react-bits/blob/main/src/content/Backgrounds/SideRays/SideRays.jsx
 *   project: https://reactbits.dev
 *   license: MIT + Commons Clause License Condition v1.0
 *            https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md
 * Copyright (c) 2026 David Haz.
 *
 * Changes for solopov.si: no React or build step, canvas fixed behind the
 * content, rays from the top-left in brand gold, lower render resolution and
 * no pointer tracking on phones, pause when the tab is hidden. If WebGL2 is
 * unavailable or the visitor prefers reduced motion, the original photo rays
 * in style.css stay untouched.
 */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var PIXEL_BUDGET = 2.4e6;
  var IS_MOBILE = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;

  // top-left, matching the previous photo layer
  var FRAME = { flipX: 1, flipY: 0, side: 0 };

  var VERTEX = '#version 300 es\n' +
    'const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));\n' +
    'void main() {\n' +
    '  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);\n' +
    '}';

  var FRAGMENT = [
    '#version 300 es',
    'precision highp float;',
    'uniform vec2 uResolution;',
    'uniform float uTime;',
    'uniform vec3 uColorA;',
    'uniform vec3 uColorB;',
    'uniform float uBlend;',
    'uniform float uIntensity;',
    'uniform float uSpread;',
    'uniform float uDensity;',
    'uniform float uSharpness;',
    'uniform float uFalloff;',
    'uniform float uGlow;',
    'uniform float uSaturation;',
    'uniform float uDust;',
    'uniform float uOpacity;',
    'uniform float uReveal;',
    'uniform float uLight;',
    'uniform vec3 uFrame;',
    'uniform float uAim;',
    'uniform vec3 uFocus;',
    'uniform float uSway;',
    'out vec4 fragColor;',
    '',
    'float hash(vec2 p) {',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',
    '',
    'float noise(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = p - i;',
    '  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);',
    '  float a = hash(i);',
    '  float b = hash(i + vec2(1.0, 0.0));',
    '  float c = hash(i + vec2(0.0, 1.0));',
    '  float d = hash(i + vec2(1.0, 1.0));',
    '  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);',
    '}',
    '',
    'float shafts(float u, float t, float seed, float aa) {',
    '  float sway = (0.4 * sin(t * 0.31 + seed) + 0.24 * sin(t * 0.17 + seed * 2.3)) * uSway;',
    '  float n = 0.7 * noise(vec2(u + sway + seed, t * 0.3)) + 0.3 * noise(vec2(u * 2.4 + sway * 1.5 + seed * 1.7, t * 0.45 + 3.0));',
    '  float width = mix(0.5, 0.1, uSharpness);',
    '  float s = mix(smoothstep(0.5 - width, 0.5 + width, n), 0.5, aa);',
    '  return mix(0.05, 1.0, s);',
    '}',
    '',
    'float motes(vec2 p, float cell, float t, float seed) {',
    '  p += vec2(t * 0.021, -t * 0.013) + seed * 7.31;',
    '  vec2 grid = p / cell;',
    '  vec2 id = floor(grid);',
    '  vec2 f = grid - id;',
    '  float h = hash(id + seed);',
    '  if (h > 0.5) return 0.0;',
    '  vec2 center = 0.25 + 0.5 * vec2(hash(id + 1.7 + seed), hash(id + 3.1 + seed));',
    '  center += 0.1 * vec2(sin(t * 0.7 + h * 31.0), cos(t * 0.6 + h * 23.0));',
    '  float size = mix(0.035, 0.09, hash(id + 5.3 + seed));',
    '  float edge = length(fwidth(grid)) * 0.7;',
    '  float twinkle = 0.55 + 0.45 * sin(t * 1.9 + h * 41.0);',
    '  return (1.0 - smoothstep(size - edge, size + edge, length(f - center))) * twinkle;',
    '}',
    '',
    'void main() {',
    '  float aspect = uResolution.x / uResolution.y;',
    '  vec2 q = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;',
    '  if (uFrame.x > 0.5) q.x = -q.x;',
    '  if (uFrame.y > 0.5) q.y = -q.y;',
    '  vec2 source = uFrame.z > 0.5 ? vec2(aspect * 0.5 + 0.42, 0.3) : vec2(aspect * 0.5 + 0.1, 0.62);',
    '  float heading = (uFrame.z > 0.5 ? 3.42 : -2.48) + uAim + 0.035 * sin(uTime * 0.21) * uSway;',
    '  vec2 v = q - source;',
    '  float r = length(v);',
    '  float angle = mod(atan(v.y, v.x) - heading + 3.14159265, 6.28318531) - 3.14159265;',
    '  float t = uTime;',
    '  float u = angle * uDensity;',
    '  float aa = smoothstep(0.12, 0.45, fwidth(u));',
    '  float offset = uSpread * 0.22;',
    '  float fanA = exp(-pow((angle + offset) / uSpread, 2.0) * 1.4);',
    '  float fanB = exp(-pow((angle - offset) / (uSpread * 1.15), 2.0) * 1.4);',
    '  float focus = 1.0 + uFocus.z * exp(-pow((angle - uFocus.x) / uFocus.y, 2.0));',
    '  float lightA = fanA * shafts(u, t, 0.0, aa) * focus;',
    '  float lightB = fanB * shafts(u * 0.83, t * 0.6, 17.0, aa) * focus;',
    '  float reach = 1.0 / (1.0 + pow(r / 0.4, uFalloff));',
    '  vec3 glowColor = mix(uColorA, uColorB, uBlend);',
    '  vec3 light = (uColorA * lightA * (1.0 - uBlend) + uColorB * lightB * uBlend) * 2.0 * reach;',
    '  light += glowColor * uGlow * exp(-pow(r / 0.4, 2.0));',
    '  if (uDust > 0.0) {',
    '    float sparkle = motes(q, 0.06, t, 0.0) + 0.7 * motes(q, 0.038, t * 0.8, 9.0);',
    '    light += mix(glowColor, vec3(1.0), 0.6) * sparkle * (lightA + lightB) * reach * uDust * 2.5;',
    '  }',
    '  light *= uIntensity * (1.0 - smoothstep(uReveal * 2.6 - 0.45, uReveal * 2.6, r)) * smoothstep(0.0, 0.35, uReveal);',
    '  float gray = dot(light, vec3(0.2126, 0.7152, 0.0722));',
    '  light = max(mix(vec3(gray), light, uSaturation), 0.0);',
    '  float peak = max(light.r, max(light.g, light.b));',
    '  float grain = (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;',
    '  if (uLight > 0.5) {',
    '    vec3 ink = pow(light / max(peak, 1e-4), vec3(2.0)) * 0.75;',
    '    float alpha = clamp(pow(1.0 - exp(-peak * 2.6), 2.5) * 0.9 * uOpacity + grain, 0.0, 1.0);',
    '    fragColor = vec4(pow(ink, vec3(1.0 / 2.2)) * alpha, alpha);',
    '    return;',
    '  }',
    '  float mapped = 1.0 - exp(-peak);',
    '  vec3 tone = light * (mapped / max(peak, 1e-4));',
    '  tone = mix(tone, vec3(mapped), smoothstep(0.7, 1.0, mapped) * 0.55);',
    '  vec3 shown = clamp(tone * uOpacity, 0.0, 1.0);',
    '  float alpha = max(shown.r, max(shown.g, shown.b));',
    '  vec3 color = clamp(shown * alpha + grain, 0.0, 1.0);',
    '  fragColor = vec4(min(color, vec3(alpha)), alpha);',
    '}'
  ].join('\n');

  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function parseColor(value) {
    var text = String(value || '').trim();
    var hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
    if (hex) {
      var full = hex[1].length === 3 ? hex[1].replace(/./g, function (d) { return d + d; }) : hex[1];
      return [0, 2, 4].map(function (i) { return parseInt(full.slice(i, i + 2), 16) / 255; });
    }
    return [1, 1, 1];
  }

  function compile(gl, type, source) {
    var shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      if (window.console) console.warn('[side-rays] shader:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function link(gl) {
    var vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    var fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    var program = vertex && fragment ? gl.createProgram() : null;
    if (!vertex || !fragment || !program) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      return null;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (window.console) console.warn('[side-rays] link:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    var uniforms = {};
    var count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < count; i++) {
      var info = gl.getActiveUniform(program, i);
      if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
    }
    return { program: program, uniforms: uniforms };
  }

  function init() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.__soloSideRays) return;

    var canvas = document.createElement('canvas');
    canvas.id = 'sideRaysCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block';
    var probe = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: IS_MOBILE ? 'low-power' : 'high-performance'
    });
    if (!probe) return;
    var shader = link(probe);
    if (!shader) return;

    // settings: gold brand tones, rays from the top-left
    var S = {
      colorA: parseColor('#FFD400'),
      colorB: parseColor('#FFB74A'),
      blend: 0.45,
      speed: 1.0,          // 2.5 * 0.4
      intensity: 1.5,      // 2 * 0.75
      spread: 0.45,        // 2 * 0.225
      density: 5,
      sharpness: 0.5,
      falloff: 1.6,
      glow: 1.2,           // 1 * 1.2
      saturation: 1,
      dust: 0.45,
      opacity: 1,
      followMouse: !IS_MOBILE,
      mouseInfluence: 0.5,
      maxRatio: IS_MOBILE ? 0.5 : 2
    };
    if (IS_MOBILE) {
      // phones: keep the glow atmospheric instead of washing out the text
      S.intensity = 0.95;
      S.glow = 0.75;
      S.dust = 0.3;
      S.opacity = 0.9;
    }

    var gl = probe;
    var vao = gl.createVertexArray();
    var size = { width: 1, height: 1 };
    var pointer = { x: 0, y: 0, inside: false };
    var aim = { value: 0, velocity: 0 };
    var focus = { angle: 0, strength: 0 };
    var time = Math.random() * 100;
    var reveal = 0;
    var raf = 0;
    var last = 0;
    var pageVisible = document.visibilityState !== 'hidden';
    var lost = false;
    var started = false;
    var mobileFrameMs = 1000 / 30;

    function applyResize() {
      var vw = Math.max(1, window.innerWidth);
      var vh = Math.max(1, window.innerHeight);
      var ratio = Math.min(window.devicePixelRatio || 1, S.maxRatio, Math.sqrt(PIXEL_BUDGET / (vw * vh)));
      if (IS_MOBILE) ratio = Math.min(ratio, 0.5);
      ratio = Math.max(ratio, 0.25);
      var width = Math.max(1, Math.round(vw * ratio));
      var height = Math.max(1, Math.round(vh * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      size.width = vw;
      size.height = vh;
    }

    function pointerAngle() {
      var x = (pointer.x - size.width / 2) / size.height;
      var y = (size.height / 2 - pointer.y) / size.height;
      if (FRAME.flipX) x = -x;
      if (FRAME.flipY) y = -y;
      var aspect = size.width / size.height;
      var source = [aspect * 0.5 + 0.1, 0.62];
      var heading = -2.48;
      var angle = Math.atan2(y - source[1], x - source[0]) - heading;
      return ((((angle + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
    }

    function frame(now) {
      raf = 0;
      if (lost) return;
      var dt = clamp((now - last) / 1000 || 0, 0, 0.05);
      if (IS_MOBILE && last && (now - last) < mobileFrameMs) {
        raf = requestAnimationFrame(frame);
        return;
      }
      last = now;
      time += dt * S.speed;
      if (reveal < 1) reveal = Math.min(1, reveal + dt / 1.6);

      var tracking = S.followMouse && pointer.inside;
      var pointed = tracking ? pointerAngle() : 0;
      var target = tracking ? clamp(pointed, -S.spread, S.spread) * S.mouseInfluence : 0;
      var focusTarget = tracking ? S.mouseInfluence : 0;
      var ease = 1 - Math.exp(-dt * 6);
      if (tracking) focus.angle += (clamp(pointed - aim.value, -S.spread * 1.5, S.spread * 1.5) - focus.angle) * ease;
      focus.strength += (focusTarget - focus.strength) * ease;
      var stiffness = 18;
      var damping = 2 * Math.sqrt(stiffness);
      aim.velocity += ((target - aim.value) * stiffness - aim.velocity * damping) * dt;
      aim.value += aim.velocity * dt;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(shader.program);
      gl.bindVertexArray(vao);
      var u = shader.uniforms;
      gl.uniform2f(u.uResolution, canvas.width, canvas.height);
      gl.uniform1f(u.uTime, time);
      gl.uniform3f(u.uColorA, S.colorA[0], S.colorA[1], S.colorA[2]);
      gl.uniform3f(u.uColorB, S.colorB[0], S.colorB[1], S.colorB[2]);
      gl.uniform1f(u.uBlend, S.blend);
      gl.uniform1f(u.uIntensity, S.intensity);
      gl.uniform1f(u.uSpread, S.spread);
      gl.uniform1f(u.uDensity, S.density);
      gl.uniform1f(u.uSharpness, S.sharpness);
      gl.uniform1f(u.uFalloff, S.falloff);
      gl.uniform1f(u.uGlow, S.glow);
      gl.uniform1f(u.uSaturation, S.saturation);
      gl.uniform1f(u.uDust, S.dust);
      gl.uniform1f(u.uOpacity, S.opacity);
      gl.uniform1f(u.uReveal, 1 - Math.pow(1 - reveal, 3));
      gl.uniform1f(u.uLight, 0);
      gl.uniform3f(u.uFrame, FRAME.flipX, FRAME.flipY, FRAME.side);
      gl.uniform1f(u.uAim, aim.value);
      gl.uniform3f(u.uFocus, focus.angle, Math.max(0.06, S.spread * 0.25), focus.strength * 1.4);
      gl.uniform1f(u.uSway, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (!started) {
        started = true;
        document.documentElement.classList.add('sr-on');
      }
      if (pageVisible) raf = requestAnimationFrame(frame);
    }

    function wake() {
      if (raf || lost || !pageVisible) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    }

    function onPointerMove(event) {
      if (!S.followMouse) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.inside = true;
      wake();
    }
    function onLeave() { pointer.inside = false; wake(); }

    function onVisibility() {
      pageVisible = document.visibilityState !== 'hidden';
      if (!pageVisible) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      } else {
        wake();
      }
    }

    var resizeTimer = 0;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        applyResize();
        if (started) { last = 0; wake(); }
      }, 150);
    }

    function onLost(event) {
      event.preventDefault();
      lost = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      document.documentElement.classList.remove('sr-on');
    }
    function onRestored() {
      lost = false;
      var ctx = canvas.getContext('webgl2');
      if (!ctx) return;
      gl = ctx;
      shader = link(gl);
      if (!shader) return;
      started = false;
      applyResize();
      wake();
    }

    if (S.followMouse) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') onLeave(); }, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    document.body.appendChild(canvas);
    applyResize();
    // draw the first frame synchronously so the photo layer never flashes out
    frame(performance.now());

    window.__soloSideRays = {
      destroy: function () {
        if (raf) cancelAnimationFrame(raf);
        document.documentElement.classList.remove('sr-on');
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('orientationchange', onResize);
        document.removeEventListener('visibilitychange', onVisibility);
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        window.__soloSideRays = null;
      }
    };
    window.__soloSideRaysReady = true;
  }

  // Defer WebGL setup until the page has painted and the browser is idle.
  // This keeps shader compilation and the first draw off the critical path.
  function schedule() {
    var run = function () {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(function () { init(); }, { timeout: 1500 });
      } else {
        window.setTimeout(init, 300);
      }
    };
    if (document.readyState === 'complete') run();
    else window.addEventListener('load', run, { once: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule);
  } else {
    schedule();
  }
})();
