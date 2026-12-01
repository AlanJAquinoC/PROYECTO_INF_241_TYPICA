# Typica Café · Sitio del proyecto (UMSA, Análisis y Diseño de Sistemas, 2026)

Sitio estático (GitHub Pages, sin build). Una sola página con vistas por hash.

## Vistas y rutas
`#inicio` · `#marco-teorico[/introduccion|antecedentes|problema|arbol|formulacion|objetivos|alcance|metodologia|planificacion]` ·
`#analisis-estructurado[/simulador|proposito|contexto|acontecimientos|dfd[/nivel-0|proceso-1..4]]` ·
`#orientado-objetos[/casos-de-uso|clases|secuencia|comunicacion]` · `#cronograma` · `#video` · `#contactos`

## Estructura
- `index.html`: contenido y marcado de todas las vistas.
- `assets/css/site.css`: hoja única (base + diseño «De la altura a la taza»); versionar con `?v=N` en `index.html`.
- `assets/js/main.js`: router (store de Alpine), visor de diagramas, revelados GSAP, video.
- `assets/js/flow.js`: simulador de comanda y explorador DFD (SVG + GSAP).
- `assets/js/tooltips.js`: tooltips con Floating UI (módulo).
- `assets/diagramas/`: exportes de draw.io (solo se embeben). Los diagramas 7, 8 y 9 (casos de uso, secuencia, comunicación) los aporta otro archivo del equipo.
- `assets/video/`: poner `tutorial.mp4` (ver README.txt ahí).
- `assets/Proyecto_ADOO_Typica_Cafe_Parte_1_v2.pdf` / `.docx`: informe.

## Local
```bash
python3 -m http.server 8080
```
Abrir `http://localhost:8080`.
