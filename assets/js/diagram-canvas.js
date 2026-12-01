/* ==========================================================================
   Typica Café · diagram-canvas.js
   Convierte un exporte HTML de draw.io en un lienzo interactivo dentro de la página:
   - arrastrar para mover, Ctrl/⌘ + rueda o pellizco para acercar, doble clic para zoom
   - botones +, −, ajustar; teclado (+, −, 0, flechas)
   - resalta la figura bajo el cursor
   Si algo falla, el visor vuelve al iframe clásico (fallback).
   ========================================================================== */
(function () {
  'use strict';

  var VIEWER_SRC = 'https://viewer.diagrams.net/js/viewer-static.min.js';
  var loading = null;

  function loadViewer() {
    if (window.GraphViewer) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = VIEWER_SRC; s.async = true;
      s.onload = function () { window.GraphViewer ? res() : rej(new Error('GraphViewer no disponible')); };
      s.onerror = function () { loading = null; rej(new Error('No se pudo cargar el visor de draw.io')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  var cache = {};
  function fetchConfig(url) {
    if (cache[url]) return cache[url];
    cache[url] = fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var el = doc.querySelector('.mxgraph[data-mxgraph]');
      if (!el) throw new Error('El archivo no tiene un diagrama de draw.io');
      return JSON.parse(el.getAttribute('data-mxgraph'));
    });
    return cache[url];
  }

  /* Renderiza fuera de pantalla con GraphViewer y devuelve un <svg> autónomo */
  function renderSvg(cfg) {
    return new Promise(function (res, rej) {
      var tmp = document.createElement('div');
      tmp.style.cssText = 'position:fixed;left:-99999px;top:0;width:2400px;visibility:hidden;pointer-events:none';
      var conf = Object.assign({}, cfg, { 'dark-mode': false, toolbar: null, nav: false, lightbox: false, resize: false, highlight: '#B23A1E' });
      tmp.className = 'mxgraph';
      tmp.setAttribute('data-mxgraph', JSON.stringify(conf));
      document.body.appendChild(tmp);
      try {
        window.GraphViewer.createViewerForElement(tmp, function (viewer) {
          try {
            var g = viewer.graph;
            var svg = g.getSvg(null, 1, 24, false, null, true, true, null, null, false, false, 'light');
            document.body.removeChild(tmp);
            res(svg);
          } catch (e) { document.body.removeChild(tmp); rej(e); }
        });
      } catch (e) { if (tmp.parentNode) document.body.removeChild(tmp); rej(e); }
    });
  }

  function Canvas(stage, opts) {
    this.stage = stage;
    this.opts = opts || {};
    this.k = 1; this.x = 0; this.y = 0;
    this.min = 0.15; this.max = 6;
    this.pointers = new Map();
    this.inner = document.createElement('div');
    this.inner.className = 'dc__inner';
    stage.appendChild(this.inner);
    this.bind();
  }

  Canvas.prototype.setSvg = function (svg) {
    this.inner.innerHTML = '';
    svg.removeAttribute('style');
    var vb = svg.viewBox && svg.viewBox.baseVal;
    var w = parseFloat(svg.getAttribute('width')) || (vb && vb.width) || 800;
    var h = parseFloat(svg.getAttribute('height')) || (vb && vb.height) || 600;
    svg.setAttribute('width', w); svg.setAttribute('height', h);
    svg.classList.add('dc__svg');
    this.inner.appendChild(svg);
    // Encuadre real: medimos el contenido dibujado y ajustamos el viewBox a él
    try {
      var bb = svg.getBBox();
      if (bb && bb.width > 10 && bb.height > 10) {
        var pad = 24;
        svg.setAttribute('viewBox', (bb.x - pad) + ' ' + (bb.y - pad) + ' ' + (bb.width + pad * 2) + ' ' + (bb.height + pad * 2));
        w = bb.width + pad * 2; h = bb.height + pad * 2;
        svg.setAttribute('width', w); svg.setAttribute('height', h);
      }
    } catch (e) { /* sin getBBox: usamos el tamaño declarado */ }
    this.w = w; this.h = h;
    this.markShapes(svg);
    this.fit(false);
  };

  /* Agrupa elementos por celda para el resaltado al pasar el cursor */
  Canvas.prototype.markShapes = function (svg) {
    var cells = svg.querySelectorAll('[data-cell-id]');
    if (cells.length) { svg.classList.add('dc--cells'); return; }
    // Fallback: cada <g> hijo directo del grupo principal es una celda
    var root = svg.querySelector('g > g') ? svg.querySelector('g') : null;
    if (!root) return;
    Array.prototype.forEach.call(root.children, function (n) { if (n.tagName && n.tagName.toLowerCase() === 'g') n.classList.add('dc__cell'); });
  };

  Canvas.prototype.apply = function (animate) {
    var t = 'translate(' + this.x + 'px,' + this.y + 'px) scale(' + this.k + ')';
    if (animate && window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.to(this.inner, { transform: t, duration: 0.45, ease: 'power3.out', overwrite: true });
    } else {
      if (window.gsap) gsap.killTweensOf(this.inner);
      this.inner.style.transform = t;
    }
    if (this.opts.onZoom) this.opts.onZoom(this.k);
  };

  Canvas.prototype.fit = function (animate) {
    var r = this.stage.getBoundingClientRect();
    if (!r.width || !this.w) return;
    var k = Math.min(r.width / this.w, r.height / this.h) * 0.94;
    this.k = Math.max(this.min, Math.min(this.max, k));
    this.x = (r.width - this.w * this.k) / 2;
    this.y = (r.height - this.h * this.k) / 2;
    this.apply(animate);
  };

  Canvas.prototype.zoomAt = function (factor, cx, cy, animate) {
    var r = this.stage.getBoundingClientRect();
    if (cx == null) { cx = r.width / 2; cy = r.height / 2; }
    var k = Math.max(this.min, Math.min(this.max, this.k * factor));
    var f = k / this.k;
    this.x = cx - (cx - this.x) * f;
    this.y = cy - (cy - this.y) * f;
    this.k = k;
    this.apply(animate);
  };

  Canvas.prototype.pan = function (dx, dy, animate) { this.x += dx; this.y += dy; this.apply(animate); };

  Canvas.prototype.bind = function () {
    var self = this, st = this.stage;
    var last = null, pinch = null, moved = false;

    st.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      st.setPointerCapture(e.pointerId);
      self.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = false;
      if (self.pointers.size === 1) { last = { x: e.clientX, y: e.clientY }; st.classList.add('is-grabbing'); }
      if (self.pointers.size === 2) {
        var p = Array.from(self.pointers.values());
        pinch = { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) };
      }
    });
    st.addEventListener('pointermove', function (e) {
      if (!self.pointers.has(e.pointerId)) return;
      self.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (self.pointers.size === 2 && pinch) {
        var p = Array.from(self.pointers.values());
        var d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
        var r = st.getBoundingClientRect();
        self.zoomAt(d / pinch.d, (p[0].x + p[1].x) / 2 - r.left, (p[0].y + p[1].y) / 2 - r.top);
        pinch.d = d; moved = true;
      } else if (last) {
        var dx = e.clientX - last.x, dy = e.clientY - last.y;
        if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
        last = { x: e.clientX, y: e.clientY };
        self.pan(dx, dy);
      }
    });
    var end = function (e) {
      self.pointers.delete(e.pointerId);
      if (self.pointers.size < 2) pinch = null;
      if (!self.pointers.size) { last = null; st.classList.remove('is-grabbing'); }
    };
    st.addEventListener('pointerup', end);
    st.addEventListener('pointercancel', end);

    st.addEventListener('dblclick', function (e) {
      var r = st.getBoundingClientRect();
      self.zoomAt(e.shiftKey ? 1 / 1.8 : 1.8, e.clientX - r.left, e.clientY - r.top, true);
    });

    st.addEventListener('wheel', function (e) {
      var free = self.opts.isFree && self.opts.isFree();
      if (!(e.ctrlKey || e.metaKey || free)) { if (self.opts.onHint) self.opts.onHint(); return; }
      e.preventDefault();
      var r = st.getBoundingClientRect();
      var factor = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0022));
      self.zoomAt(factor, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });

    st.addEventListener('keydown', function (e) {
      var step = 60, handled = true;
      switch (e.key) {
        case '+': case '=': self.zoomAt(1.25, null, null, true); break;
        case '-': case '_': self.zoomAt(0.8, null, null, true); break;
        case '0': self.fit(true); break;
        case 'ArrowLeft': self.pan(step, 0, true); break;
        case 'ArrowRight': self.pan(-step, 0, true); break;
        case 'ArrowUp': self.pan(0, step, true); break;
        case 'ArrowDown': self.pan(0, -step, true); break;
        default: handled = false;
      }
      if (handled) e.preventDefault();
    });

    if (window.ResizeObserver) {
      var t;
      new ResizeObserver(function () { clearTimeout(t); t = setTimeout(function () { if (self.w) self.fit(false); }, 120); }).observe(st);
    }
  };

  window.DiagramCanvas = {
    mount: function (stage, url, opts) {
      var c = stage._dc || (stage._dc = new Canvas(stage, opts));
      return loadViewer()
        .then(function () { return fetchConfig(url); })
        .then(renderSvg)
        .then(function (svg) { c.setSvg(svg); return c; });
    }
  };
})();
