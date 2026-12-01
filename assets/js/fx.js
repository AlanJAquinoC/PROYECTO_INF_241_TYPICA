/* ==========================================================================
   Typica Café · fx.js — «De la altura a la taza»
   Intro, cursor (grano de café), luz ambiental, portada por actos y transiciones.
   Reglas: solo transform/opacity, capas separadas, nada corre si no se ve,
   todo respeta prefers-reduced-motion y se apaga en pantallas táctiles.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var G = window.gsap;
  var ST = window.ScrollTrigger;
  if (G) { try { G.registerPlugin(ST, window.DrawSVGPlugin); } catch (e) {} }

  var resolveReady;
  var ready = new Promise(function (r) { resolveReady = r; });
  var pointer = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0, moved: false };

  /* ---------------- Intro (una vez por sesión, corta) ---------------- */
  function intro() {
    var el = $('#intro');
    var seen = false;
    try { seen = sessionStorage.getItem('typica-intro') === '1'; } catch (e) {}
    var startsHome = !location.hash || /^#(inicio)?$/.test(location.hash);
    if (!el || !G || reduce || seen || !startsHome || !window.DrawSVGPlugin) {
      if (el) el.remove();
      root.classList.remove('show-intro');
      resolveReady();
      return;
    }
    root.classList.add('is-intro');
    var n = $('#intro-n'), counter = { v: 0 }, done = false;
    var finish = function () {
      if (done) return; done = true;
      try { sessionStorage.setItem('typica-intro', '1'); } catch (e) {}
      G.timeline({ onComplete: function () { el.remove(); root.classList.remove('is-intro', 'show-intro'); } })
        .to('.intro__in, .intro__count, .intro__skip', { opacity: 0, y: -20, duration: 0.35, ease: 'power2.in' })
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'expo.inOut' }, '-=0.05')
        .add(resolveReady, '-=0.5');
    };
    var tl = G.timeline({ onComplete: finish });
    G.set('.intro .draw', { drawSVG: '0%' });
    G.set('.im-cherry', { scale: 0, transformOrigin: 'center' });
    G.set('.intro__word span', { yPercent: 110 });
    tl.to(counter, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: function () { n.textContent = Math.round(counter.v); } }, 0)
      .to('.intro .im:not(.im--leaf)', { drawSVG: '100%', duration: 0.9, ease: 'power2.inOut', stagger: 0.06 }, 0.05)
      .to('.intro .im--leaf', { drawSVG: '100%', duration: 0.55, ease: 'power2.out', stagger: 0.07 }, 0.45)
      .to('.im-cherry', { scale: 1, duration: 0.4, ease: 'back.out(3)', stagger: 0.08 }, 0.9)
      .to('.intro__word span', { yPercent: 0, duration: 0.7, ease: 'expo.out', stagger: 0.05 }, 0.8)
      .from('.intro__sub', { opacity: 0, y: 8, duration: 0.5 }, 1.1)
      .to({}, { duration: 0.2 });
    var skip = function () { tl.kill(); finish(); };
    $('.intro__skip', el).addEventListener('click', skip);
    document.addEventListener('keydown', function onKey(e) { if (e.key === 'Escape') { document.removeEventListener('keydown', onKey); skip(); } });
  }

  /* ---------------- Cursor: un grano de café + luz cálida ---------------- */
  var DARK = '[data-dark], .formul, .purpose, .sim__stage, .explorer__map, .ocard, .cta, .inst-card, .tnode--core, html.show-intro .intro';
  function cursor() {
    var c = $('.cursor'), glow = $('.glow');
    if (!c || !fine || !G || reduce) { if (c) c.remove(); if (glow) glow.remove(); return; }
    root.classList.add('has-cursor');
    var bean = $('.cursor__bean', c), label = $('.cursor__label', c);
    var bx = G.quickSetter(bean, 'x', 'px'), by = G.quickSetter(bean, 'y', 'px');
    var rot = G.quickTo(bean, 'rotation', { duration: 0.5, ease: 'power3' });
    var sc = G.quickTo(bean, 'scale', { duration: 0.35, ease: 'power3' });
    var lx = G.quickTo(label, 'x', { duration: 0.25, ease: 'power3' }), ly = G.quickTo(label, 'y', { duration: 0.25, ease: 'power3' });
    var gx = G.quickTo(glow, 'x', { duration: 1.1, ease: 'power3' }), gy = G.quickTo(glow, 'y', { duration: 1.1, ease: 'power3' });
    var lastX = 0, shown = false, hot = false;
    G.set(bean, { rotation: 25 });

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX; pointer.y = e.clientY; pointer.moved = true;
      pointer.nx = e.clientX / innerWidth - 0.5; pointer.ny = e.clientY / innerHeight - 0.5;
      if (!shown) { shown = true; c.classList.add('is-on'); glow.classList.add('is-on'); }
      bx(e.clientX); by(e.clientY); lx(e.clientX); ly(e.clientY); gx(e.clientX); gy(e.clientY);
      var vx = e.clientX - lastX; lastX = e.clientX;
      rot(25 + Math.max(-35, Math.min(35, vx * 1.6)));
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { c.classList.remove('is-on'); glow.classList.remove('is-on'); shown = false; });
    document.addEventListener('pointerdown', function () { sc(hot ? 1.3 : 0.75); });
    document.addEventListener('pointerup', function () { sc(hot ? 1.7 : 1); });

    var HOT = 'a, button, summary, [role="button"], .term, .mnode--click, .node, .ticket, .fact, .stop, .tnode, .chips li';
    document.addEventListener('pointerover', function (e) {
      var t = e.target; if (!t.closest) return;
      var canvas = t.closest('.dc');
      var lab = canvas ? null : t.closest('[data-cursor]');
      hot = !canvas && !!t.closest(HOT);
      c.classList.toggle('is-off', !!canvas);
      c.classList.toggle('is-hot', hot);
      c.classList.toggle('is-dark', !!t.closest(DARK));
      c.classList.toggle('is-label', !!lab);
      if (lab) label.textContent = lab.getAttribute('data-cursor');
      sc(hot ? 1.7 : 1);
    });
  }

  /* ---------------- Barra superior transparente sobre el amanecer ---------------- */
  function topbarState() {
    var onHome = function () { return document.body.getAttribute('data-view') === 'inicio'; };
    var tick = function () { root.classList.toggle('at-top', onHome() && window.scrollY < 40); };
    window.addEventListener('scroll', tick, { passive: true });
    document.addEventListener('typica:route', function () { requestAnimationFrame(tick); });
    tick();
  }

  /* ---------------- Portada ---------------- */
  var heroDone = false;
  function heroIn() {
    if (heroDone) return; heroDone = true;
    splitWords();
    var cue = $('.scrollcue');
    if (cue) cue.addEventListener('click', function () { var t = $('.act--problem'); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
    if (!G || reduce) { root.classList.add('no-scrollfx'); $$('.statement__text .w').forEach(function (w) { w.style.opacity = 1; }); return; }

    // Entrada: los renglones suben, el paisaje se asienta, la planta crece
    var tl = G.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero3__title .ln > span', { yPercent: 108, duration: 1.2, stagger: 0.09 }, 0.05)
      .from('#view-inicio [data-hero]', { opacity: 0, y: 16, duration: 0.9, stagger: 0.07 }, 0.4)
      .from('.land .ly--far, .land .ly--mid', { yPercent: 6, duration: 1.8, stagger: 0.08 }, 0)
      .from('.land .ly--near, .land .ly--front', { yPercent: 10, duration: 1.6, stagger: 0.08 }, 0.05)
      .from('.plant3 .stem', { drawSVG: '0%', duration: 1.2, ease: 'power2.inOut' }, 0.35)
      .from('.plant3 .tier', { scale: 0, transformOrigin: '50% 100%', duration: 0.9, ease: 'back.out(1.8)', stagger: { each: 0.09, from: 'start' } }, 0.6)
      .from('.plant3 .ch', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(3)', stagger: 0.08 }, 1.1)
      .from('.stamp', { opacity: 0, scale: 0.6, duration: 1 }, 0.9);

    plantSway();
    homeScroll();
  }

  // La planta se inclina hacia el cursor con un poco de brisa; se detiene si no se ve
  function plantSway() {
    var tiers = $$('.plant3 .tier');
    if (!tiers.length) return;
    tiers.forEach(function (t) { G.set(t, { svgOrigin: t.getAttribute('data-o') }); });
    var setters = tiers.map(function (t) { return G.quickSetter(t, 'rotation', 'deg'); });
    var cur = tiers.map(function () { return 0; });
    var running = false;
    var loop = function (time) {
      tiers.forEach(function (t, i) {
        var k = 1 + (tiers.length - i) * 0.0 + i * 0.35;      // las ramas altas se mueven más
        var target = (fine && pointer.moved ? pointer.nx * 9 * k : 0) + Math.sin(time * 1.3 + i * 0.8) * 1.4 * k;
        cur[i] += (target - cur[i]) * 0.06;
        setters[i](cur[i]);
      });
    };
    var start = function () { if (!running) { running = true; G.ticker.add(loop); } };
    var stop = function () { if (running) { running = false; G.ticker.remove(loop); } };
    if (ST) ST.create({ trigger: '.hero3', start: 'top bottom', end: 'bottom top', onToggle: function (s) { s.isActive ? start() : stop(); } });
    else start();
  }

  function splitWords() {
    $$('[data-words]').forEach(function (el) {
      if (el.dataset.split) return; el.dataset.split = '1';
      el.innerHTML = el.textContent.trim().split(/\s+/).map(function (w) {
        var key = /^(pierde|tarde|nadie)/i.test(w) ? ' is-key' : '';
        return '<span class="w' + key + '">' + w + '</span>';
      }).join(' ');
    });
  }

  function homeScroll() {
    if (!ST) return;
    var mm = G.matchMedia();

    // Paisaje: cada capa es su propio elemento; solo se traslada
    $$('.land .ly[data-speed]').forEach(function (ly) {
      var s = parseFloat(ly.getAttribute('data-speed'));
      G.to(ly, { yPercent: s * 0.9, ease: 'none', scrollTrigger: { trigger: '.hero3', start: 'top top', end: 'bottom top', scrub: true } });
    });
    G.to('.hero3__copy', { yPercent: -18, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero3', start: 'center center', end: 'bottom top', scrub: true } });
    G.to('.mascot', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero3', start: 'top top', end: 'bottom top', scrub: true } });
    if (fine) {
      var layers = $$('.land .ly[data-speed]').map(function (ly) { return { s: parseFloat(ly.getAttribute('data-speed')), x: G.quickTo(ly, 'x', { duration: 1.4, ease: 'power3' }) }; });
      $('.hero3').addEventListener('pointermove', function () { layers.forEach(function (L) { L.x(pointer.nx * -L.s * 1.6); }); });
    }

    // Acto 1: el texto se "pinta" y las comandas caen al riel
    G.to('.statement__text .w', { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.statement__text', start: 'top 80%', end: 'bottom 40%', scrub: 0.5 } });
    G.from('.rail__wire', { scaleX: 0, transformOrigin: '0 50%', duration: 1.2, ease: 'expo.inOut', scrollTrigger: { trigger: '.rail', start: 'top 85%' } });
    $$('.ticket').forEach(function (t, i) {
      G.from(t, { y: -120, rotation: (i % 2 ? -16 : 16), opacity: 0, duration: 1.5, delay: 0.25 + i * 0.16, ease: 'elastic.out(1, .5)', clearProps: 'transform,opacity,transition',
        onStart: function () { t.style.transition = 'none'; },   // sin transición CSS mientras GSAP la mueve
        scrollTrigger: { trigger: '.rail', start: 'top 80%' } });
    });

    // Acto 2: recorrido fijado y en horizontal (escritorio) o en vertical (móvil)
    mm.add('(min-width: 900px)', function () {
      var track = $('.journey__track'), vp = $('.journey__viewport');
      var dist = function () { return Math.max(0, track.scrollWidth - vp.clientWidth); };
      var end = function () { return '+=' + (dist() + innerHeight * 0.4); };
      var move = G.to(track, { x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: '.journey', start: 'top top', end: end, pin: '.journey__pin', scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } });
      if (window.DrawSVGPlugin) G.fromTo('.journey__line path', { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none',
        scrollTrigger: { trigger: '.journey', start: 'top top', end: end, scrub: 0.8, invalidateOnRefresh: true } });
      $$('.journey__step').forEach(function (st) {
        if (window.DrawSVGPlugin) G.from(st.querySelectorAll('.journey__ico > *'), { drawSVG: '0%', duration: 1.1, ease: 'power2.out', stagger: 0.06,
          scrollTrigger: { trigger: st, containerAnimation: move, start: 'left 88%', toggleActions: 'play none none reverse' } });
        G.from(st.querySelectorAll('.journey__n, .journey__t, .journey__d, .journey__tag'), { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07,
          scrollTrigger: { trigger: st, containerAnimation: move, start: 'left 85%', toggleActions: 'play none none reverse' } });
      });
    });
    mm.add('(max-width: 899.98px)', function () {
      $$('.journey__step').forEach(function (st) {
        G.from(st.children, { y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: st, start: 'top 85%' } });
      });
    });

    // Acto 3: cifras que cuentan y fotos que se descubren
    $$('.fact__n[data-count]').forEach(function (n) {
      var to = +n.getAttribute('data-count'), o = { v: 0 };
      n.textContent = '0';
      G.to(o, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: function () { n.textContent = Math.round(o.v); },
        scrollTrigger: { trigger: '.facts', start: 'top 82%' } });
    });
    G.from('.fact', { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.facts', start: 'top 85%' } });
    G.from('.stop', { y: 36, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.route', start: 'top 82%' } });
    peek();
    vine();
    setTimeout(function () { ST.refresh(); }, 300);
  }

  function peek() {
    var box = $('.peek'); if (!box || !fine) return;
    var img = $('img', box);
    var px = G.quickTo(box, 'x', { duration: 0.6, ease: 'power3' }), py = G.quickTo(box, 'y', { duration: 0.6, ease: 'power3' });
    var pr = G.quickTo(box, 'rotation', { duration: 0.8, ease: 'power3' });
    var last = 0;
    $$('.stop[data-img]').forEach(function (a) {
      var src = a.getAttribute('data-img');
      var pre = new Image(); pre.src = src;                       // precarga para que no parpadee
      a.addEventListener('pointerenter', function (e) {
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
        if (!box.classList.contains('is-on')) G.set(box, { x: e.clientX + 150, y: e.clientY });
        box.classList.add('is-on'); G.to(box, { scale: 1, duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
      });
      a.addEventListener('pointerleave', function () { box.classList.remove('is-on'); G.to(box, { scale: 0.6, duration: 0.4, ease: 'power2.in', overwrite: 'auto' }); });
      a.addEventListener('pointermove', function (e) {
        px(e.clientX + 150); py(e.clientY); pr(Math.max(-10, Math.min(10, (e.clientX - last) * 0.6))); last = e.clientX;
      });
    });
  }


  /* ---------------- La rama que se dibuja a lo largo del Inicio ---------------- */
  var NS = 'http://www.w3.org/2000/svg';
  function vine() {
    var view = $('#view-inicio');
    if (!view || !window.DrawSVGPlugin || innerWidth < 1100 || $('.vine', view)) return;
    var hero = $('.hero3', view);
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'vine'); svg.setAttribute('aria-hidden', 'true');
    view.insertBefore(svg, view.firstChild);
    var path = document.createElementNS(NS, 'path');
    path.setAttribute('class', 'vine__stem'); svg.appendChild(path);
    var leafBox = document.createElementNS(NS, 'g'); svg.appendChild(leafBox);
    var leaves = [];
    function build() {
      var H = view.offsetHeight, y0 = hero.offsetHeight * 0.82, y1 = H - 40, step = 560;
      svg.setAttribute('viewBox', '0 0 110 ' + H); svg.style.height = H + 'px';
      var d = 'M 70 ' + y0, x = 70, k = 0;
      for (var y = y0; y < y1; y += step) {
        var ny = Math.min(y + step, y1), nx = (k++ % 2) ? 72 : 34;
        d += ' C ' + x + ' ' + (y + step * 0.45) + ' ' + nx + ' ' + (ny - step * 0.45) + ' ' + nx + ' ' + ny; x = nx;
      }
      path.setAttribute('d', d);
      leafBox.textContent = ''; leaves = [];
      var L = path.getTotalLength();
      for (var t = 160, i = 0; t < L - 60; t += 230, i++) {
        var p = path.getPointAtLength(t), q = path.getPointAtLength(t + 2);
        var ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + (i % 2 ? 60 : 120);
        var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'vl');
        g.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(.34)');
        g.innerHTML = '<g class="leaf-w"><use class="leaf" href="#lf"/></g>' + (i % 3 === 1 ? '<circle cx="30" cy="22" r="13"/><circle cx="48" cy="30" r="11"/>' : '');
        leafBox.appendChild(g); leaves.push({ el: g, f: t / L });
      }
    }
    build();
    G.set(path, { drawSVG: '0%' });
    ST.create({ trigger: view, start: function () { return 'top+=' + Math.round(hero.offsetHeight * 0.5) + ' top'; }, end: 'bottom bottom', scrub: 0.6,
      onRefreshInit: build,
      onUpdate: function (self) {
        var p = self.progress;
        G.set(path, { drawSVG: (p * 100) + '%' });
        leaves.forEach(function (l) { l.el.classList.toggle('on', l.f < p); });
      } });
  }

  /* ---------------- Pie: reloj de La Paz, volver arriba, noche con profundidad ---------------- */
  function footer() {
    var clock = $('[data-clock]');
    if (clock) {
      var fmt = null;
      try { fmt = new Intl.DateTimeFormat('es-BO', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/La_Paz' }); } catch (e) {}
      var tick = function () { if (fmt) clock.textContent = fmt.format(new Date()); };
      tick(); setInterval(tick, 30000);
    }
    var top = $('.totop');
    if (top) top.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      var f = $('#contenido'); if (f) f.focus({ preventScroll: true });
    });
    if (!G || !ST || reduce) return;
    $$('.foot .nl[data-speed]').forEach(function (l) {
      var sp = parseFloat(l.getAttribute('data-speed'));
      G.fromTo(l, { yPercent: sp }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'top 20%', scrub: true } });
    });
    G.from('.foot__word span', { yPercent: 60, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '.foot__word', start: 'top 98%' } });
    G.from('.foot__top > *', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.foot__top', start: 'top 88%' } });
  }

  /* ---------------- Entradas sutiles en todas las vistas (IntersectionObserver + CSS) ---------------- */
  function reveals() {
    if (reduce || !('IntersectionObserver' in window)) { root.classList.add('no-io'); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    var sel = '.view:not(#view-inicio) .h2, .view__head, .cover, .tree__row, .goal, .verbs li, .gkey, .person, .steplist li, .mcard, .ocard, .faults li, .objs li, .note';
    $$(sel).forEach(function (el) {
      if (el.hasAttribute('data-reveal') || el.closest('[data-reveal]')) return;
      if (!el.classList.contains('view__head')) el.classList.add('rv');
      io.observe(el);
    });
  }

  /* Una rama de café en la cabecera de cada vista interna: el hilo verde de toda la web */
  function headArt() {
    var src = $('.plant3');
    if (!src) return;
    var tiers = $$('.tier', src).map(function (t) { return t.outerHTML; }).join('');
    $$('.view:not(#view-inicio) .view__head').forEach(function (h) {
      var a = document.createElementNS(NS, 'svg');
      a.setAttribute('class', 'head-art'); a.setAttribute('viewBox', '80 20 250 390'); a.setAttribute('aria-hidden', 'true');
      a.innerHTML = '<path class="stem" d="M200 400C194 350 214 304 200 250C188 200 208 160 200 110C196 84 202 64 200 46"/>' + tiers;
      h.appendChild(a);
    });
  }
  function headArtIn(view) {
    var a = view && view.querySelector('.head-art');
    if (!a || a.dataset.done || !G || reduce) return;
    a.dataset.done = '1';
    var tiers = $$('.tier', a);
    tiers.forEach(function (t) { G.set(t, { svgOrigin: t.getAttribute('data-o') }); });
    if (window.DrawSVGPlugin) G.from(a.querySelector('.stem'), { drawSVG: '0%', duration: 1.6, ease: 'power2.inOut', delay: 0.15 });
    G.from(tiers, { scale: 0, duration: 1, ease: 'back.out(1.7)', stagger: 0.12, delay: 0.5 });
    G.to(tiers, { rotation: function (i) { return (i % 2 ? 3 : -3) * (1 + i * 0.3); }, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.25, delay: 1.7 });
  }

  /* ---------------- Botones magnéticos ---------------- */
  function magnetic() {
    if (!fine || !G || reduce) return;
    $$('.btn--primary, .btn--gold').forEach(function (b) {
      var x = G.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), y = G.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.2); y((e.clientY - r.top - r.height / 2) * 0.28);
      });
      b.addEventListener('pointerleave', function () { x(0); y(0); });
    });
  }

  /* ---------------- Transición entre vistas ---------------- */
  function viewTransitions() {
    if (!G || reduce) return;
    var lastView = null;
    document.addEventListener('typica:route', function (e) {
      var v = e.detail && e.detail.view;
      if (!v || v === lastView) return;
      var first = lastView === null; lastView = v;
      if (first) { headArtIn(document.getElementById('view-' + v)); return; }
      var el = document.getElementById('view-' + v);
      requestAnimationFrame(function () { headArtIn(el); });
      var head = el && el.querySelector('.view__head');
      if (head) G.from(head.children, { y: 34, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, clearProps: 'all' });
    });
  }

  function init() {
    intro();
    cursor();
    topbarState();
    headArt();
    reveals();
    footer();
    magnetic();
    viewTransitions();
  }

  window.TypicaFX = { ready: ready, heroIn: heroIn };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
