// Network map: station sheet, legend highlighting, copy email.
(function () {
  var LINES = {
    career: { name: 'Career line', on: '#16181c', stops: ['s-ism', 's-cp', 's-cubastion'] },
    oracle: { name: 'Oracle Cloud line', on: '#fff', stops: ['s-cubastion', 's-oci', 's-egress', 's-ingress', 's-desktop'] },
    k8s:    { name: 'Kubernetes & GitOps line', on: '#fff', stops: ['s-cubastion', 's-gitops', 's-flux'] },
    mon:    { name: 'Monitoring line', on: '#fff', stops: ['s-cubastion', 's-monitoring', 's-metrics'] },
    own:    { name: 'My own projects line', on: '#fff', stops: ['s-labs', 's-tfaws', 's-flux', 's-aks'] }
  };

  var sheet = document.getElementById('sheet');
  var body = document.getElementById('sheet-body');
  var lineLabel = document.getElementById('sheet-line');
  var prevBtn = sheet.querySelector('.prev');
  var nextBtn = sheet.querySelector('.next');
  var map = document.querySelector('.map');

  function title(id) {
    var h = document.querySelector('#' + id + ' h4');
    return h ? h.textContent : '';
  }

  function setStep(btn, id, line) {
    if (!id) { btn.hidden = true; return; }
    btn.hidden = false;
    btn.dataset.target = id;
    btn.dataset.line = line;
    btn.querySelector('b').textContent = title(id);
  }

  function open(id, line) {
    var stop = document.getElementById(id);
    if (!stop || !stop.classList.contains('stop')) return false;
    if (!line || !LINES[line] || LINES[line].stops.indexOf(id) < 0) line = stop.dataset.line;
    var L = LINES[line];

    body.innerHTML = stop.innerHTML;
    var h = body.querySelector('h4');
    if (h) h.id = 'sheet-title';
    lineLabel.textContent = L.name;
    sheet.style.setProperty('--c', 'var(--' + line + ')');
    sheet.style.setProperty('--on', L.on);

    var i = L.stops.indexOf(id);
    setStep(prevBtn, L.stops[i - 1], line);
    setStep(nextBtn, L.stops[i + 1], line);

    if (!sheet.open) sheet.showModal();
    body.scrollTop = 0;
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    return true;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#s-"]');
    if (!a || !a.closest('.map, .sheet')) return;
    if (open(a.getAttribute('href').slice(1), a.dataset.line)) e.preventDefault();
  });

  [prevBtn, nextBtn].forEach(function (b) {
    b.addEventListener('click', function () { open(b.dataset.target, b.dataset.line); b.focus(); });
  });

  sheet.querySelector('.sheet-close').addEventListener('click', function () { sheet.close(); });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener('close', function () {
    if (/^#s-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  });

  function fromHash() {
    if (/^#s-[\w-]+$/.test(location.hash)) open(location.hash.slice(1));
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();

  // Legend: hover or focus shows one line; click pins it.
  var pinned = null;
  document.querySelectorAll('.legend-lines button').forEach(function (b) {
    var line = b.dataset.line;
    function show() { map.dataset.dim = line; }
    function hide() { if (pinned) map.dataset.dim = pinned; else delete map.dataset.dim; }
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('mouseenter', show);
    b.addEventListener('focus', show);
    b.addEventListener('mouseleave', hide);
    b.addEventListener('blur', hide);
    b.addEventListener('click', function () {
      pinned = pinned === line ? null : line;
      document.querySelectorAll('.legend-lines button').forEach(function (o) {
        o.setAttribute('aria-pressed', String(o.dataset.line === pinned));
      });
      hide();
    });
  });

  // Copy email
  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(b.dataset.copy).then(function () {
        b.textContent = 'Copied';
        setTimeout(function () { b.textContent = 'Copy'; }, 1600);
      });
    });
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

// The map's empty north-west corner holds the title on wide frames; trim it when the title sits above.
(function () {
  var map = document.querySelector('.map');
  var frame = document.querySelector('.frame');
  if (!map || !frame || !window.ResizeObserver) return;
  new ResizeObserver(function () {
    map.setAttribute('viewBox', frame.clientWidth >= 1060 ? '90 40 1330 680' : '90 120 1330 600');
  }).observe(frame);
})();

// Deep links open the sheet over the map rather than jumping to the index; narrow maps start centred on the interchange.
(function () {
  if (/^#s-/.test(location.hash)) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.addEventListener('load', function () { window.scrollTo(0, 0); });
    window.scrollTo(0, 0);
  }
  function centre() {
  var sc = document.querySelector(".map-scroll");
  if (sc && sc.scrollWidth > sc.clientWidth && sc.scrollLeft === 0) {
    var map = sc.querySelector('.map');
    var r = map.getBoundingClientRect(), s = sc.getBoundingClientRect();
    var x = r.left - s.left + sc.scrollLeft + (640 - 90) / 1330 * r.width;
    sc.scrollLeft = Math.max(0, x - sc.clientWidth * 0.45);
  }
  }
  window.addEventListener("load", function () { requestAnimationFrame(centre); });
})();
