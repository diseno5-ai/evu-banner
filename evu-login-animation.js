// Auto-carga el CSS del login
(function(){
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://cdn.jsdelivr.net/gh/diseno5-ai/evu-banner@main/evu-login-custom.css';
  document.head.appendChild(link);
})();



/**
 * EVU – Login Animation
 * Inyecta canvas animado (malla + partículas) en aside.login-layout-left
 * Hospedar en GitHub → cargar vía jsDelivr en el CSS adicional de Moodle con:
 *   @import no funciona para JS; usar el campo "JavaScript adicional" del tema
 *   o añadir al final del CSS:
 *     body::after { content: ''; }
 *   y cargar via <script> en el HTML adicional del tema si está disponible.
 *
 *   MÉTODO RECOMENDADO (el mismo que usas para el carousel):
 *   En Admin → Apariencia → Academi → "HTML adicional" (head o footer):
 *   <script src="https://cdn.jsdelivr.net/gh/TU_USUARIO/TU_REPO@main/evu-login-animation.js"></script>
 */

(function () {
  'use strict';

  /* Solo ejecutar en la página de login */
  if (!document.body.id || document.body.id !== 'page-login-index') return;

  const aside = document.querySelector('aside.login-layout-left');
  if (!aside) return;

  /* ── Google Fonts (Montserrat) si no está ya cargada ── */
  if (!document.querySelector('link[href*="Montserrat"]')) {
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;600;800&display=swap';
    document.head.appendChild(font);
  }

  /* ── Canvas ── */
  const canvas = document.createElement('canvas');
  canvas.id = 'evu-mesh-canvas';
  aside.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  /* ── Orbes ── */
  [1, 2, 3].forEach(function (n) {
    const orb = document.createElement('div');
    orb.className = 'evu-orb evu-orb-' + n;
    aside.appendChild(orb);
  });

  /* ── Línea de escaneo ── */
  const scanline = document.createElement('div');
  scanline.className = 'evu-scanline';
  aside.appendChild(scanline);

  /* ── Texto inferior ── */
  const textEl = document.createElement('div');
  textEl.className = 'evu-left-text';
  textEl.innerHTML = '<p>Uniagustiniana</p><h2>Aulas<br>Virtuales</h2>';
  aside.appendChild(textEl);

  /* ── Grilla decorativa ── */
  const gridSVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  gridSVG.setAttribute('class', 'evu-corner-grid');
  gridSVG.setAttribute('width', '90');
  gridSVG.setAttribute('height', '90');
  gridSVG.setAttribute('viewBox', '0 0 90 90');
  gridSVG.setAttribute('fill', 'none');
  gridSVG.innerHTML =
    '<g stroke="rgba(190,130,255,1)" stroke-width="0.6">' +
    '<line x1="0" y1="22" x2="90" y2="22"/>' +
    '<line x1="0" y1="44" x2="90" y2="44"/>' +
    '<line x1="0" y1="66" x2="90" y2="66"/>' +
    '<line x1="22" y1="0" x2="22" y2="90"/>' +
    '<line x1="44" y1="0" x2="44" y2="90"/>' +
    '<line x1="66" y1="0" x2="66" y2="90"/>' +
    '</g>';
  aside.appendChild(gridSVG);

  /* ── Resize canvas ── */
  function resize() {
    canvas.width = aside.offsetWidth;
    canvas.height = aside.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* ── Nodos de la malla ── */
  const COLS = 9;
  const ROWS = 12;
  var nodes = [];

  function initNodes() {
    nodes = [];
    var W = canvas.width;
    var H = canvas.height;
    for (var r = 0; r <= ROWS; r++) {
      for (var c = 0; c <= COLS; c++) {
        nodes.push({
          bx: (c / COLS) * W,
          by: (r / ROWS) * H,
          ox: (Math.random() - 0.5) * 18,
          oy: (Math.random() - 0.5) * 18,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          pulse: Math.random() * Math.PI * 2,
          pulseSpeed: 0.01 + Math.random() * 0.018,
          size: 1.4 + Math.random() * 2,
          active: Math.random() > 0.58
        });
      }
    }
  }
  initNodes();
  window.addEventListener('resize', initNodes);

  /* ── Pulsos de datos ── */
  var pulses = [];

  function spawnPulse() {
    var r = Math.floor(Math.random() * ROWS);
    var c = Math.floor(Math.random() * COLS);
    var horiz = Math.random() > 0.5;
    pulses.push({
      r: r, c: c, horiz: horiz, t: 0,
      speed: 0.008 + Math.random() * 0.012,
      color: Math.random() > 0.5 ? '#c084fc' : '#a855f7'
    });
  }

  /* ── Obtener posición animada de un nodo ── */
  var tick = 0;

  function nx(r, c) {
    var n = nodes[r * (COLS + 1) + c];
    if (!n) return 0;
    return n.bx + n.ox + Math.sin(tick * 0.7 + n.pulse) * 5;
  }
  function ny(r, c) {
    var n = nodes[r * (COLS + 1) + c];
    if (!n) return 0;
    return n.by + n.oy + Math.cos(tick * 0.5 + n.pulse) * 5;
  }

  /* ── Loop de animación ── */
  function draw() {
    tick += 0.012;
    var W = canvas.width;
    var H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    /* Fondo */
    var bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#1a0533');
    bg.addColorStop(0.5, '#250845');
    bg.addColorStop(1, '#0d001f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    /* Actualizar nodos */
    nodes.forEach(function (n) {
      n.pulse += n.pulseSpeed;
      n.ox += n.vx;
      n.oy += n.vy;
      if (Math.abs(n.ox) > 20) n.vx *= -1;
      if (Math.abs(n.oy) > 20) n.vy *= -1;
    });

    /* Aristas */
    ctx.lineWidth = 0.5;
    ctx.strokeStyle = 'rgba(140,60,220,0.18)';
    for (var r = 0; r <= ROWS; r++) {
      for (var c = 0; c <= COLS; c++) {
        if (c < COLS) {
          ctx.beginPath();
          ctx.moveTo(nx(r, c), ny(r, c));
          ctx.lineTo(nx(r, c + 1), ny(r, c + 1));
          ctx.stroke();
        }
        if (r < ROWS) {
          ctx.beginPath();
          ctx.moveTo(nx(r, c), ny(r, c));
          ctx.lineTo(nx(r + 1, c), ny(r + 1, c));
          ctx.stroke();
        }
      }
    }

    /* Pulsos */
    if (Math.random() < 0.04) spawnPulse();
    pulses = pulses.filter(function (p) { return p.t <= 1; });
    pulses.forEach(function (p) {
      p.t += p.speed;
      var x1, y1, x2, y2;
      if (p.horiz && p.c < COLS) {
        x1 = nx(p.r, p.c);   y1 = ny(p.r, p.c);
        x2 = nx(p.r, p.c + 1); y2 = ny(p.r, p.c + 1);
      } else if (!p.horiz && p.r < ROWS) {
        x1 = nx(p.r, p.c);   y1 = ny(p.r, p.c);
        x2 = nx(p.r + 1, p.c); y2 = ny(p.r + 1, p.c);
      } else { return; }
      var px = x1 + (x2 - x1) * p.t;
      var py = y1 + (y2 - y1) * p.t;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    /* Nodos */
    for (var r2 = 0; r2 <= ROWS; r2++) {
      for (var c2 = 0; c2 <= COLS; c2++) {
        var nd = nodes[r2 * (COLS + 1) + c2];
        var x = nx(r2, c2);
        var y = ny(r2, c2);
        var glow = (Math.sin(nd.pulse) + 1) / 2;
        if (nd.active) {
          ctx.beginPath();
          ctx.arc(x, y, nd.size + glow, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(200,130,255,' + (0.5 + glow * 0.5) + ')';
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 8 + glow * 6;
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          ctx.beginPath();
          ctx.arc(x, y, 1, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(140,80,200,0.3)';
          ctx.fill();
        }
      }
    }

    /* Barrido diagonal */
    var sweepX = W * ((tick * 0.04) % 1.5 - 0.25);
    var sweep = ctx.createLinearGradient(sweepX, 0, sweepX + W * 0.08, H);
    sweep.addColorStop(0, 'transparent');
    sweep.addColorStop(0.5, 'rgba(180,100,255,0.04)');
    sweep.addColorStop(1, 'transparent');
    ctx.fillStyle = sweep;
    ctx.fillRect(0, 0, W, H);

    requestAnimationFrame(draw);
  }
  draw();

  /* ── Partículas flotantes ── */
  function spawnParticle() {
    if (!document.body || document.body.id !== 'page-login-index') return;
    var el = document.createElement('div');
    el.className = 'evu-particle';
    var size = 2 + Math.random() * 4;
    var r = Math.floor(160 + Math.random() * 60);
    var g = Math.floor(80 + Math.random() * 80);
    el.style.cssText = [
      'width:' + size + 'px',
      'height:' + size + 'px',
      'left:' + (Math.random() * 100) + '%',
      'bottom:' + (Math.random() * 60) + 'px',
      'animation-duration:' + (5 + Math.random() * 7) + 's',
      'animation-delay:' + (Math.random() * 1.5) + 's',
      'opacity:0',
      'background:rgba(' + r + ',' + g + ',255,0.85)'
    ].join(';');
    aside.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 10000);
  }
  var particleInterval = setInterval(spawnParticle, 380);

  /* Limpiar si se navega a otra página */
  window.addEventListener('pagehide', function () {
    clearInterval(particleInterval);
  });

})();
