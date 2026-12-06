// Progressive enhancement only: the page is complete and readable without this file.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Live IST clock in the header
  var clock = document.getElementById('clock');
  if (clock && window.Intl) {
    var fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    var tick = function () { clock.textContent = 'IST ' + fmt.format(new Date()) + ' · Gurugram'; };
    tick();
    setInterval(tick, 1000);
  }

  // Copy email
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var status = document.getElementById('copy-status');
      var done = function (msg) {
        btn.textContent = msg;
        if (status) status.textContent = msg === 'copied ✓' ? 'Email address copied' : '';
        setTimeout(function () { btn.textContent = 'copy'; }, 1800);
      };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(btn.dataset.copy).then(function () { done('copied ✓'); }, function () { done('copy failed'); });
      } else { done('copy failed'); }
    });
  });

  // Year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Hero terminal: type the commands, then print their output
  var term = document.getElementById('term');
  if (term && !reduce) {
    var lines = Array.prototype.slice.call(term.querySelectorAll('.t-line'));
    lines.forEach(function (l) {
      l.classList.add('pending');
      var cmd = l.hasAttribute('data-cmd') && l.querySelector('.cmd');
      if (cmd) { cmd.dataset.full = cmd.textContent; cmd.textContent = ''; }
    });
    var i = 0;
    var next = function () {
      if (i >= lines.length) return;
      var l = lines[i++];
      l.classList.remove('pending');
      var cmd = l.hasAttribute('data-cmd') && l.querySelector('.cmd');
      if (!cmd) { setTimeout(next, 70); return; }
      var full = cmd.dataset.full, n = 0;
      var type = function () {
        cmd.textContent = full.slice(0, ++n);
        if (n < full.length) setTimeout(type, 28 + Math.random() * 40);
        else setTimeout(next, 380);
      };
      setTimeout(type, 260);
    };
    setTimeout(next, 400);
  }

  var reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
    root.classList.add('js');
    return;
  }

  // Fade-in on scroll. Content already in view is shown first, then hiding is
  // enabled, so nothing stays hidden if this script never runs.
  var vh = window.innerHeight;
  reveals.forEach(function (el) { if (el.getBoundingClientRect().top < vh) el.classList.add('in'); });
  root.classList.add('js');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  reveals.forEach(function (el) { io.observe(el); });

  // Highlight the nav link for the section in view
  var links = {};
  document.querySelectorAll('.nav-links a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var a = links[e.target.id];
      if (a && e.isIntersecting) {
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        a.setAttribute('aria-current', 'true');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
})();
