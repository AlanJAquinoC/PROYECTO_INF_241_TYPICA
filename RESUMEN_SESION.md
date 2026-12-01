# Resumen de sesión · Sitio Typica Café (ADOO 2026)

> Documento para continuar el trabajo en otra sesión. Ruta de trabajo: `PAGINA_WEB/` (carpeta del proyecto, repo `AlanJAquinoC/PROYECTO_INF_241_TYPICA`, publicado en GitHub Pages).
> **No tocar** `PAGINA_WEB_v1/` (respaldo del usuario).

---

## 00. Ronda 2 del rediseño (1 dic 2026, noche)

- CSS unido y podado en `assets/css/site.css` (se eliminaron 229 selectores muertos). Las hojas viejas y las imágenes sin uso se movieron fuera del sitio (copias originales en `DOCUMENTACION/IMAGENES_WEB`).
- Imágenes del sitio: ~2,9 MB → 204 KB (logo UMSA 707 KB → 13 KB WebP; logo Typica 3 KB).
- Inicio: quitados la pizarra (repetía el menú) y el cierre «El informe completo». Nuevo «El recorrido por la casa» (filas con foto que sigue al cursor). Hilo verde: rama que se dibuja al bajar; granos flotantes; fondos papel → espresso → papel → noche.
- Footer nuevo: noche sobre las mismas montañas, descarga, columnas numeradas, reloj de La Paz, coordenadas, volver arriba, palabra TYPICA gigante.
- Descarga del informe solo en el hero (botón sutil) y el footer.
- Subpestañas (Orientado a objetos, Análisis estructurado) ya no vuelven arriba.
- Animaciones en todas las vistas: rama en cada cabecera, títulos con máscara, línea punteada que se dibuja.
- Conflictos GSAP/CSS corregidos (tickets, filas, reveals, botones).
- Assets versionados `?v=8`. Skill renombrada: `agents_general/.claude/skills/diseno-web-integral/`.

## 0. Rediseño v3 «De la altura a la taza» (1 dic 2026, tarde)

- Capa vigente: `assets/css/v3.css` (encima de style.css y v2.css). Fuentes: Instrument Serif, Big Shoulders Display, Instrument Sans, Courier Prime.
- `assets/js/fx.js` reescrito: cursor-grano de café, luz cálida, barra transparente sobre el hero, paisaje en capas (parallax), planta-taza que sigue al cursor, comandas en riel, cifras, fotos, pizarra de menú con vista previa.
- Inicio nuevo en `index.html`: hero (amanecer en los Yungas), 01 El problema (comandas), 02 La propuesta (pin horizontal), 03 Typica (cifras + fotos), 04 Pizarra del proyecto, cierre con descarga.
- Vistas internas: misma piel; árbol de problemas interactivo (causa ↔ efecto con `:has()`); fallas como comandas; lectura por renglones con CSS scroll-driven.
- `main.js`: tras `ScrollTrigger.refresh()` se vuelve a llevar al apartado de destino.
- CSS/JS versionados con `?v=4`: subir el número en cada cambio.
- Imágenes WebP nuevas en `assets/images/*.webp`.
- Skill creada: `agents_general/.claude/skills/web-experiencia/SKILL.md`.
- Sin commit todavía.

## 1. Contexto del proyecto

- Proyecto: *Análisis y diseño de un sistema de gestión de comandas, estaciones de producción y control de insumos para Typica Café (La Paz)*. Materia Análisis y Diseño de Sistemas (ADOO), UMSA, Informática, gestión 2026.
- Entregas: blog/sitio web (27–29 oct borrador; 1–7 dic final), informe impreso y defensa (08–12 dic 2026).
- Informe oficial en `PAGINA_WEB/assets/Proyecto_ADOO_Typica_Cafe_Parte_1_v2.pdf` (el .docx se quitó de la web).
- Documento de requisitos del docente: sección **I. Generalidades y marco teórico** (portada, tabla de contenido, introducción, antecedentes, planteamiento, árbol de problemas, formulación, propósito/objetivos, método/medios/instrumentos, planificación/Gantt); **II. Análisis y diseño estructurado**; **III. Análisis y diseño orientado a objetos**.
- Transcripción de la observación del docente: `DOCUMENTACION/audio correcciones licen transcipcion.txt`. Puntos clave: poner el zapato del usuario común; nombres claros (Inicio, Marco teórico, Análisis estructurado, Orientado a objetos, Cronograma, Video, Contactos); hover que explique sin hacer clic; diagramas que se vean interactivos; video tutorial de cómo se dibuja un diagrama; descarga del informe visible.
- Referencia de ejemplo del docente: `DOCUMENTACION` / imágenes del examen (sistema de presupuesto, sistema de recuperación de vehículos robados, empresa AMIGOS) para los diagramas.

