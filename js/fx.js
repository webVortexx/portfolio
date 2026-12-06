// Visual layer: theme toggle, telemetry strip, cursor flashlight.
// Decorative only; the page is complete without it.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var colors = {};

  function readColors() {
    var cs = getComputedStyle(root);
    var v = function (n) { return cs.getPropertyValue(n).trim(); };
    colors = { accent: v('--accent'), ok: v('--ok'), faint: v('--faint'), line: v('--line-soft'), warn: v('--warn') };
  }
  readColors();

  // ---------- Theme toggle (dark is the default) ----------
  var toggle = document.getElementById('theme');
  var meta = document.querySelector('meta[name="theme-color"]');
  function syncToggle() {
    var dark = root.dataset.theme !== 'light';
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(!dark));
      toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (meta) meta.setAttribute('content', dark ? '#0a0f16' : '#f6f8fa');
  }
  syncToggle();
  if (toggle) toggle.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    syncToggle();
    readColors();
    if (strip) strip.redraw();
  });

  // ---------- Telemetry strip: a slow, unlabeled waveform ----------
  var strip = (function () {
    var cv = document.getElementById('pulse');
    if (!cv || !cv.getContext) return null;
    var ctx = cv.getContext('2d');
    var STEP = 6, SPEED = 22; // px per sample, px per second
    var w = 0, h = 0, dpr = 1, offset = 0, last = 0, running = false, visible = true;
    var series = [
      { key: 'accent', base: 0.58, amp: 0.16, width: 1.6, fill: true,  walk: 0, phase: Math.random() * 9, data: [] },
      { key: 'ok',     base: 0.36, amp: 0.08, width: 1.1, fill: false, walk: 0, phase: Math.random() * 9, data: [] },
      { key: 'faint',  base: 0.78, amp: 0.05, width: 1,   fill: false, walk: 0, phase: Math.random() * 9, data: [], dash: [3, 4] }
    ];
    var t = 0, spikes = [], spike = 0;

    function sample(s, isMain) {
      t += 0.045;
      s.walk = s.walk * 0.92 + (Math.random() - 0.5) * 0.06;
      var v = s.base + s.amp * (0.55 * Math.sin(t * 0.9 + s.phase) + 0.3 * Math.sin(t * 2.3 + s.phase * 2) + s.walk);
      if (isMain) {
        if (spike <= 0 && Math.random() < 0.012) spike = 1;
        if (spike > 0) { v += 0.28 * spike; spike = spike > 0.2 ? spike * 0.55 : 0; }
      }
      return Math.max(0.06, Math.min(0.94, v));
    }

    function fill() {
      var n = Math.ceil(w / STEP) + 3;
      series.forEach(function (s, i) { while (s.data.length < n) s.data.push(sample(s, i === 0)); });
    }

    function size() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fill();
    }

    function y(v) { return h - v * h; }

    function path(s) {
      ctx.beginPath();
      for (var i = 0; i < s.data.length; i++) {
        var x = i * STEP - offset, yy = y(s.data[i]);
        if (i === 0) ctx.moveTo(x, yy);
        else {
          var px = (i - 1) * STEP - offset, py = y(s.data[i - 1]);
          ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + yy) / 2);
        }
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      // guides
      ctx.strokeStyle = colors.line; ctx.lineWidth = 1; ctx.setLineDash([2, 6]);
      [0.25, 0.5, 0.75].forEach(function (g) { ctx.beginPath(); ctx.moveTo(0, Math.round(h * g) + 0.5); ctx.lineTo(w, Math.round(h * g) + 0.5); ctx.stroke(); });
      // moving time ticks
      var gap = STEP * 24, start = -(offset % gap);
      for (var gx = start; gx < w; gx += gap) { ctx.beginPath(); ctx.moveTo(Math.round(gx) + 0.5, 0); ctx.lineTo(Math.round(gx) + 0.5, h); ctx.stroke(); }
      ctx.setLineDash([]);
      // series (back to front)
      for (var k = series.length - 1; k >= 0; k--) {
        var s = series[k], c = colors[s.key];
        path(s);
        if (s.fill) {
          ctx.save();
          ctx.lineTo(w + STEP, h); ctx.lineTo(-STEP, h); ctx.closePath();
          var g = ctx.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, c); g.addColorStop(1, 'transparent');
          ctx.globalAlpha = 0.16; ctx.fillStyle = g; ctx.fill();
          ctx.restore();
          path(s);
        }
        ctx.save();
        ctx.strokeStyle = c; ctx.lineWidth = s.width; ctx.globalAlpha = s.fill ? 0.9 : 0.55;
        if (s.dash) ctx.setLineDash(s.dash);
        if (s.fill) { ctx.shadowColor = c; ctx.shadowBlur = 10; }
        ctx.stroke();
        ctx.restore();
      }
      // spike annotations on the main series
      var main = series[0].data;
      spikes.forEach(function (i) {
        if (i < 0 || i >= main.length) return;
        var x = i * STEP - offset, yy = y(main[i]);
        ctx.save();
        ctx.strokeStyle = colors.warn; ctx.globalAlpha = 0.55; ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.fillStyle = colors.warn; ctx.beginPath(); ctx.arc(x, yy, 3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }

    function advance() {
      series.forEach(function (s, i) {
        s.data.shift();
        var wasSpiking = spike > 0;
        s.data.push(sample(s, i === 0));
        if (i === 0 && !wasSpiking && spike > 0) spikes.push(s.data.length - 1);
      });
      spikes = spikes.map(function (i) { return i - 1; }).filter(function (i) { return i >= -2; });
    }

    function frame(now) {
      if (!running) return;
      var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      offset += SPEED * dt;
      while (offset >= STEP) { offset -= STEP; advance(); }
      draw();
      requestAnimationFrame(frame);
    }

    function play() {
      if (running || reduce || !visible || document.hidden) return;
      running = true; last = 0; requestAnimationFrame(frame);
    }
    function pause() { running = false; }

    size(); draw();
    addEventListener('resize', function () { size(); draw(); });
    document.addEventListener('visibilitychange', function () { document.hidden ? pause() : play(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; visible ? play() : pause(); }).observe(cv);
    }
    play();
    return { redraw: draw };
  })();

  // ---------- Cursor flashlight on the grid ----------
  if (!reduce && window.matchMedia && matchMedia('(pointer: fine)').matches) {
    var spot = document.createElement('div');
    spot.className = 'spot';
    spot.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(spot, document.body.firstChild);
    var mx = 0, my = 0, queued = false;
    var apply = function () {
      queued = false;
      spot.style.setProperty('--mx', mx + 'px');
      spot.style.setProperty('--my', my + 'px');
      spot.style.setProperty('--sy', (window.scrollY % 32) + 'px');
    };
    var queue = function () { if (!queued) { queued = true; requestAnimationFrame(apply); } };
    addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; spot.classList.add('on'); queue(); }, { passive: true });
    addEventListener('scroll', queue, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { spot.classList.remove('on'); });
  }
})();
