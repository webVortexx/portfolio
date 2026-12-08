// Progressive enhancement only: the page is complete and readable without this file.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // ---------- Live IST clock ----------
  var clock = $('#clock');
  if (clock && window.Intl) {
    var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    var tick = function () { clock.textContent = 'IST ' + fmt.format(new Date()) + ' · Gurugram'; };
    tick();
    setInterval(tick, 1000);
  }

  // ---------- Copy email ----------
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var status = $('#copy-status');
      var done = function (msg) {
        btn.textContent = msg;
        if (status) status.textContent = msg === 'copied ✓' ? 'Email address copied' : '';
        setTimeout(function () { btn.textContent = 'copy'; }, 1800);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(btn.dataset.copy).then(function () { done('copied ✓'); }, function () { done('copy failed'); });
      else done('copy failed');
    });
  });

  var y = $('#year');
  if (y) y.textContent = new Date().getFullYear();

  // ---------- Hero terminal: type commands, then print output ----------
  var term = $('#term');
  if (term && !reduce) {
    var lines = $$('.t-line', term);
    lines.forEach(function (l) {
      l.classList.add('pending');
      var cmd = l.hasAttribute('data-cmd') && $('.cmd', l);
      if (cmd) { cmd.dataset.full = cmd.textContent; cmd.textContent = ''; }
    });
    var li = 0;
    var nextLine = function () {
      if (li >= lines.length) return;
      var l = lines[li++];
      l.classList.remove('pending');
      var cmd = l.hasAttribute('data-cmd') && $('.cmd', l);
      if (!cmd) { setTimeout(nextLine, 70); return; }
      var full = cmd.dataset.full, n = 0;
      var type = function () {
        cmd.textContent = full.slice(0, ++n);
        if (n < full.length) setTimeout(type, 28 + Math.random() * 40);
        else setTimeout(nextLine, 380);
      };
      setTimeout(type, 260);
    };
    // start typing once the terminal is on screen
    if ('IntersectionObserver' in window) {
      var termIO = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { termIO.disconnect(); setTimeout(nextLine, 250); }
      }, { threshold: 0.35 });
      termIO.observe(term);
    } else setTimeout(nextLine, 400);
  }

  // ---------- Scroll: deploy progress, side rail, nav highlight ----------
  var bar = $('#deploy-bar'), pct = $('#deploy-pct');
  var ids = ['work', 'pipeline', 'experience', 'skills', 'contact'];
  var sections = ids.map(function (id) { return document.getElementById(id); });
  var railLinks = ids.map(function (id) { return $('.rail a[data-sec="' + id + '"]'); });
  var navLinks = ids.map(function (id) { return $('.nav-links a[href="#' + id + '"]'); });
  var lastActive = -2, lastPct = -1, ticking = false;

  var hdr = $('#hdr'), heroEl = $('#top'), contactEl = $('#contact'), rail = $('.rail');
  // ---------- Mobile menu ----------
  var menuBtn = $('.menu-btn');
  if (menuBtn && hdr) {
    var setMenu = function (open) {
      hdr.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    };
    menuBtn.addEventListener('click', function () { setMenu(!hdr.classList.contains('open')); });
    $$('.nav-links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hdr.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
    addEventListener('resize', function () { if (innerWidth > 900) setMenu(false); });
  }

  // Layout is measured only on load/resize, never inside the scroll handler (no forced reflow).
  var M = { heroH: 0, contactTop: 0, max: 0, vh: 0, tops: [] };
  var measure = function () {
    M.vh = innerHeight;
    M.heroH = heroEl ? heroEl.offsetHeight : 0;
    M.contactTop = contactEl ? contactEl.offsetTop : 0;
    M.max = document.documentElement.scrollHeight - innerHeight;
    M.tops = sections.map(function (s) { return s ? s.offsetTop : Infinity; });
  };
  var lastOver = null, lastHidden = null;
  var onScroll = function () {
    ticking = false;
    var sy = scrollY;
    // transparent header while it sits over the blue hero
    var over = sy < M.heroH * 0.55 - 64;
    if (hdr && over !== lastOver) { lastOver = over; hdr.classList.toggle('over-hero', over); }
    // hide the side rail over the blue bands
    var mid = sy + M.vh * 0.5, hide = mid < M.heroH || mid > M.contactTop;
    if (rail && hide !== lastHidden) { lastHidden = hide; rail.classList.toggle('hidden', hide); }
    var max = M.max;
    var p = max > 0 ? Math.min(1, Math.max(0, sy / max)) : 1;
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    var whole = Math.round(p * 100);
    if (pct && whole !== lastPct) {
      lastPct = whole;
      pct.textContent = whole >= 100 ? 'deployed ✓' : 'deploying… ' + whole + '%';
      pct.classList.toggle('done', whole >= 100);
    }
    var probe = sy + M.vh * 0.4, active = -1;
    M.tops.forEach(function (top, i) { if (top <= probe) active = i; });
    if (p >= 0.995) active = ids.length - 1;
    if (active !== lastActive) {
      lastActive = active;
      ids.forEach(function (_, i) {
        var r = railLinks[i], n = navLinks[i];
        if (r) { r.classList.toggle('active', i === active); r.classList.toggle('done', i < active); }
        if (n) { if (i === active) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current'); }
      });
    }
  };
  var requestTick = function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  var remeasure = function () { measure(); requestTick(); };
  addEventListener('scroll', requestTick, { passive: true });
  addEventListener('resize', remeasure);
  addEventListener('load', remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  // <details> in project cards change page height when opened
  document.addEventListener('toggle', remeasure, true);
  measure();
  onScroll();

  if (!hasIO) { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); root.classList.add('js'); return; }

  // ---------- Fade-in on scroll (content in view is never hidden) ----------
  var reveals = $$('.reveal');
  reveals.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); });
  root.classList.add('js');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  reveals.forEach(function (el) { io.observe(el); });

  // ---------- Metric counters ----------
  if (!reduce) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        countIO.unobserve(e.target);
        var el = e.target, to = +el.dataset.to, t0 = Date.now(), dur = 1100;
        var step = function () {
          var k = Math.min(1, (Date.now() - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
          el.textContent = Math.round(to * eased);
          if (k < 1) setTimeout(step, 30);
        };
        el.textContent = '0';
        setTimeout(step, 30);
      });
    }, { threshold: 0.6 });
    $$('.count').forEach(function (c) { countIO.observe(c); });
  }

  // ---------- Pipeline: a packet travels through the stages ----------
  var pipe = $('.pipeline');
  if (pipe && !reduce) {
    var stages = $$('.stage-step', pipe), ticks = $$('.tick', pipe);
    var state = $('#run-state'), txt = $('#run-txt');
    var packet = document.createElement('span');
    packet.className = 'packet';
    packet.setAttribute('aria-hidden', 'true');
    pipe.appendChild(packet);
    pipe.classList.add('armed');
    var at = 0;
    var place = function (i, instant) {
      var r = ticks[i].getBoundingClientRect(), p = pipe.getBoundingClientRect();
      if (instant) packet.style.transition = 'none';
      packet.style.transform = 'translate(' + (r.left - p.left + r.width / 2) + 'px,' + (r.top - p.top + r.height / 2) + 'px)';
      if (instant) { packet.offsetWidth; packet.style.transition = ''; }
    };
    var setState = function (done) {
      if (txt) txt.textContent = done >= stages.length ? 'passed ' + done + '/' + stages.length : 'running ' + done + '/' + stages.length;
      if (state) state.classList.toggle('running', done < stages.length);
    };
    var run = function () {
      at = 0;
      setState(0);
      place(0, true);
      var step = function () {
        place(at);
        setTimeout(function () {
          stages[at].classList.add('done');
          at++;
          setState(at);
          if (at < stages.length) setTimeout(step, 220);
          else { packet.classList.add('end'); pipe.classList.remove('armed'); }
        }, at === 0 ? 350 : 720);
      };
      setTimeout(step, 250);
    };
    addEventListener('resize', function () { if (at < stages.length) place(Math.min(at, stages.length - 1), true); });
    var pipeIO = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { pipeIO.disconnect(); run(); }
    }, { threshold: 0.25 });
    pipeIO.observe(pipe);
  }
})();
