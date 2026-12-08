// Visual layer: procedural grass hills and the telemetry line.
// Decorative only (canvases are aria-hidden); the page is complete without it.
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function mix(a, b, k) { var x = hex(a), y = hex(b); return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * k); }).join(',') + ')'; }

  // Layers back → front. top/amp/heights are fractions of canvas height.
  var LAYERS = {
    hero: [
      { top: .21, amp: .10, f: .0031, hmin: .05, hmax: .10, gap: 3.4, lw: .9, body: '#a7d58a', hill: '#b4dc93', tip: '#eef8c4', pink: .4 },
      { top: .35, amp: .11, f: .0025, hmin: .07, hmax: .14, gap: 2.9, lw: 1.2, body: '#7fc256', hill: '#88c65c', tip: '#dcf08f', pink: .3 },
      { top: .51, amp: .10, f: .0020, hmin: .10, hmax: .20, gap: 2.5, lw: 1.6, body: '#58a634', hill: '#5eab38', tip: '#c5e66b', pink: .22 },
      { top: .69, amp: .08, f: .0017, hmin: .15, hmax: .28, gap: 2.2, lw: 2.1, body: '#3f8f25', hill: '#43942a', tip: '#acd853', pink: .15 },
      { top: .92, amp: .05, f: .0013, hmin: .18, hmax: .36, gap: 2.0, lw: 2.8, body: '#2f7a1b', hill: '#33801f', tip: '#9bcf45', pink: .1 }
    ],
    contact: [
      { top: .2, amp: .08, f: .0034, hmin: .06, hmax: .12, gap: 3.2, lw: 1.1, body: '#a7d58a', hill: '#b4dc93', tip: '#eef8c4', pink: .38 },
      { top: .34, amp: .08, f: .0027, hmin: .09, hmax: .18, gap: 2.7, lw: 1.5, body: '#6db748', hill: '#74bb4d', tip: '#d4ec85', pink: .26 },
      { top: .58, amp: .08, f: .0021, hmin: .15, hmax: .30, gap: 2.3, lw: 2.1, body: '#3f8f25', hill: '#44942b', tip: '#acd853', pink: .16 },
      { top: .88, amp: .05, f: .0014, hmin: .18, hmax: .34, gap: 2.0, lw: 2.7, body: '#2f7a1b', hill: '#33801f', tip: '#9bcf45', pink: .1 }
    ],
    card: [
      { top: .28, amp: .10, f: .006, hmin: .10, hmax: .2, gap: 3.0, lw: 1.1, body: '#8cc96a', hill: '#94cc70', tip: '#e2f3a8', pink: .45 },
      { top: .48, amp: .10, f: .0045, hmin: .16, hmax: .32, gap: 2.5, lw: 1.5, body: '#5aa737', hill: '#5fab3b', tip: '#c6e66d', pink: .3 },
      { top: .74, amp: .08, f: .0035, hmin: .24, hmax: .46, gap: 2.2, lw: 2.0, body: '#3a8a22', hill: '#3e8f27', tip: '#a7d54e', pink: .2 }
    ]
  };

  // Performance: skip redraws while the page is scrolling, and keep phones static.
  var scrollQuietAt = 0;
  addEventListener('scroll', function () { scrollQuietAt = performance.now() + 200; }, { passive: true });
  var lite = window.matchMedia && (matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches);
  if (navigator.connection && navigator.connection.saveData) lite = true;
  var FRAME_MS = 42; // ~24 fps is plenty for swaying grass

  function Field(cv) {
    var kind = cv.getAttribute('data-field') || 'card';
    var animate = cv.hasAttribute('data-animate') && !reduce && !lite;
    var seed = +(cv.getAttribute('data-seed') || 1);
    var ctx = cv.getContext('2d');
    var w = 0, h = 0, layers = [], t = 0, running = false, visible = true, last = 0;
    var MOVING = 2;           // only the front layers sway; the rest is cached once
    var back = null, bctx = null, dpr = 1;

    function build() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, animate ? 1.25 : 2);
      w = r.width; h = r.height;
      if (!w || !h) return;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var rand = rng(seed * 9973 + Math.round(w));
      layers = LAYERS[kind].map(function (L, li) {
        var ph1 = rand() * 10, ph2 = rand() * 10;
        var hillY = function (x) { return h * L.top + h * L.amp * (Math.sin(x * L.f + ph1) * .6 + Math.sin(x * L.f * 2.3 + ph2) * .4); };
        var shades = [mix(L.body, '#ffffff', .12), L.body, mix(L.body, '#0b2a06', .18)];
        var buckets = [[], [], []];
        var moving = animate && li >= LAYERS[kind].length - MOVING;
        var gap = L.gap * (moving ? .85 : .62);
        for (var x = -12; x < w + 12; x += gap * (.45 + rand() * 1.1)) {
          var clump = Math.sin(x * .021 + ph1) * .45 + Math.sin(x * .057 + ph2) * .25;
          var tall = .75 + .5 * (.5 + .5 * Math.sin(x * .013 + ph2));
          var b = {
            x: x + (rand() - .5) * gap,
            y: hillY(x) + rand() * h * .03,
            len: h * (L.hmin + rand() * (L.hmax - L.hmin)) * tall,
            bend: clump + (rand() - .5) * 1.1,
            wb: L.lw * (.7 + rand() * .7),
            pink: rand() < L.pink,
            ph: rand() * 6.28
          };
          buckets[Math.floor(rand() * 3)].push(b);
        }
        var haze = [];
        for (var k = 0; k < Math.ceil(w / 260); k++) haze.push({ x: rand() * w, r: 90 + rand() * 160 });
        var grad = ctx.createLinearGradient(0, h * L.top - h * L.amp, 0, h);
        grad.addColorStop(0, L.hill); grad.addColorStop(1, mix(L.hill, '#0b2a06', .35));
        var ridge = [];
        for (var rx = -10; rx <= w + 10; rx += 8) ridge.push(rx, hillY(rx) + 4);
        return { L: L, li: li, hillY: hillY, shades: shades, buckets: buckets, haze: haze, grad: grad, ridge: ridge, moving: moving };
      });
      // cache the still layers in an offscreen canvas
      back = null;
      if (animate) {
        back = document.createElement('canvas');
        back.width = cv.width; back.height = cv.height;
        bctx = back.getContext('2d');
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var main = ctx; ctx = bctx;
        layers.forEach(function (G) { if (!G.moving) drawLayer(G); });
        ctx = main;
      }
    }

    function lean(b, li) {
      var s = Math.sin(t * 1.25 + b.x * .013 + li) * .55 + Math.sin(t * .5 + b.x * .0045 + b.ph * .2) * .45;
      return (s * (.16 + li * .035) + b.bend * .25) * b.len;
    }

    function drawLayer(G) {
      var L = G.L;
      // hill body
      ctx.beginPath();
      ctx.moveTo(-10, h + 2);
      for (var p = 0; p < G.ridge.length; p += 2) ctx.lineTo(G.ridge[p], G.ridge[p + 1]);
      ctx.lineTo(w + 10, h + 2);
      ctx.closePath();
      ctx.fillStyle = G.grad; ctx.fill();
      // blades as tapered filled shapes, batched by shade
      ctx.lineCap = 'round';
      G.buckets.forEach(function (list, si) {
        ctx.fillStyle = G.shades[si];
        ctx.beginPath();
        for (var i = 0; i < list.length; i++) {
          var b = list[i], l = lean(b, G.li);
          var cx = b.x + l * .35, cy = b.y - b.len * .55, tx = b.x + l, ty = b.y - b.len;
          ctx.moveTo(b.x - b.wb, b.y);
          ctx.quadraticCurveTo(cx - b.wb * .5, cy, tx, ty);
          ctx.quadraticCurveTo(cx + b.wb * .5, cy, b.x + b.wb, b.y);
          ctx.closePath();
        }
        ctx.fill();
      });
      // tips: green and pink
      ctx.lineWidth = Math.max(1, L.lw * .8);
      [false, true].forEach(function (pink) {
        ctx.strokeStyle = pink ? '#f3b3ea' : L.tip;
        ctx.globalAlpha = pink ? .95 : .7;
        ctx.beginPath();
        G.buckets.forEach(function (list) {
          for (var i = 0; i < list.length; i++) {
            var b = list[i];
            if (b.pink !== pink) continue;
            var l = lean(b, G.li);
            ctx.moveTo(b.x + l * .62, b.y - b.len * .78);
            ctx.lineTo(b.x + l, b.y - b.len);
          }
        });
        ctx.stroke();
        ctx.globalAlpha = 1;
      });
      // soft pink haze along the far ridges
      if (G.li < 2) {
        G.haze.forEach(function (z) {
          var y = G.hillY(z.x) - 6, r = Math.min(z.r, y - 2);
          if (r < 24) return;
          var rg = ctx.createRadialGradient(z.x, y, 0, z.x, y, r);
          rg.addColorStop(0, 'rgba(243,179,234,.20)'); rg.addColorStop(1, 'rgba(243,179,234,0)');
          ctx.fillStyle = rg; ctx.fillRect(z.x - r, y - r, r * 2, r * 2);
        });
      }
    }

    function draw() {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      if (back) {
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(back, 0, 0); ctx.restore();
        layers.forEach(function (G) { if (G.moving) drawLayer(G); });
      } else layers.forEach(drawLayer);
    }

    function frame(now) {
      if (!running) return;
      if (now >= scrollQuietAt && now - last >= FRAME_MS) { t += (last ? Math.min(.1, (now - last) / 1000) : 0); last = now; draw(); }
      requestAnimationFrame(frame);
    }
    function play() { if (!animate || running || !visible || document.hidden) return; running = true; last = 0; requestAnimationFrame(frame); }
    function pause() { running = false; }

    build(); draw();
    var lastW = w;
    addEventListener('resize', function () { var r = cv.getBoundingClientRect(); if (Math.abs(r.width - lastW) > 1 || Math.abs(r.height - h) > 1) { build(); lastW = w; draw(); } });
    if (animate) {
      document.addEventListener('visibilitychange', function () { document.hidden ? pause() : play(); });
      if (hasIO) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; visible ? play() : pause(); }).observe(cv);
      play();
    }
  }

  // ---------- Telemetry line (monitoring card): slow, unlabeled ----------
  function Wave(cv) {
    var ctx = cv.getContext('2d');
    var STEP = 6, SPEED = 18, w = 0, h = 0, offset = 0, last = 0, running = false, visible = true;
    var tt = 0, spike = 0, spikes = [];
    var S = [
      { base: .66, amp: .09, walk: 0, ph: 1.3, data: [], c: '#e0e7ff', lw: 2, fill: true },
      { base: .52, amp: .05, walk: 0, ph: 4.1, data: [], c: '#86efac', lw: 1.2 }
    ];
    function sample(s, main) {
      tt += .04;
      s.walk = s.walk * .9 + (Math.random() - .5) * .05;
      var v = s.base + s.amp * (.6 * Math.sin(tt * .8 + s.ph) + .3 * Math.sin(tt * 2.1 + s.ph * 2) + s.walk);
      if (main) {
        if (spike <= 0 && Math.random() < .012) spike = 1;
        if (spike > 0) { v += .16 * spike; spike = spike > .2 ? spike * .5 : 0; }
      }
      return Math.max(.3, Math.min(.95, v));
    }
    function size() {
      var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height; if (!w || !h) return;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.ceil(w / STEP) + 3;
      S.forEach(function (s, i) { while (s.data.length < n) s.data.push(sample(s, i === 0)); });
    }
    function y(v) { return h - v * h; }
    function path(s) {
      ctx.beginPath();
      for (var i = 0; i < s.data.length; i++) {
        var x = i * STEP - offset, yy = y(s.data[i]);
        if (!i) ctx.moveTo(x, yy);
        else { var px = (i - 1) * STEP - offset, py = y(s.data[i - 1]); ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + yy) / 2); }
      }
    }
    function draw() {
      if (!w) return;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.setLineDash([2, 6]);
      [.25, .45].forEach(function (g) { ctx.beginPath(); ctx.moveTo(0, Math.round(h * g) + .5); ctx.lineTo(w, Math.round(h * g) + .5); ctx.stroke(); });
      ctx.setLineDash([]);
      for (var k = S.length - 1; k >= 0; k--) {
        var s = S[k];
        if (s.fill) {
          path(s); ctx.lineTo(w + STEP, h); ctx.lineTo(-STEP, h); ctx.closePath();
          var g = ctx.createLinearGradient(0, h * .2, 0, h * .7);
          g.addColorStop(0, 'rgba(224,231,255,.22)'); g.addColorStop(1, 'rgba(224,231,255,0)');
          ctx.fillStyle = g; ctx.fill();
        }
        path(s);
        ctx.save();
        // cheap glow: a wide faint stroke instead of shadowBlur
        if (s.fill) { ctx.strokeStyle = '#a5b4ff'; ctx.globalAlpha = .22; ctx.lineWidth = 7; ctx.stroke(); }
        ctx.strokeStyle = s.c; ctx.lineWidth = s.lw; ctx.globalAlpha = s.fill ? .95 : .7;
        ctx.stroke(); ctx.restore();
      }
      var main = S[0].data;
      spikes.forEach(function (i) {
        if (i < 0 || i >= main.length) return;
        var x = i * STEP - offset, yy = y(main[i]);
        ctx.save(); ctx.strokeStyle = '#fcd34d'; ctx.globalAlpha = .6; ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, h * .62); ctx.stroke(); ctx.restore();
        ctx.fillStyle = '#fcd34d'; ctx.beginPath(); ctx.arc(x, yy, 3.2, 0, 6.283); ctx.fill();
      });
    }
    function advance() {
      S.forEach(function (s, i) {
        s.data.shift();
        var was = spike > 0;
        s.data.push(sample(s, i === 0));
        if (!i && !was && spike > 0) spikes.push(s.data.length - 1);
      });
      spikes = spikes.map(function (i) { return i - 1; }).filter(function (i) { return i >= -2; });
    }
    function frame(now) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (now < scrollQuietAt || (last && now - last < 33)) return;
      var dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
      offset += SPEED * dt;
      while (offset >= STEP) { offset -= STEP; advance(); }
      draw();
    }
    function play() { if (reduce || lite || running || !visible || document.hidden) return; running = true; last = 0; requestAnimationFrame(frame); }
    function pause() { running = false; }
    size(); draw();
    addEventListener('resize', function () { size(); draw(); });
    document.addEventListener('visibilitychange', function () { document.hidden ? pause() : play(); });
    if (hasIO) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; visible ? play() : pause(); }).observe(cv);
    play();
  }

  var start = function () {
    Array.prototype.forEach.call(document.querySelectorAll('canvas.field'), function (cv) { if (cv.getContext) Field(cv); });
    Array.prototype.forEach.call(document.querySelectorAll('canvas[data-wave]'), function (cv) { if (cv.getContext) Wave(cv); });
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