## 2. Preferencias del usuario (importante)

- Trabajar **solo** en `PAGINA_WEB`, no tocar v1.
- Usar agentes: un agente que escriba código. **Sonnet solo si es necesario**; el usuario pidió después no usarlo salvo necesidad.
- Animaciones: CSS puro para hover y microinteracciones; GSAP para Hero, flujos SVG y revelados de sección. El usuario mencionó anime.js, pero **no se usa**; se usa GSAP (ya cargado).
- Librerías que dejó: Alpine.js, Floating UI (`@floating-ui/dom@1.8.0`), GSAP.
- Skills que dejó (en `agents_general/.claude/skills/`): emil-design-eng, impeccable, design-taste-frontend, modern-web-guidance, humanizer, grill-me/grilling, gsap-*.
- Diseño: identidad Typica Café; regla 60-30-10; menos cajas, más minimalista, "que impacte", profesional. Quitar "Proyecto UMSA" de la marca y del título visible (es para el público). Sin texto de descarga repetido: el botón de descarga ya está arriba.
- Optimizar trabajo: no sacar capturas ni abrir emuladores en cada paso; revisar al final.
- Puede usar un modelo más barato para tareas simples (el usuario cambió a Haiku en esta sesión).

## 3. Estado actual de la web (`PAGINA_WEB/`)

### Archivos principales
- `index.html`: estructura de todas las vistas (SPA por hash).
- `assets/css/style.css`: base anterior (tokens, topbar, menús, marco teórico, análisis, cronograma, etc.).
- `assets/css/v2.css`: **capa de diseño vigente** (paleta única papel/tinta/cereza/verde; tipografía Fraunces + Instrument Sans; intro; casona SVG; cursor; diagramas; narrativa de inicio). Se carga después de style.css.
- `assets/js/main.js`: router por hash con Alpine store, menú, visor de diagramas, reveals, cronograma, video.
- `assets/js/fx.js`: intro animada, hero (casona), cursor, parallax, transiciones de vista, **narrativa de inicio con ScrollTrigger** (`homeScroll`).
- `assets/js/diagram-canvas.js`: convierte los `.drawio.html` en lienzo interactivo (arrastrar, zoom con Ctrl+rueda/pellizco, doble clic, botones +/−/Ajustar). Carga `viewer-static.min.js` de diagrams.net y usa `getBBox` para encuadrar. Si falla, cae al iframe.
- `assets/js/flow.js`: simulador de pedido (SVG + GSAP MotionPath) y explorador DFD por niveles (contexto → nivel 0 → procesos 1–4).
- `assets/js/tooltips.js`: tooltips con Floating UI (módulo).
- `assets/diagramas/`: 1–6 DFD y `diagrama_UML.html` (clases) originales; **7 casos de uso, 8 secuencia, 9 comunicación** creados (en `.drawio` y `.drawio.html`).
- `assets/video/README.txt`: falta `tutorial.mp4` (la página muestra "Video en preparación").
- `README.md`: descripción de estructura (actualizado).
- `.gitignore` nuevo (creado en la sesión; revisar antes de commit).

### Vistas (rutas hash)
- `#inicio` — portada: hero con casona SVG (Illimani, letrero TYPICA, plantas de café, taza con vapor); enunciado "El problema" (palabras que se pintan con scroll); "La propuesta" (recorrido de 4 paradas fijado en horizontal en desktop, vertical en móvil); galería de fotos con revelado; cinta de palabras que acelera con el scroll; pie con descarga PDF.
- `#marco-teorico/` — sub-rutas: introduccion, antecedentes, problema, arbol, formulacion, objetivos, alcance, metodologia, planificacion. Tabla de contenido lateral.
- `#analisis-estructurado/` — simulador (`/simulador`), `/proposito`, `/contexto`, `/acontecimientos`, `/dfd`, `/dfd/nivel-0`, `/dfd/proceso-1..4`.
- `#orientado-objetos/` — `casos-de-uso`, `clases`, `secuencia`, `comunicacion`.
- `#cronograma` — Gantt alineado al informe oficial (Fase 1 oct; Fase 2 nov S1–2; Fase 3 nov S3–4 + dic S1; Fase 4 dic 1–7; Fase 5 dic 8–12).
- `#video` — reproductor + pasos escritos (draw.io).
- `#contactos` — 5 integrantes (correos **vacíos**, marcados `COMPLETAR`), institución, enlace al repo.

