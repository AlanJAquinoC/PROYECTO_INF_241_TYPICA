/* ==========================================================================
   Typica Café · main.js (script clásico, sin imports)
   - Router por hash con store de Alpine ($store.nav)
   - Menú: cierre limpio tras elegir un enlace
   - Visor reutilizable de diagramas (iframe diferido, pantalla completa, leyenda, resumen)
   - Revelados con GSAP + ScrollTrigger, entrada del hero, barras del cronograma
   - Video: estado "en preparación" si tutorial.mp4 no existe
   ========================================================================== */

(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Movimiento: GSAP + matchMedia ---------- */
  var motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsapOK = !!window.gsap;
  if (gsapOK) {
    try { gsap.registerPlugin(window.ScrollTrigger); } catch (e) { /* sin ScrollTrigger: los bloques quedan visibles */ }
    try { gsap.registerPlugin(window.MotionPathPlugin); } catch (e) { /* sin MotionPath: el simulador resalta sin partícula */ }
    var mm = gsap.matchMedia();
    mm.add({ ok: '(prefers-reduced-motion: no-preference)' }, function () {
      motionOK = true;
      return function () { motionOK = false; };
    });
  }
  var scrollTriggerOK = function () { return gsapOK && !!window.ScrollTrigger; };

  /* ---------- Mapa de vistas y sub-rutas ---------- */
  var VIEWS = {
    'inicio': { label: 'Inicio' },
    'marco-teorico': { label: 'Marco teórico' },
    'analisis-estructurado': { label: 'Análisis estructurado' },
    'orientado-objetos': { label: 'Orientado a objetos' },
    'cronograma': { label: 'Cronograma' },
    'video': { label: 'Video' },
    'contactos': { label: 'Contactos' }
  };

  var SUB_LABEL = {
    'marco-teorico': {
      'introduccion': 'Introducción', 'antecedentes': 'Antecedentes', 'problema': 'Planteamiento del problema',
      'arbol': 'Árbol de problemas', 'formulacion': 'Formulación del problema',
      'objetivos': 'Propósito del estudio', 'alcance': 'Justificación y alcances',
      'metodologia': 'Método, medios e instrumentos', 'planificacion': 'Planificación de actividades'
    },
    'analisis-estructurado': {
      'simulador': 'Simulador de flujo', 'proposito': 'Declaración de propósitos', 'contexto': 'Diagrama de contexto',
      'acontecimientos': 'Lista de acontecimientos', 'dfd': 'Diagramas de flujo de datos por niveles'
    },
    'orientado-objetos': {
      'casos-de-uso': 'Diagrama de casos de uso', 'clases': 'Diagrama de clases',
      'secuencia': 'Diagrama de secuencia', 'comunicacion': 'Diagrama de comunicación'
    }
  };

  var PROCESOS = {
    '1': 'Registrar comanda', '2': 'Derivar a estaciones',
    '3': 'Preparar y despachar pedidos', '4': 'Controlar insumos'
  };

  var VALID = {};
  Object.keys(SUB_LABEL).forEach(function (v) { VALID[v] = Object.keys(SUB_LABEL[v]); });
  VALID['analisis-estructurado'] = VALID['analisis-estructurado'].concat(['dfd/nivel-0', 'dfd/proceso-1', 'dfd/proceso-2', 'dfd/proceso-3', 'dfd/proceso-4']);

  /* Enlaces antiguos de la versión anterior del sitio */
  var LEGACY = {
    'introduccion': 'marco-teorico/introduccion', 'problema': 'marco-teorico/problema',
    'objetivos': 'marco-teorico/objetivos', 'diagramas': 'analisis-estructurado',
    'uml': 'orientado-objetos', 'planificacion': 'cronograma', 'equipo': 'contactos'
  };

  function parse() {
    var raw = '';
    try { raw = decodeURIComponent((location.hash || '').replace(/^#\/?/, '')); } catch (e) { raw = ''; }
    raw = raw.trim();
    if (LEGACY[raw]) { raw = LEGACY[raw]; try { history.replaceState(null, '', '#' + raw); } catch (e) {} }
    var parts = raw.split('/').filter(Boolean);
    var view = parts[0];
    if (!VIEWS[view]) { view = 'inicio'; parts = []; }
    var sub = parts.slice(1).join('/');
    if (sub && (VALID[view] || []).indexOf(sub) === -1) sub = '';
    var segs = sub ? sub.split('/') : [];
    return { view: view, sub: sub, top: segs[0] || '', level: segs[1] || '' };
  }

  function dfdLevelLabel(level) {
    if (level === 'nivel-0') return 'DFD Nivel 0';
    var m = /^proceso-(\d)$/.exec(level || '');
    return m ? 'Proceso ' + m[1] + ': ' + PROCESOS[m[1]] : '';
  }

  function buildCrumbs(r) {
    var base = '#analisis-estructurado';
    var list = [{ label: VIEWS[r.view].label, href: '#' + r.view }];
    if (!r.sub) { list[0].last = true; return list; }
    if (r.view === 'analisis-estructurado') {
      if (r.top === 'simulador') list.push({ label: SUB_LABEL[r.view].simulador });
      else if (r.top === 'dfd') {
        list.push({ label: 'Modelo de comportamiento', href: base });
        if (!r.level) list.push({ label: 'Diagramas de flujo de datos' });
        else if (r.level === 'nivel-0') list.push({ label: 'DFD Nivel 0' });
        else { list.push({ label: 'DFD Nivel 0', href: base + '/dfd/nivel-0' }); list.push({ label: dfdLevelLabel(r.level) }); }
      } else {
        list.push({ label: 'Modelo ambiental', href: base });
        list.push({ label: SUB_LABEL[r.view][r.top] });
      }
    } else {
      list.push({ label: SUB_LABEL[r.view][r.top] });
    }
    list[list.length - 1].last = true;
    return list;
  }

  function buildTitle(r) {
    if (r.view === 'inicio') return 'Typica Café · Sistema de comandas';
    var parts = [];
    if (r.sub) {
      if (r.top === 'dfd' && r.level) parts.push(dfdLevelLabel(r.level));
      else parts.push(SUB_LABEL[r.view][r.top]);
    }
    parts.push(VIEWS[r.view].label);
    parts.push('Typica Café');
    return parts.join(' · ');
  }

  /* ---------- Diagramas (datos para visor, leyendas y resúmenes) ---------- */
  var DIR = 'assets/diagramas/';
  var DIAGRAMS = {
    contexto: {
      file: '1_Modelo_ambiental.drawio.html', title: 'Diagrama de contexto', legend: 'dfd',
      blurb: 'Muestra todo el sistema como un solo círculo y quién se comunica con él. No explica cómo funciona por dentro: solo qué datos entran y cuáles salen.',
      listTitle: 'Quién se comunica con el sistema',
      list: [
        { t: 'Mesero', d: 'envía los datos de la comanda y recibe la confirmación y el aviso de pedido listo.' },
        { t: 'Barista', d: 'recibe el ticket de bebidas y informa su estado de preparación.' },
        { t: 'Cocinero', d: 'recibe el ticket de comida e informa su estado de preparación.' },
        { t: 'Encargado de almacén', d: 'registra ingresos, ajustes y mermas; recibe alertas de stock bajo.' },
        { t: 'Proveedor', d: 'entrega una nota de entrega y recibe órdenes de compra.' },
        { t: 'Gerente', d: 'pide reportes y recibe el de consumo e inventario.' }
      ]
    },
    n0: {
      file: '2_DFD_Nivel_0%20%282%29.drawio.html', title: 'DFD Nivel 0', legend: 'dfd',
      blurb: 'Abre el círculo del diagrama de contexto. Muestra los 4 procesos principales, cómo se pasan datos entre sí y qué almacenes usan.',
      listTitle: 'Qué hay en este nivel',
      list: [
        { t: '1. Registrar comanda', d: 'recibe el pedido del mesero.' },
        { t: '2. Derivar a estaciones', d: 'manda cada ítem a la barra o a la cocina.' },
        { t: '3. Preparar y despachar pedidos', d: 'sigue el avance y avisa cuando está listo.' },
        { t: '4. Controlar insumos', d: 'descuenta, repone y reporta el inventario.' },
        { t: 'Almacenes', d: 'D1 Comandas · D2 Productos y recetas · D3 Inventario de insumos.' }
      ]
    },
    p1: {
      file: '3_Nivel1_Registrar_comanda%20.drawio.html', title: 'Proceso 1: Registrar comanda', legend: 'dfd',
      blurb: 'Aquí el mesero entrega la comanda. El sistema la revisa contra la lista de productos, la guarda y le confirma o rechaza el pedido.',
      listTitle: 'Pasos de este proceso',
      list: [
        { t: '1.1 Validar comanda', d: 'revisa los datos contra los productos (D2).' },
        { t: '1.2 Registrar comanda', d: 'guarda la comanda validada en D1.' },
        { t: '1.3 Modificar o cancelar comanda', d: 'cambia o anula una comanda que ya existe.' }
      ]
    },
    p2: {
      file: '4_Nivel1_Derivar_estaciones.drawio.html', title: 'Proceso 2: Derivar a estaciones', legend: 'dfd',
      blurb: 'Toma la comanda registrada, mira a qué estación pertenece cada producto y genera un ticket para la barra y otro para la cocina.',
      listTitle: 'Pasos de este proceso',
      list: [
        { t: '2.1 Clasificar ítems por estación', d: 'consulta en D2 dónde se prepara cada producto.' },
        { t: '2.2 Generar ticket de barra', d: 'arma el ticket de bebidas para el barista.' },
        { t: '2.3 Generar ticket de cocina', d: 'arma el ticket de comida para el cocinero.' }
      ]
    },
    p3: {
      file: '5_Nivel1_Preparar_despachar.drawio.html', title: 'Proceso 3: Preparar y despachar pedidos', legend: 'dfd',
      blurb: 'Barista y cocinero marcan el avance de cada ítem. Cuando todo está listo, el sistema avisa al mesero y pasa la preparación al control de insumos.',
      listTitle: 'Pasos de este proceso',
      list: [
        { t: '3.1 Actualizar estado de preparación', d: 'barista y cocinero marcan cómo va cada ítem.' },
        { t: '3.2 Verificar comanda completa', d: 'comprueba que todos los ítems estén listos.' },
        { t: '3.3 Notificar pedido listo', d: 'avisa al mesero y registra la preparación despachada.' }
      ]
    },
    p4: {
      file: '6_Nivel1_Controlar_insumos.drawio.html', title: 'Proceso 4: Controlar insumos', legend: 'dfd',
      blurb: 'Descuenta los insumos según la receta de cada preparación, registra lo que entrega el proveedor y las mermas, y genera alertas y reportes.',
      listTitle: 'Pasos de este proceso',
      list: [
        { t: '4.1 Descontar insumos por preparación', d: 'resta del inventario lo que indica la receta.' },
        { t: '4.2 Registrar ingreso de insumos', d: 'suma lo que entrega el proveedor.' },
        { t: '4.3 Registrar mermas y ajustes', d: 'anota pérdidas y correcciones de stock.' },
        { t: '4.4 Generar alertas y reportes', d: 'avisa cuando hay poco stock, emite la orden de compra y arma los reportes.' }
      ]
    },
    clases: {
      file: 'diagrama_UML.html', title: 'Diagrama de clases', legend: 'umlc',
      blurb: 'Muestra las piezas del sistema (clases), qué datos guarda cada una y cómo se relacionan entre sí.',
      listTitle: 'Clases del diagrama',
      list: [
        { t: 'Sucursal, Empleado, Mesero', d: 'dónde se trabaja y quién atiende.' },
        { t: 'Mesa, Comanda, DetalleComanda', d: 'el pedido y cada ítem que contiene.' },
        { t: 'EstacionProduccion, Producto', d: 'dónde y qué se prepara.' },
        { t: 'IngredienteReceta, Insumo', d: 'qué insumos necesita cada producto.' },
        { t: 'Inventario, ExistenciaInsumo, MovimientoInsumo', d: 'cuánto hay y cómo cambia.' }
      ],
      listTitle2: 'Relaciones',
      note: 'Las líneas llevan un verbo: agrupa, dispone de, posee, tiene, registra, contiene, corresponde a, prepara, requiere, utiliza, registra stock, afecta.'
    }
  };

  DIAGRAMS.casos = {
    file: '7_UML_Casos_de_uso.drawio.html', title: 'Diagrama de casos de uso', legend: 'umlcu',
    blurb: 'Muestra qué puede hacer cada actor con el sistema. Cada figura humana es una persona u organización y cada óvalo, algo que el sistema le permite hacer.',
    listTitle: 'Actores',
    list: [
      { t: 'Mesero', d: 'registra, modifica o cancela comandas y recibe el aviso de pedido listo.' },
      { t: 'Barista', d: 'recibe el ticket de bebidas y actualiza su estado.' },
      { t: 'Cocinero', d: 'recibe el ticket de comida y actualiza su estado.' },
      { t: 'Encargado de almacén', d: 'registra ingresos, ajustes y mermas y recibe alertas de stock.' },
      { t: 'Gerente', d: 'solicita reportes de consumo e inventario.' },
      { t: 'Proveedor', d: 'entrega insumos y recibe órdenes de compra.' }
    ]
  };
  DIAGRAMS.secuencia = {
    file: '8_UML_Secuencia.drawio.html', title: 'Diagrama de secuencia', legend: 'umlsec',
    blurb: 'Cuenta, de arriba hacia abajo, el recorrido de «Registrar comanda»: desde que el mesero la envía hasta que la barra y la cocina reciben su ticket y se descuentan los insumos.',
    listTitle: 'Cómo leerlo',
    list: [
      { t: 'Arriba', d: 'los participantes, cada uno con su línea de vida.' },
      { t: 'Flechas', d: 'mensajes, en el orden en que ocurren (el tiempo baja).' },
      { t: 'Final', d: 'barra y cocina con su ticket e insumos descontados.' }
    ]
  };
  DIAGRAMS.comunicacion = {
    file: '9_UML_Comunicacion.drawio.html', title: 'Diagrama de comunicación', legend: 'umlcom',
    blurb: 'Muestra los mismos objetos del diagrama de secuencia, pero resalta quién se conecta con quién. Los mensajes llevan un número que indica el orden.',
    listTitle: 'Cómo leerlo',
    list: [
      { t: 'Cajas', d: 'objetos que participan.' },
      { t: 'Líneas', d: 'enlaces: quién puede hablar con quién.' },
      { t: '1, 2, 3…', d: 'orden de los mensajes sobre cada enlace.' }
    ]
  };

  var LEGEND = {
    dfd: [
      { svg: '<rect x="4" y="8" width="40" height="26" rx="2"/>', t: 'Rectángulo', d: 'Entidad externa: una persona u organización que da o recibe información.' },
      { svg: '<circle cx="24" cy="21" r="16"/>', t: 'Círculo', d: 'Proceso: algo que el sistema hace con la información.' },
      { svg: '<path d="M4 10h40M4 32h40M4 10v22"/>', t: 'Líneas paralelas', d: 'Almacén de datos: donde el sistema guarda información (D1, D2, D3).' },
      { svg: '<path d="M4 21h36m-9-8 9 8-9 8"/>', t: 'Flecha', d: 'Flujo de datos: información que viaja. El nombre dice cuál.' }
    ],
    umlc: [
      { svg: '<rect x="6" y="5" width="36" height="32" rx="1"/><path d="M6 15h36M6 26h36"/>', t: 'Clase', d: 'Caja con el nombre arriba y sus datos abajo.' },
      { svg: '<path d="M4 21h40"/><text x="24" y="14" text-anchor="middle" class="lgt">verbo</text>', t: 'Asociación', d: 'Línea con un verbo: dice cómo se relacionan dos clases.' },
      { svg: '<path d="M4 21h40"/><text x="8" y="14" class="lgt">1</text><text x="40" y="14" text-anchor="end" class="lgt">1..*</text>', t: 'Multiplicidad', d: '1 = exactamente uno; 1..* = uno o más; 0..* = cero o más.' },
      { svg: '<path d="M4 21h26M30 21l7-6 7 6-7 6z"/>', t: 'Composición', d: 'Rombo: el todo contiene a sus partes y no existen sin él.' }
    ],
    umlcu: [
      { svg: '<circle cx="24" cy="9" r="5"/><path d="M24 14v13M14 19h20M24 27l-8 11M24 27l8 11"/>', t: 'Actor', d: 'Persona u organización que usa el sistema.' },
      { svg: '<ellipse cx="24" cy="21" rx="20" ry="13"/>', t: 'Caso de uso', d: 'Algo que el sistema permite hacer.' },
      { svg: '<rect x="4" y="4" width="40" height="34" rx="2" stroke-dasharray="4 3"/>', t: 'Límite del sistema', d: 'Recuadro: lo de adentro es el sistema.' },
      { svg: '<path d="M4 21h36m-8-6 8 6-8 6" stroke-dasharray="4 3"/><text x="24" y="14" text-anchor="middle" class="lgt">&lt;&lt;include&gt;&gt;</text>', t: '«include» y «extend»', d: 'include: siempre incluye otro caso. extend: lo agrega solo a veces.' }
    ],
    umlsec: [
      { svg: '<rect x="8" y="3" width="32" height="10" rx="1"/><path d="M24 13v26" stroke-dasharray="4 3"/>', t: 'Línea de vida', d: 'Participante; el tiempo baja por la línea.' },
      { svg: '<path d="M4 21h36m-8-6 8 6-8 6"/>', t: 'Mensaje', d: 'Flecha continua: un participante le pide algo a otro.' },
      { svg: '<path d="M44 21H8m8-6-8 6 8 6" stroke-dasharray="4 3"/>', t: 'Retorno', d: 'Flecha punteada: la respuesta.' },
      { svg: '<rect x="18" y="4" width="12" height="34"/>', t: 'Activación', d: 'Barra: el participante está trabajando.' }
    ],
    umlcom: [
      { svg: '<rect x="6" y="9" width="36" height="24" rx="2"/>', t: 'Objeto', d: 'Participante del proceso.' },
      { svg: '<path d="M4 21h40"/>', t: 'Enlace', d: 'Línea: dos objetos se comunican.' },
      { svg: '<path d="M4 25h34m-8-6 8 6-8 6"/><text x="12" y="16" class="lgt">1:</text>', t: 'Mensaje numerado', d: 'El número indica el orden.' }
    ]
  };

  /* ---------- Store de Alpine: router ---------- */
  var store = function () { return window.Alpine && Alpine.store('nav'); };
  var booted = false;
  var heroPlayed = false;
  var videoChecked = false;

  document.addEventListener('alpine:init', function () {
    Alpine.store('nav', {
      view: 'inicio', sub: '', top: '', level: '', overview: true, spy: 'introduccion', crumbs: [],
      init: function () {
        this.apply(parse(), false);
        var self = this;
        window.addEventListener('hashchange', function () { self.apply(parse(), true); });
      },
      apply: function (r, user) {
        var prev = { view: this.view, sub: this.sub, top: this.top, level: this.level };
        this.view = r.view; this.sub = r.sub; this.top = r.top; this.level = r.level;
        this.overview = r.top === '' || r.top === 'simulador';
        if (r.view === 'marco-teorico' && r.top) this.spy = r.top;
        else if (r.view === 'marco-teorico') this.spy = 'introduccion';
        this.crumbs = buildCrumbs(r);
        document.title = buildTitle(r);
        requestAnimationFrame(function () { afterRoute(r, prev, user); });
      }
    });
  });

  function afterRoute(r, prev) {
    var first = !booted;
    booted = true;
    var viewChanged = r.view !== prev.view;

    // Cierra paneles del menú: el foco sale del menú
    var ae = document.activeElement;
    if (ae && ae.closest && ae.closest('.mainnav')) ae.blur();

    var innerDfd = r.view === 'analisis-estructurado' && prev.view === r.view && r.top === 'dfd' && prev.top === 'dfd';

    var target = null;
    if (r.view === 'marco-teorico' && r.top) target = $('#mt-' + r.top);
    else if (r.view === 'analisis-estructurado' && r.top === 'simulador') target = $('#simulador');

    if (!innerDfd) {
      if (target) {
        target.scrollIntoView({ behavior: (first || viewChanged || !motionOK) ? 'auto' : 'smooth', block: 'start' });
        if (first) window.addEventListener('load', function () { target.scrollIntoView({ block: 'start' }); }, { once: true });
      } else if (!first && !viewChanged) {
        // Cambio de subpestaña en la misma vista: no volver arriba, dejar las pestañas a la vista
        var tabs = $('#view-' + r.view + ' .subtabs');
        var bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) || 64;
        if (tabs) {
          var y = tabs.getBoundingClientRect().top + window.scrollY - bar - 8;
          if (window.scrollY > y) window.scrollTo({ top: y, left: 0, behavior: 'instant' });
        }
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    }

    // Foco al encabezado (no al cargar la página por primera vez)
    if (!first) {
      var f = (r.top && $('#view-' + r.view + ' [data-focus-sub="' + r.top + '"]')) || $('#view-' + r.view + ' [data-focus]');
      if (f) f.focus({ preventScroll: true });
    }

    // Hero
    if (r.view === 'inicio' && !heroPlayed) { heroPlayed = true; heroIn(); }
    else if (!heroPlayed) document.documentElement.classList.add('hero-ready');

    // El visor del explorador DFD cambia de diagrama según el nivel de la ruta
    if (r.view === 'analisis-estructurado' && r.top === 'dfd') {
      var vv = Typica.viewerById['viewer-dfd'];
      var lv = /^proceso-(\d)$/.exec(r.level || '');
      if (vv) vv.set(lv ? 'p' + lv[1] : (r.level === 'nivel-0' ? 'n0' : 'contexto'));
    }

    // Visores: cargar iframe solo si su vista está activa
    // (diferido: Alpine muestra la vista en el siguiente tick, antes sigue oculta)
    var refreshViewers = function () { Typica.viewers.forEach(function (v) { v.refresh(); }); };
    refreshViewers();
    requestAnimationFrame(function () { setTimeout(refreshViewers, 0); });
    setTimeout(refreshViewers, 300);

    if (r.view === 'video' && !videoChecked) { videoChecked = true; checkVideo(); }

    setupReveals();
    if (scrollTriggerOK()) setTimeout(function () {
      ScrollTrigger.refresh();
      // refresh() puede devolver la posición anterior (p. ej. al venir del Inicio con secciones fijadas)
      if (viewChanged && !innerDfd) { if (target) target.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0); }
    }, 250);

    document.dispatchEvent(new CustomEvent('typica:route', { detail: r }));
  }

  /* Un clic en el enlace de la ruta actual debe volver a ejecutar la ruta (scroll, foco) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (!h || h.length < 2) return;
    var panelLi = a.closest('.menu-panel') && a.closest('.has-menu');
    if (panelLi) panelLi.classList.add('suppressed');
    if (h === location.hash && store()) { e.preventDefault(); store().apply(parse(), true); }
  });

  /* El panel vuelve a abrirse solo cuando el mouse sale y entra de nuevo */
  $$('.has-menu').forEach(function (li) {
    li.addEventListener('mouseleave', function () { li.classList.remove('suppressed'); });
    li.addEventListener('focusin', function () { li.classList.remove('suppressed'); });
  });

  /* ---------- Hero ---------- */
  function heroIn() {
    var els = $$('#view-inicio [data-hero]');
    var root = document.documentElement;
    if (window.TypicaFX) { root.classList.add('hero-ready'); window.TypicaFX.ready.then(window.TypicaFX.heroIn); return; }
    if (!els.length || !gsapOK || !motionOK) { root.classList.add('hero-ready'); return; }
    gsap.fromTo(els, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' });
    root.classList.add('hero-ready');
  }
  setTimeout(function () { document.documentElement.classList.add('hero-ready'); }, 3500);

  /* ---------- Revelados de sección (GSAP + ScrollTrigger) ---------- */
  function setupReveals() {
    if (!scrollTriggerOK() || !motionOK) return;
    var view = $$('.view').filter(function (v) { return v.offsetParent !== null; })[0];
    if (!view) return;
    var pending = $$('[data-reveal]', view).filter(function (el) {
      if (el.dataset.revealed || el.offsetParent === null) return false;
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9) { el.dataset.revealed = '1'; return false; }
      return true;
    });
    if (!pending.length) return;
    gsap.set(pending, { opacity: 0, y: 28, transition: 'none' });   // la transición CSS no compite con GSAP
    ScrollTrigger.batch(pending, {
      start: 'top 90%',
      once: true,
      onEnter: function (batch) {
        batch.forEach(function (el) { el.dataset.revealed = '1'; });
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.09, overwrite: true, clearProps: 'transform,transition' });
      }
    });
  }

  /* ---------- Barras del cronograma (se animan al entrar a pantalla) ---------- */
  (function () {
    var g = $('[data-gantt]');
    if (!g) return;
    if (!('IntersectionObserver' in window)) { g.classList.add('is-in'); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { g.classList.add('is-in'); io.disconnect(); } });
    }, { threshold: 0.25 });
    io.observe(g);
  })();

  /* ---------- Scroll-spy del marco teórico ---------- */
  function centerChip(id) {
    var a = $('#mt-nav a[data-spy="' + id + '"]');
    if (!a) return;
    var ol = a.closest('ol');
    if (!ol || ol.scrollWidth <= ol.clientWidth + 2) return;
    ol.scrollTo({ left: a.offsetLeft - ol.clientWidth / 2 + a.offsetWidth / 2, behavior: motionOK ? 'smooth' : 'auto' });
  }
  document.addEventListener('alpine:initialized', function () {
    var secs = $$('[data-mt]');
    if (!('IntersectionObserver' in window) || !secs.length) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && store()) { store().spy = e.target.dataset.mt; centerChip(e.target.dataset.mt); }
      });
    }, { rootMargin: '-18% 0px -70% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  });

  /* ---------- Términos con definición: Enter/Espacio no hace nada, el foco basta ---------- */

  /* ---------- Video: estado "en preparación" ---------- */
  function checkVideo() {
    var v = $('#tutorial'), box = $('#player'), empty = $('#player-empty');
    if (!v || !box || !empty) return;
    var fail = function () { box.classList.add('is-empty'); empty.hidden = false; v.removeAttribute('controls'); };
    v.addEventListener('error', fail);
    if (/^https?:$/.test(location.protocol)) {
      fetch(v.getAttribute('src'), { method: 'HEAD', cache: 'no-store' })
        .then(function (res) { if (!res.ok) fail(); })
        .catch(function () { /* sin red: dejamos el reproductor */ });
    }
  }

  /* ---------- Visor mejorado de diagramas ---------- */
  var svgIco = function (id) { return '<svg class="ico" aria-hidden="true"><use href="#' + id + '"/></svg>'; };

  function Viewer(host) {
    this.host = host;
    this.key = host.dataset.diagram;
    this.loaded = null;
    this.pseudo = false;
    this.build();
  }

  Viewer.prototype.build = function () {
    var self = this;
    this.host.innerHTML =
      '<figure class="viewer">' +
        '<div class="viewer__bar">' +
          '<h3 class="viewer__title"></h3>' +
          '<div class="viewer__actions">' +
            '<button type="button" class="btn btn--line btn--sm" data-act="fs">' + svgIco('i-expand') + '<span>Pantalla completa</span></button>' +
            '<a class="btn btn--line btn--sm" data-act="open" target="_blank" rel="noopener">' + svgIco('i-external') + '<span>Abrir en pestaña nueva</span></a>' +
          '</div>' +
        '</div>' +
        '<div class="viewer__body">' +
          '<div class="viewer__stage">' +
            '<div class="viewer__skel" aria-hidden="true"><span></span>Cargando diagrama…</div>' +
            '<div class="dc" tabindex="0" role="application" aria-roledescription="lienzo con zoom" aria-label="Diagrama interactivo. Arrastra para moverte; usa más y menos para acercar."></div>' +
            '<iframe class="viewer__frame" loading="lazy" title="" hidden></iframe>' +
            '<div class="dc__tools" role="toolbar" aria-label="Zoom del diagrama">' +
              '<button type="button" data-z="in" aria-label="Acercar">+</button>' +
              '<span class="dc__pct" aria-live="polite">100%</span>' +
              '<button type="button" data-z="out" aria-label="Alejar">−</button>' +
              '<button type="button" data-z="fit" class="dc__fit">Ajustar</button>' +
            '</div>' +
            '<p class="dc__hint" aria-hidden="true">Arrastra para moverte · <kbd>Ctrl</kbd> + rueda o pellizca para acercar · doble clic para zoom</p>' +
          '</div>' +
          '<aside class="viewer__side" aria-live="polite"></aside>' +
        '</div>' +
        '<div class="viewer__legend"></div>' +
      '</figure>';
    var q = function (s) { return $(s, self.host); };
    this.root = q('.viewer');
    this.titleEl = q('.viewer__title');
    this.frame = q('.viewer__frame');
    this.dc = q('.dc');
    this.pct = q('.dc__pct');
    q('.dc__tools').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !self.canvas) return;
      var z = b.dataset.z;
      if (z === 'in') self.canvas.zoomAt(1.3, null, null, true);
      else if (z === 'out') self.canvas.zoomAt(1 / 1.3, null, null, true);
      else self.canvas.fit(true);
    });
    this.skel = q('.viewer__skel');
    this.side = q('.viewer__side');
    this.legend = q('.viewer__legend');
    this.fsBtn = q('[data-act="fs"]');
    this.openLink = q('[data-act="open"]');

    this.frame.addEventListener('load', function () { if (self.frame.getAttribute('src')) self.root.classList.add('is-loaded'); });
    this.fsBtn.addEventListener('click', function () { self.toggleFs(); });
    document.addEventListener('fullscreenchange', function () { self.syncFs(); });
    document.addEventListener('webkitfullscreenchange', function () { self.syncFs(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && self.pseudo) self.toggleFs(); });
    this.renderMeta();
  };

  Viewer.prototype.renderMeta = function () {
    var d = DIAGRAMS[this.key];
    if (!d) return;
    this.titleEl.textContent = d.title;
    this.frame.title = d.title + ' (diagrama de draw.io)';
    this.openLink.href = DIR + d.file;
    var html = '<h4>Qué estás viendo</h4><p>' + d.blurb + '</p><p class="viewer__listtitle">' + d.listTitle + '</p><ul>';
    d.list.forEach(function (it) { html += '<li><strong>' + it.t + '</strong> ' + it.d + '</li>'; });
    html += '</ul>';
    if (d.note) html += '<p class="viewer__note">' + d.note + '</p>';
    this.side.innerHTML = html;

    var items = LEGEND[d.legend] || [];
    var lg = '<p class="viewer__legtitle">Cómo leer este diagrama</p><ul>';
    items.forEach(function (it) {
      lg += '<li><svg viewBox="0 0 48 42" aria-hidden="true" class="lgsvg">' + it.svg + '</svg><span><strong>' + it.t + '</strong>' + it.d + '</span></li>';
    });
    lg += '</ul>';
    this.legend.innerHTML = lg;
  };

  Viewer.prototype.visible = function () {
    return this.host.offsetParent !== null || this.root.classList.contains('is-pseudo-fs');
  };

  Viewer.prototype.refresh = function () {
    if (this.visible() && this.loaded !== this.key) this.load();
  };

  Viewer.prototype.load = function () {
    var d = DIAGRAMS[this.key];
    if (!d) return;
    var self = this;
    this.root.classList.remove('is-loaded');
    this.loaded = this.key;
    var key = this.key;
    if (!window.DiagramCanvas || !window.fetch) { this.frame.hidden = false; this.frame.src = DIR + d.file; return; }
    window.DiagramCanvas.mount(this.dc, DIR + d.file, {
      isFree: function () { return self.isFs(); },
      onZoom: function (k) { self.pct.textContent = Math.round(k * 100) + '%'; },
      onHint: function () {
        self.root.classList.add('show-hint');
        clearTimeout(self._ht); self._ht = setTimeout(function () { self.root.classList.remove('show-hint'); }, 1600);
      }
    }).then(function (c) {
      if (self.key !== key) return;
      self.canvas = c;
      self.root.classList.add('is-loaded', 'is-canvas');
      clearTimeout(self._hg); self.root.classList.remove('hint-gone');
      self._hg = setTimeout(function () { self.root.classList.add('hint-gone'); }, 4500);
    }).catch(function () {
      if (self.key !== key) return;
      self.frame.hidden = false; self.dc.hidden = true;
      self.frame.src = DIR + d.file;
    });
  };

  Viewer.prototype.set = function (key) {
    if (!DIAGRAMS[key] || key === this.key) return;
    this.key = key;
    this.renderMeta();
    this.refresh();
  };

  Viewer.prototype.isFs = function () {
    return document.fullscreenElement === this.root || document.webkitFullscreenElement === this.root || this.pseudo;
  };

  Viewer.prototype.toggleFs = function () {
    var el = this.root, self = this;
    if (this.isFs()) {
      if (this.pseudo) { this.setPseudo(false); return; }
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return;
    }
    var req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) {
      var p = req.call(el);
      if (p && p.catch) p.catch(function () { self.setPseudo(true); });
    } else {
      this.setPseudo(true);
    }
  };

  Viewer.prototype.setPseudo = function (on) {
    this.pseudo = on;
    this.root.classList.toggle('is-pseudo-fs', on);
    document.documentElement.classList.toggle('has-pseudo-fs', on);
    this.syncFs();
  };

  Viewer.prototype.syncFs = function () {
    var on = this.isFs();
    this.root.classList.toggle('is-fs', on);
    var c = this.canvas; if (c) setTimeout(function () { c.fit(true); }, 120);
    this.fsBtn.innerHTML = svgIco(on ? 'i-shrink' : 'i-expand') + '<span>' + (on ? 'Salir de pantalla completa' : 'Pantalla completa') + '</span>';
  };

  /* Si Alpine no cargó (CDN caído), mostramos todo el contenido */
  window.addEventListener('load', function () {
    setTimeout(function () { if (!window.Alpine) document.documentElement.classList.add('no-alpine'); }, 1500);
  });

  /* ---------- API compartida con flow.js ---------- */
  var Typica = window.Typica = {
    DIAGRAMS: DIAGRAMS,
    viewers: [],
    viewerById: {},
    motion: function () { return motionOK; },
    gsapOK: function () { return gsapOK; },
    go: function (hash) { location.hash = hash; },
    PROCESOS: PROCESOS
  };

  $$('[data-viewer]').forEach(function (host) {
    var v = new Viewer(host);
    Typica.viewers.push(v);
    if (host.id) Typica.viewerById[host.id] = v;
  });
})();
