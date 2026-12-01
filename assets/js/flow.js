/* ==========================================================================
   Typica Café · flow.js (script clásico)
   1) Simulador de la comanda (SVG propio + GSAP MotionPath)
   2) Explorador de niveles DFD con "zoom semántico" (mapa SVG + GSAP)
   ========================================================================== */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (s, r) { return (r || document).querySelector(s); };

  function motion() { return !!(window.Typica && window.Typica.motion() && window.gsap); }
  function pathMotion() { return motion() && !!window.MotionPathPlugin; }

  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(e);
    return e;
  }

  /* Texto centrado en varias líneas. La primera línea puede ir en negrita (número). */
  function label(parent, lines, cx, cy, size, boldFirst, cls) {
    var lh = size * 1.2;
    var t = svgEl('text', { 'text-anchor': 'middle', 'font-size': size, 'class': cls || 'lbl' }, parent);
    var y0 = cy - (lines.length - 1) * lh / 2 + size * 0.35;
    lines.forEach(function (s, i) {
      var ts = svgEl('tspan', { x: cx, y: y0 + i * lh }, t);
      ts.textContent = s;
      if (boldFirst && i === 0) ts.setAttribute('class', 'b');
    });
    return t;
  }

  /* ======================================================================
     1) SIMULADOR
     ====================================================================== */
  var LAYOUTS = {
    wide: {
      w: 1080, h: 420, font: 15,
      nodes: [
        { id: 'mesa', t: 'ent', x: 20, y: 175, w: 120, h: 70, lines: ['Mesa /', 'Mesero'], tip: 'Mesa / Mesero: de aquí sale el pedido' },
        { id: 'p1', t: 'proc', cx: 250, cy: 210, r: 56, lines: ['1.', 'Registrar', 'comanda'], tip: '1. Registrar comanda' },
        { id: 'p2', t: 'proc', cx: 430, cy: 210, r: 56, lines: ['2.', 'Derivar a', 'estaciones'], tip: '2. Derivar a estaciones' },
        { id: 'barra', t: 'ent', x: 550, y: 60, w: 160, h: 64, lines: ['Barra', 'bebidas'], tip: 'Barra: bebidas' },
        { id: 'cocina', t: 'ent', x: 550, y: 296, w: 160, h: 64, lines: ['Cocina', 'comida y repostería'], tip: 'Cocina: comida y repostería' },
        { id: 'p3', t: 'proc', cx: 830, cy: 210, r: 52, lines: ['3.', 'Preparar y', 'despachar'], tip: '3. Preparar y despachar' },
        { id: 'p4', t: 'proc', cx: 1000, cy: 210, r: 52, lines: ['4.', 'Descontar', 'insumos'], tip: '4. Descontar insumos en almacén' },
        { id: 'd2', t: 'store', x: 210, y: 50, w: 260, h: 36, lines: ['D2', 'Productos y recetas'], inline: true, tip: 'D2 Productos y recetas' },
        { id: 'd1', t: 'store', x: 240, y: 350, w: 210, h: 36, lines: ['D1', 'Comandas'], inline: true, tip: 'D1 Comandas' },
        { id: 'd3', t: 'store', x: 920, y: 340, w: 160, h: 36, lines: ['D3', 'Inventario de insumos'], inline: true, small: true, tip: 'D3 Inventario de insumos' }
      ],
      edges: {
        e1: 'M140,210 L190,210',
        e2: 'M308,210 L370,210',
        e3a: 'M484,196 C520,196 512,92 546,92',
        e3b: 'M484,224 C520,224 512,328 546,328',
        e4a: 'M710,92 C760,92 748,168 788,176',
        e4b: 'M710,328 C760,328 748,252 788,244',
        e5: 'M884,210 L944,210'
      },
      links: [
        { d: 'M250,154 L250,90', s: 'd2' }, { d: 'M430,154 L430,90', s: 'd2' },
        { d: 'M270,266 L270,346', s: 'd1' }, { d: 'M410,266 L410,346', s: 'd1' },
        { d: 'M1000,262 L1000,336', s: 'd3' }
      ]
    },
    tall: {
      w: 360, h: 800, font: 14.5,
      nodes: [
        { id: 'mesa', t: 'ent', x: 70, y: 8, w: 160, h: 60, lines: ['Mesa /', 'Mesero'], tip: 'Mesa / Mesero: de aquí sale el pedido' },
        { id: 'p1', t: 'proc', cx: 150, cy: 150, r: 46, lines: ['1.', 'Registrar', 'comanda'], tip: '1. Registrar comanda' },
        { id: 'p2', t: 'proc', cx: 150, cy: 290, r: 46, lines: ['2.', 'Derivar a', 'estaciones'], tip: '2. Derivar a estaciones' },
        { id: 'barra', t: 'ent', x: 8, y: 430, w: 140, h: 64, lines: ['Barra', 'bebidas'], tip: 'Barra: bebidas' },
        { id: 'cocina', t: 'ent', x: 162, y: 430, w: 190, h: 64, lines: ['Cocina', 'comida y repostería'], tip: 'Cocina: comida y repostería' },
        { id: 'p3', t: 'proc', cx: 150, cy: 600, r: 46, lines: ['3.', 'Preparar y', 'despachar'], tip: '3. Preparar y despachar' },
        { id: 'p4', t: 'proc', cx: 150, cy: 740, r: 46, lines: ['4.', 'Descontar', 'insumos'], tip: '4. Descontar insumos en almacén' },
        { id: 'd2', t: 'store', x: 262, y: 122, w: 90, h: 56, lines: ['D2', 'Productos', 'y recetas'], tip: 'D2 Productos y recetas' },
        { id: 'd1', t: 'store', x: 262, y: 214, w: 90, h: 56, lines: ['D1', 'Comandas'], tip: 'D1 Comandas' },
        { id: 'd3', t: 'store', x: 262, y: 712, w: 90, h: 56, lines: ['D3', 'Inventario', 'de insumos'], tip: 'D3 Inventario de insumos' }
      ],
      edges: {
        e1: 'M150,70 L150,100',
        e2: 'M150,198 L150,240',
        e3a: 'M120,326 C100,360 78,380 78,426',
        e3b: 'M180,326 C200,360 232,380 232,426',
        e4a: 'M78,496 C78,530 100,545 120,563',
        e4b: 'M232,496 C232,530 200,545 180,563',
        e5: 'M150,648 L150,690'
      },
      links: [
        { d: 'M196,150 L260,150', s: 'd2' },
        { d: 'M188,184 L262,226', s: 'd1' }, { d: 'M188,258 L262,252', s: 'd1' },
        { d: 'M196,740 L260,740', s: 'd3' }
      ]
    }
  };

  var STEPS = [
    {
      nodes: ['mesa'], edges: [], stores: [],
      title: 'El mesero toma el pedido',
      text: 'En la mesa piden un café y una porción de repostería. El mesero ingresa el pedido en el sistema.',
      data: [{ none: 'Todavía no se guarda nada: el pedido recién sale de la mesa como «datos de la comanda».' }]
    },
    {
      nodes: ['p1'], edges: ['e1'], stores: ['d2', 'd1'],
      title: '1. Registrar comanda',
      text: 'El sistema revisa que los productos existan en el menú y guarda la comanda. Al mesero le responde si el pedido quedó confirmado o fue rechazado.',
      data: [{ s: 'D2', n: 'Productos y recetas', a: 'se consulta' }, { s: 'D1', n: 'Comandas', a: 'se guarda' }]
    },
    {
      nodes: ['p2'], edges: ['e2'], stores: ['d2', 'd1'],
      title: '2. Derivar a estaciones',
      text: 'Separa cada ítem según dónde se prepara: las bebidas van a la barra y la comida y repostería a la cocina. Genera un ticket para cada estación.',
      data: [{ s: 'D1', n: 'Comandas', a: 'se lee' }, { s: 'D2', n: 'Productos y recetas', a: 'se consulta (estación de cada producto)' }]
    },
    {
      nodes: ['barra', 'cocina'], edges: ['e3a', 'e3b'], stores: [],
      title: 'Barra y cocina reciben su ticket',
      text: 'El barista recibe el ticket de bebidas y el cocinero el de comida. Trabajan al mismo tiempo, cada uno con lo suyo.',
      data: [{ none: 'No se guarda nada nuevo: los tickets salen de la comanda que ya está registrada.' }]
    },
    {
      nodes: ['p3'], edges: ['e4a', 'e4b'], stores: ['d1'],
      title: '3. Preparar y despachar',
      text: 'Barista y cocinero marcan el estado de cada ítem. Cuando todo está listo, el sistema avisa al mesero que puede llevar el pedido a la mesa.',
      data: [{ s: 'D1', n: 'Comandas', a: 'se actualiza (estado del pedido)' }]
    },
    {
      nodes: ['p4'], edges: ['e5'], stores: ['d3', 'd2'],
      title: '4. Descontar insumos en almacén',
      text: 'Con lo que se despachó, el sistema busca la receta de cada producto y descuenta del inventario los insumos usados. Si queda poco, genera una alerta de stock bajo.',
      data: [{ s: 'D2', n: 'Productos y recetas', a: 'se consulta (receta)' }, { s: 'D3', n: 'Inventario de insumos', a: 'se actualiza' }]
    }
  ];

  var NODE_STEP = { mesa: 0, p1: 1, p2: 2, barra: 3, cocina: 3, p3: 4, p4: 5 };
  var STORE_INFO = {
    d1: { s: 'D1', title: 'D1 Comandas', text: 'Aquí queda guardada cada comanda: qué se pidió, para qué mesa y en qué estado va. Se escribe al registrar y se actualiza mientras se prepara.' },
    d2: { s: 'D2', title: 'D2 Productos y recetas', text: 'La lista de productos del menú: en qué estación se prepara cada uno y qué insumos usa (su receta). El sistema solo la consulta.' },
    d3: { s: 'D3', title: 'D3 Inventario de insumos', text: 'Cuánto hay de cada insumo (granos de café, leche, repostería). Se resta con cada preparación y se suma cuando entra mercadería.' }
  };

  function initSim(stage) {
    var elCount = $('#sim-count'), elTitle = $('#sim-title'), elText = $('#sim-text'), elData = $('#sim-data');
    var bPlay = $('#sim-play'), bPrev = $('#sim-prev'), bNext = $('#sim-next'), bReset = $('#sim-reset');
    var mq = window.matchMedia('(max-width: 720px)');
    var svg = null, layoutKey = null, idx = -1, tl = null, timer = null, running = false, particles = [];
    var DEFAULT = { count: 'Listo para empezar', title: 'Un pedido, seis paradas', text: 'Pulsa «Simular pedido» para ver el recorrido completo, o avanza paso a paso con los botones.' };

    function build() {
      var key = mq.matches ? 'tall' : 'wide';
      if (key === layoutKey && svg) return;
      layoutKey = key;
      var L = LAYOUTS[key];
      if (svg) svg.remove();
      svg = svgEl('svg', { viewBox: '0 0 ' + L.w + ' ' + L.h, 'class': 'sim__svg', focusable: 'false' });
      stage.appendChild(svg);

      var defs = svgEl('defs', null, svg);
      ['sim-arrow', 'sim-arrow-on'].forEach(function (id) {
        var m = svgEl('marker', { id: id, viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }, defs);
        svgEl('path', { d: 'M0,0 L10,5 L0,10 z', 'class': id === 'sim-arrow' ? 'mk' : 'mk mk--on' }, m);
      });
      var g = svgEl('radialGradient', { id: 'sim-glow' }, defs);
      svgEl('stop', { offset: '0', 'stop-color': '#F6DC8E', 'stop-opacity': '1' }, g);
      svgEl('stop', { offset: '0.35', 'stop-color': '#D4A84B', 'stop-opacity': '0.85' }, g);
      svgEl('stop', { offset: '1', 'stop-color': '#D4A84B', 'stop-opacity': '0' }, g);

      L.links.forEach(function (l) { svgEl('path', { d: l.d, 'class': 'link', 'data-store': l.s }, svg); });
      Object.keys(L.edges).forEach(function (id) {
        svgEl('path', { d: L.edges[id], id: 'sim-' + id, 'class': 'edge', 'marker-end': 'url(#sim-arrow)' }, svg);
      });

      L.nodes.forEach(function (n) {
        var isStore = n.t === 'store';
        var ariaName = isStore ? STORE_INFO[n.id].title : STEPS[NODE_STEP[n.id]].title;
        var gn = svgEl('g', {
          'class': 'node node--' + n.t, 'data-id': n.id, tabindex: '0', role: 'button',
          'aria-label': ariaName + '. Pulsa para leer qué hace.', 'data-tip': n.tip
        }, svg);
        var cx, cy;
        if (n.t === 'proc') {
          svgEl('circle', { cx: n.cx, cy: n.cy, r: n.r + 6, 'class': 'ring' }, gn);
          svgEl('circle', { cx: n.cx, cy: n.cy, r: n.r, 'class': 'shape' }, gn);
          cx = n.cx; cy = n.cy;
          label(gn, n.lines, cx, cy, L.font - 1, true, 'lbl');
        } else if (n.t === 'ent') {
          svgEl('rect', { x: n.x - 6, y: n.y - 6, width: n.w + 12, height: n.h + 12, rx: 9, 'class': 'ring' }, gn);
          svgEl('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx: 4, 'class': 'shape' }, gn);
          cx = n.x + n.w / 2; cy = n.y + n.h / 2;
          label(gn, n.lines, cx, cy, L.font - 1, true, 'lbl');
        } else {
          svgEl('rect', { x: n.x - 6, y: n.y - 6, width: n.w + 12, height: n.h + 12, rx: 6, 'class': 'ring' }, gn);
          svgEl('rect', { x: n.x, y: n.y, width: n.w, height: n.h, 'class': 'hit' }, gn);
          svgEl('path', { d: 'M' + n.x + ',' + n.y + ' H' + (n.x + n.w) + ' M' + n.x + ',' + (n.y + n.h) + ' H' + (n.x + n.w) + ' M' + n.x + ',' + n.y + ' V' + (n.y + n.h), 'class': 'shape' }, gn);
          cx = n.x + n.w / 2; cy = n.y + n.h / 2;
          if (n.inline) {
            var t = svgEl('text', { 'text-anchor': 'middle', x: cx, y: cy + 5, 'font-size': n.small ? L.font - 3 : L.font - 2, 'class': 'lbl' }, gn);
            var b = svgEl('tspan', { 'class': 'b' }, t); b.textContent = n.lines[0] + '  ';
            var r = svgEl('tspan', null, t); r.textContent = n.lines[1];
          } else {
            label(gn, n.lines, cx, cy, L.font - 2.5, true, 'lbl');
          }
        }
        gn.addEventListener('click', function () { onNode(n.id); });
        gn.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNode(n.id); }
        });
      });

      particles = [0, 1].map(function () {
        var p = svgEl('g', { 'class': 'particle', 'aria-hidden': 'true' }, svg);
        svgEl('circle', { r: 20, fill: 'url(#sim-glow)' }, p);
        svgEl('circle', { r: 5.5, 'class': 'core' }, p);
        p.style.opacity = 0;
        return p;
      });
      mark(idx);
    }

    function qa(sel) { return Array.prototype.slice.call(svg.querySelectorAll(sel)); }
    function nodeEl(id) { return svg.querySelector('.node[data-id="' + id + '"]'); }

    function mark(i) {
      if (!svg) return;
      qa('.node, .edge, .link').forEach(function (e) { e.classList.remove('is-active', 'is-done'); });
      if (i < 0) return;
      STEPS.forEach(function (s, k) {
        if (k >= i) return;
        s.nodes.forEach(function (n) { var e = nodeEl(n); if (e) e.classList.add('is-done'); });
        s.edges.forEach(function (n) { var e = svg.querySelector('#sim-' + n); if (e) e.classList.add('is-done'); });
      });
      var s = STEPS[i];
      s.nodes.forEach(function (n) { var e = nodeEl(n); if (e) e.classList.add('is-active'); });
      s.edges.forEach(function (n) { var e = svg.querySelector('#sim-' + n); if (e) e.classList.add('is-active'); });
      s.stores.forEach(function (n) {
        var e = nodeEl(n); if (e) e.classList.add('is-active');
        qa('.link[data-store="' + n + '"]').forEach(function (l) { l.classList.add('is-active'); });
      });
    }

    function renderPanel(count, title, text, data) {
      elCount.textContent = count;
      elTitle.textContent = title;
      elText.textContent = text;
      var html = '';
      if (data && data.length) {
        html += '<p class="sim__datahead">Qué dato se guarda o se consulta</p><ul class="sim__chips">';
        data.forEach(function (d) {
          if (d.none) html += '<li class="chip chip--none">' + d.none + '</li>';
          else html += '<li class="chip"><strong>' + d.s + '</strong> ' + d.n + '<em>' + d.a + '</em></li>';
        });
        html += '</ul>';
      }
      elData.innerHTML = html;
    }

    function showStep(i) {
      idx = i;
      if (i < 0) { renderPanel(DEFAULT.count, DEFAULT.title, DEFAULT.text, null); }
      else {
        var s = STEPS[i];
        renderPanel('Paso ' + (i + 1) + ' de ' + STEPS.length, s.title, s.text, s.data);
      }
      mark(i);
      buttons();
    }

    function buttons() {
      bPrev.disabled = idx <= 0;
      bNext.disabled = idx >= STEPS.length - 1;
      var span = bPlay.querySelector('span');
      span.textContent = running ? 'Detener' : 'Simular pedido';
      bPlay.setAttribute('aria-pressed', running ? 'true' : 'false');
    }

    function hideParticles() {
      if (!window.gsap) return;
      particles.forEach(function (p) { gsap.killTweensOf(p); p.style.opacity = 0; });
    }

    function stopAll() {
      if (tl) { tl.kill(); tl = null; }
      if (timer) { clearInterval(timer); timer = null; }
      hideParticles();
      running = false;
      buttons();
    }

    /* La partícula dorada recorre la(s) flecha(s). Con dos flechas se bifurca. */
    function travel(edges) {
      var t = gsap.timeline();
      edges.forEach(function (id, k) {
        var p = particles[k];
        var path = svg.querySelector('#sim-' + id);
        t.set(p, { opacity: 1, x: 0, y: 0 }, 0);
        t.to(p, { duration: 0.95, ease: 'power1.inOut', motionPath: { path: path, align: path, alignOrigin: [0.5, 0.5] } }, 0);
        t.to(p, { opacity: 0, duration: 0.2 }, '>-0.12');
      });
      return t;
    }

    function play() {
      if (running) { stopAll(); return; }
      stopAll();
      running = true;
      showStep(0);
      if (!motion() || !pathMotion()) {
        // Sin movimiento: solo se resaltan los nodos, paso a paso
        timer = setInterval(function () {
          if (idx >= STEPS.length - 1) { stopAll(); return; }
          showStep(idx + 1);
        }, 2400);
        return;
      }
      tl = gsap.timeline({ onComplete: function () { tl = null; running = false; buttons(); } });
      tl.to({}, { duration: 1.5 });
      STEPS.forEach(function (s, i) {
        if (i === 0) return;
        tl.add(travel(s.edges));
        tl.call(function () { showStep(i); });
        tl.to({}, { duration: i === STEPS.length - 1 ? 1.2 : 1.7 });
      });
      buttons();
    }

    function next() {
      stopAll();
      var i = idx + 1;
      if (i >= STEPS.length) return;
      if (i > 0 && pathMotion()) {
        tl = travel(STEPS[i].edges);
        tl.call(function () { showStep(i); tl = null; });
      } else showStep(i);
    }

    function prev() { stopAll(); if (idx > 0) showStep(idx - 1); }

    function reset() { stopAll(); showStep(-1); }

    function onNode(id) {
      stopAll();
      if (STORE_INFO[id]) {
        var s = STORE_INFO[id];
        idx = -1;
        mark(-1);
        var e = nodeEl(id); if (e) e.classList.add('is-active');
        svg.querySelectorAll('.link[data-store="' + id + '"]').forEach(function (l) { l.classList.add('is-active'); });
        renderPanel('Almacén de datos', s.title, s.text, null);
        buttons();
        return;
      }
      showStep(NODE_STEP[id]);
    }

    bPlay.addEventListener('click', play);
    bNext.addEventListener('click', next);
    bPrev.addEventListener('click', prev);
    bReset.addEventListener('click', reset);
    var onMq = function () { stopAll(); build(); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else mq.addListener(onMq);

    build();
    buttons();
  }

  /* ======================================================================
     2) EXPLORADOR DE NIVELES DFD (zoom semántico)
     ====================================================================== */
  var PROC_NAMES = { 1: 'Registrar comanda', 2: 'Derivar a estaciones', 3: 'Preparar y despachar pedidos', 4: 'Controlar insumos' };
  var SUBS = {
    1: [['1.1', 'Validar', 'comanda'], ['1.2', 'Registrar', 'comanda'], ['1.3', 'Modificar o', 'cancelar', 'comanda']],
    2: [['2.1', 'Clasificar', 'ítems por', 'estación'], ['2.2', 'Generar', 'ticket', 'de barra'], ['2.3', 'Generar', 'ticket de', 'cocina']],
    3: [['3.1', 'Actualizar', 'estado de', 'preparación'], ['3.2', 'Verificar', 'comanda', 'completa'], ['3.3', 'Notificar', 'pedido', 'listo']],
    4: [['4.1', 'Descontar', 'insumos por', 'preparación'], ['4.2', 'Registrar', 'ingreso de', 'insumos'], ['4.3', 'Registrar', 'mermas y', 'ajustes'], ['4.4', 'Generar', 'alertas y', 'reportes']]
  };
  var SUB_FULL = {
    '1.1': 'Validar comanda', '1.2': 'Registrar comanda', '1.3': 'Modificar o cancelar comanda',
    '2.1': 'Clasificar ítems por estación', '2.2': 'Generar ticket de barra', '2.3': 'Generar ticket de cocina',
    '3.1': 'Actualizar estado de preparación', '3.2': 'Verificar comanda completa', '3.3': 'Notificar pedido listo',
    '4.1': 'Descontar insumos por preparación', '4.2': 'Registrar ingreso de insumos', '4.3': 'Registrar mermas y ajustes', '4.4': 'Generar alertas y reportes'
  };
  var HINTS = {
    'contexto': 'Haz clic en el círculo central para ver qué hay dentro del sistema.',
    'nivel-0': 'Cada círculo es un proceso. Haz clic en uno para acercarte a sus pasos.',
    'proceso': 'Estos son los pasos internos del proceso. Abajo está el diagrama oficial. Para volver, usa «Subir un nivel».'
  };
  var BASE = '#analisis-estructurado/dfd';

  function depth(l) { return l === 'contexto' ? 0 : l === 'nivel-0' ? 1 : 2; }
  function hashFor(l) { return l === 'contexto' ? BASE : BASE + '/' + l; }

  function initExplorer(host) {
    var crumbs = $('#lvl-crumbs'), hint = $('#map-hint'), up = $('#lvl-up');
    var current = null, svg = null, tl = null, origin = null;

    function go(level, x, y) {
      origin = (x != null) ? { x: x, y: y } : null;
      location.hash = hashFor(level);
    }

    function node(parent, cls, tip, name, handler) {
      var g = svgEl('g', { 'class': cls, 'data-tip': tip }, parent);
      if (handler) {
        g.setAttribute('tabindex', '0'); g.setAttribute('role', 'link'); g.setAttribute('aria-label', name);
        g.addEventListener('click', handler);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(); } });
      }
      return g;
    }

    function levelContexto() {
      var g = svgEl('g', { 'class': 'lvl' });
      var ents = [
        ['Mesero', 'l', 40], ['Barista', 'l', 150], ['Cocinero', 'l', 260],
        ['Gerente', 'r', 40], ['Proveedor', 'r', 150], ['Encargado|de almacén', 'r', 260]
      ];
      ents.forEach(function (e) {
        var x = e[1] === 'l' ? 10 : 380;
        svgEl('line', { x1: e[1] === 'l' ? 120 : 380, y1: e[2], x2: 250, y2: 150, 'class': 'ln' }, g);
      });
      ents.forEach(function (e) {
        var x = e[1] === 'l' ? 10 : 380;
        var lines = e[0].split('|');
        var n = node(g, 'mnode mnode--ent', 'Entidad externa: ' + lines.join(' '));
        svgEl('rect', { x: x, y: e[2] - 22, width: 110, height: 44, rx: 4, 'class': 'shape' }, n);
        label(n, lines, x + 55, e[2], 13, false, 'lbl');
      });
      svgEl('circle', { cx: 250, cy: 150, r: 64, 'class': 'pulse' }, g);
      var c = node(g, 'mnode mnode--proc mnode--click', 'Sistema de gestión: haz clic para ver qué hay dentro', 'Sistema de gestión. Ver el nivel 0.', function () { go('nivel-0', 250, 150); });
      svgEl('circle', { cx: 250, cy: 150, r: 64, 'class': 'shape' }, c);
      label(c, ['Sistema de', 'gestión'], 250, 150, 15, false, 'lbl b');
      return g;
    }

    function levelNivel0() {
      var g = svgEl('g', { 'class': 'lvl' });
      var xs = [62, 188, 314, 440];
      var t1 = svgEl('text', { x: 250, y: 44, 'text-anchor': 'middle', 'class': 'cap', 'font-size': 13 }, g);
      t1.textContent = 'Los 4 procesos principales';
      for (var i = 0; i < 3; i++) {
        svgEl('path', { d: 'M' + (xs[i] + 48) + ',130 L' + (xs[i + 1] - 50) + ',130', 'class': 'ln ln--arrow', 'marker-end': 'url(#map-arrow)' }, g);
      }
      xs.forEach(function (cx, i) {
        var n = i + 1;
        var lines = [n + '.'].concat(PROC_NAMES[n] === 'Preparar y despachar pedidos' ? ['Preparar y', 'despachar'] : PROC_NAMES[n] === 'Derivar a estaciones' ? ['Derivar a', 'estaciones'] : PROC_NAMES[n] === 'Registrar comanda' ? ['Registrar', 'comanda'] : ['Controlar', 'insumos']);
        var c = node(g, 'mnode mnode--proc mnode--click', 'Proceso ' + n + ': ' + PROC_NAMES[n] + '. Clic para acercarte.', 'Proceso ' + n + ': ' + PROC_NAMES[n], function () { go('proceso-' + n, cx, 130); });
        svgEl('circle', { cx: cx, cy: 130, r: 44, 'class': 'shape' }, c);
        label(c, lines, cx, 130, 12, true, 'lbl');
      });
      var t2 = svgEl('text', { x: 250, y: 215, 'text-anchor': 'middle', 'class': 'cap', 'font-size': 13 }, g);
      t2.textContent = 'Almacenes de datos que usan';
      [['D1', 'Comandas', 8], ['D2', 'Productos y recetas', 175], ['D3', 'Inventario de insumos', 342]].forEach(function (s) {
        var n = node(g, 'mnode mnode--store', s[0] + ' ' + s[1] + ': almacén de datos');
        svgEl('path', { d: 'M' + s[2] + ',232 H' + (s[2] + 150) + ' M' + s[2] + ',272 H' + (s[2] + 150) + ' M' + s[2] + ',232 V272', 'class': 'shape' }, n);
        label(n, [s[0], s[1]], s[2] + 78, 252, 11.5, true, 'lbl');
      });
      return g;
    }

    function levelProceso(n) {
      var g = svgEl('g', { 'class': 'lvl' });
      svgEl('rect', { x: 8, y: 28, width: 484, height: 244, rx: 16, 'class': 'frame' }, g);
      var t = svgEl('text', { x: 24, y: 54, 'class': 'cap', 'font-size': 13 }, g);
      t.textContent = 'Dentro del proceso ' + n + ': ' + PROC_NAMES[n];
      var subs = SUBS[n], r = subs.length === 4 ? 44 : 48;
      var xs = subs.length === 4 ? [76, 196, 316, 436] : [110, 250, 390];
      for (var i = 0; i < subs.length - 1; i++) {
        svgEl('path', { d: 'M' + (xs[i] + r + 3) + ',160 L' + (xs[i + 1] - r - 5) + ',160', 'class': 'ln ln--arrow', 'marker-end': 'url(#map-arrow)' }, g);
      }
      subs.forEach(function (s, i) {
        var nd = node(g, 'mnode mnode--sub', s[0] + ' ' + SUB_FULL[s[0]]);
        svgEl('circle', { cx: xs[i], cy: 160, r: r, 'class': 'shape' }, nd);
        label(nd, s, xs[i], 160, 11, true, 'lbl');
      });
      return g;
    }

    function build(level) {
      if (level === 'contexto') return levelContexto();
      if (level === 'nivel-0') return levelNivel0();
      return levelProceso(+level.split('-')[1]);
    }

    function ensureSvg() {
      if (svg) return;
      svg = svgEl('svg', { viewBox: '0 0 500 300', 'class': 'map__svg', focusable: 'false' }, host);
      var defs = svgEl('defs', null, svg);
      var m = svgEl('marker', { id: 'map-arrow', viewBox: '0 0 10 10', refX: '8', refY: '5', markerWidth: '7', markerHeight: '7', orient: 'auto-start-reverse' }, defs);
      svgEl('path', { d: 'M0,0 L10,5 L0,10 z', 'class': 'mk' }, m);
    }

    function renderChrome(level) {
      var items = [{ l: 'Contexto', h: BASE, k: 'contexto' }];
      if (level !== 'contexto') items.push({ l: 'Nivel 0', h: BASE + '/nivel-0', k: 'nivel-0' });
      if (level.indexOf('proceso') === 0) {
        var n = level.split('-')[1];
        items.push({ l: 'Proceso ' + n + ': ' + PROC_NAMES[n], h: hashFor(level), k: level });
      }
      var html = '';
      items.forEach(function (it, i) {
        var last = i === items.length - 1;
        html += '<li>' + (last ? '<span aria-current="page">' + it.l + '</span>' : '<a href="' + it.h + '">' + it.l + '</a>') + '</li>';
      });
      crumbs.innerHTML = html;
      hint.textContent = level === 'contexto' ? HINTS.contexto : level === 'nivel-0' ? HINTS['nivel-0'] : HINTS.proceso;
      up.disabled = level === 'contexto';
      up.dataset.target = level === 'contexto' ? '' : (level === 'nivel-0' ? 'contexto' : 'nivel-0');
    }

    function setLevel(level) {
      ensureSvg();
      renderChrome(level);
      var prevLevel = current;
      current = level;
      var next = build(level);
      var old = svg.querySelector('.lvl');

      if (tl) { tl.progress(1); tl.kill(); tl = null; old = svg.querySelector('.lvl'); }

      if (!old || !prevLevel || !motion()) {
        if (old) old.remove();
        svg.appendChild(next);
        origin = null;
        return;
      }
      var deeper = depth(level) > depth(prevLevel);
      var o = origin || { x: 250, y: 150 };
      var ox = deeper ? o.x : 250, oy = deeper ? o.y : 150;
      tl = gsap.timeline({ onComplete: function () { tl = null; gsap.set(next, { clearProps: 'all' }); } });
      tl.to(old, { opacity: 0, scale: deeper ? 1.8 : 0.6, svgOrigin: ox + ' ' + oy, duration: 0.3, ease: 'power2.in' });
      tl.add(function () { old.remove(); svg.appendChild(next); });
      tl.fromTo(next, { opacity: 0, scale: deeper ? 0.55 : 1.5, svgOrigin: '250 150' }, { opacity: 1, scale: 1, svgOrigin: '250 150', duration: 0.42, ease: 'power3.out' });
      origin = null;
    }

    up.addEventListener('click', function () {
      var t = up.dataset.target;
      if (t) go(t);
    });

    // Estado inicial: nivel "contexto"
    setLevel('contexto');

    var lastWasDfd = false;
    document.addEventListener('typica:route', function (e) {
      var r = e.detail;
      var onDfd = r.view === 'analisis-estructurado' && r.top === 'dfd';
      if (!onDfd) { lastWasDfd = false; return; }
      var lv = r.level || 'contexto';
      if (lv !== current) {
        if (!lastWasDfd) { origin = null; var old = svg.querySelector('.lvl'); if (old) old.remove(); current = null; }
        setLevel(lv);
      }
      lastWasDfd = true;
    });
  }

  var stage = document.getElementById('sim-stage');
  if (stage) initSim(stage);
  var mapHost = document.getElementById('map-host');
  if (mapHost) initExplorer(mapHost);
})();