### Menú
- Escritorio: paneles desplegables solo CSS (`:hover`/`:focus-within`), un panel a la vez (se corrigió).
- Móvil (<900px): hamburguesa + acordeón (Alpine).

### Diagramas
- Visor con lienzo interactivo (ver diagram-canvas.js). Resaltado: solo la figura bajo el cursor (hoja `[data-cell-id]:not(:has([data-cell-id]))`), sin brillo rojo en todo. Cursor nativo de mano sobre diagramas (el personalizado se oculta con `.is-off`). Ayuda inferior se oculta a los 4,5 s.
- Modo claro forzado en todos los exportes draw.io (`"dark-mode":false`).

### Cronograma y contenidos
- Declaración de propósitos y lista de acontecimientos: redactadas a partir de diagramas (quitados los REVISAR; aprobadas por el usuario).

## 4. Último cambio hecho (sesión)

- Bug: tras la intro el sitio no permitía scroll. Causa: la clase `show-intro` en `<html>` bloqueaba `overflow`. Corrección en `fx.js`: se quita `show-intro` al terminar, al saltar y cuando no hay intro. **Pendiente: verificar en navegador real** (no se probó visualmente tras el fix; solo `node --check`).
- Bug del resaltado de diagramas y cursor: corregido en código, **pendiente de verificación con mouse real**.
- Narrativa de inicio: implementada y verificada visualmente con el panel adelantado a mano (no a velocidad real).

## 5. Pendientes y decisiones abiertas

1. **Verificar en navegador real**: scroll tras la intro; resaltado de figura en diagramas; cursor (rapidez y tamaño); narrativa de inicio (pin horizontal, fotos, cinta).
2. **Video**: falta grabar `assets/video/tutorial.mp4` (lo grabará el equipo).
3. **Correos de Contactos**: pendientes; el equipo debe confirmarlos (no inventar).
4. **Métodos de clases**: el diagrama de clases solo tiene atributos; los métodos usados en secuencia y comunicación (`registrarComanda()`, `obtenerEstacion()`, `descontarInsumos()`, etc.) deben agregarse al diagrama de clases para coherencia.
5. **Diagramas 7, 8, 9** (casos de uso, secuencia, comunicación): revisar en diagrams.net; el de casos de uso tiene un cruce de líneas; el Gerente no está unido a "Emitir orden de compra" (se quitó para evitar cruces).
6. **Descarga**: solo PDF (usuario lo pidió). Word eliminado de la web.
7. **Commit y push**: **no se ha hecho commit**. Preguntar al usuario antes de subir a GitHub Pages. Pendiente decidir si incluir `.gitignore` y `RESUMEN_SESION.md`.
8. **Acentos/encabezado**: "Proyecto UMSA" fue quitado de la marca y del título; la UMSA sigue en Contactos y en el pie.
9. **anime.js**: el usuario lo mencionó; no está en el código. Decisión tomada: usar GSAP.
10. Confirmar si el usuario quiere más cambios de estilo tras la última revisión (ya se hizo un rediseño minimalista).

## 6. Cómo ejecutar localmente

```bash
cd "PAGINA_WEB"
python3 -m http.server 8080
```
Abrir `http://localhost:8080`. Para ver la intro otra vez, abrir pestaña nueva (usa `sessionStorage`).

## 7. Notas técnicas útiles

- GSAP 3.13.0 desde jsDelivr: `gsap.min.js`, `ScrollTrigger.min.js`, `MotionPathPlugin.min.js`, `DrawSVGPlugin.min.js`, `SplitText.min.js`. Los tres últimos se usan en fx.js/flow.js; DrawSVG y SplitText fueron verificados (HTTP 200).
- Alpine 3.14.9 (jsDelivr). Floating UI 1.8.0 (jsDelivr /+esm).
- Fuentes: Google Fonts (Fraunces, Instrument Sans) y Playfair (style.css).
- Animaciones con `prefers-reduced-motion` respetadas.
- Para probar en navegador: la intro corre una vez por sesión; los `ScrollTrigger` requieren refresh tras cambios de layout.
- Los archivos `.drawio.html` deben conservar `"dark-mode":false` (fijado).
- Los lienzos de diagramas usan `viewer.diagrams.net`; si no carga, el visor usa el iframe clásico.

## 8. Archivos fuera de PAGINA_WEB (contexto)

- `DOCUMENTACION/`: diagramas originales (DIAGRAMAS, IMAGENES_WEB) y la transcripción del audio.
- `agents_general/`: skills y `GEMINI.md`.
- `PAGINA_WEB_v1/`: respaldo intacto. **No editar.**
- Memoria del proyecto: `~/.claude/projects/.../memory/` (`web-v1-backup.md`).
