(function () {
  var DURATION = 5000;
  var radios = [
    document.getElementById('evu-r1'),
    document.getElementById('evu-r2'),
    document.getElementById('evu-r3'),
    document.getElementById('evu-r4')
  ];
  var bar = document.getElementById('evu-bar');
  var total = radios.length;
  var current = 0;
  var raf = null;
  var segStart = null;

  function getCurrent() {
    for (var i = 0; i < total; i++) {
      if (radios[i].checked) return i;
    }
    return 0;
  }

  function goTo(idx) {
    current = (idx + total) % total;
    radios[current].checked = true;
    startProgress();
  }

  function startProgress() {
    cancelAnimationFrame(raf);
    segStart = performance.now();

    function tick(now) {
      var elapsed = now - segStart;
      var pct = Math.min((elapsed / DURATION) * 100, 100);
      bar.style.animation = 'none';
      bar.style.width = pct + '%';
      if (elapsed < DURATION) {
        raf = requestAnimationFrame(tick);
      } else {
        goTo(current + 1);
      }
    }

    raf = requestAnimationFrame(tick);
  }

  // Detectar clicks manuales en radios/dots/flechas
  radios.forEach(function (r, i) {
    r.addEventListener('change', function () {
      current = i;
      startProgress();
    });
  });

  // Pausar al hover
  var wrap = document.getElementById('evu-wrap');
  var pausedAt = null;

  wrap.addEventListener('mouseenter', function () {
    cancelAnimationFrame(raf);
    pausedAt = performance.now();
  });

  wrap.addEventListener('mouseleave', function () {
    var pausedDuration = performance.now() - pausedAt;
    segStart += pausedDuration;
    startProgress();
  });

  // Arrancar
  current = getCurrent();
  startProgress();
})();