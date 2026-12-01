/* ==========================================================================
   Typica Café · tooltips.js (módulo ES)
   Tooltips posicionados con Floating UI para cualquier elemento con [data-tip]:
   nodos de los SVG (simulador y explorador), términos del glosario y tarjetas.
   Solo se muestran con mouse o con el foco del teclado. En pantallas táctiles
   el texto explicativo ya aparece en línea (.tip-inline).
   ========================================================================== */
import { computePosition, offset, flip, shift } from 'https://cdn.jsdelivr.net/npm/@floating-ui/dom@1.8.0/+esm';

const tip = document.createElement('div');
tip.className = 'tip';
tip.id = 'tip';
tip.setAttribute('role', 'tooltip');
document.body.appendChild(tip);

let current = null;
let token = 0;

function show(el) {
  if (!el || !el.dataset.tip) return;
  current = el;
  const my = ++token;
  tip.textContent = el.dataset.tip;
  tip.style.left = '0px';
  tip.style.top = '0px';
  el.setAttribute('aria-describedby', 'tip');
  computePosition(el, tip, {
    placement: el.dataset.tipPlacement || 'top',
    strategy: 'fixed',
    middleware: [offset(10), flip({ padding: 8 }), shift({ padding: 8 })]
  }).then(({ x, y, placement }) => {
    if (my !== token) return;
    tip.style.left = Math.round(x) + 'px';
    tip.style.top = Math.round(y) + 'px';
    tip.dataset.placement = placement.split('-')[0];
    tip.dataset.show = '1';
  });
}

function hide() {
  token++;
  if (current) current.removeAttribute('aria-describedby');
  current = null;
  delete tip.dataset.show;
}

const closest = (t) => (t && t.closest ? t.closest('[data-tip]') : null);

document.addEventListener('pointerover', (e) => {
  if (e.pointerType && e.pointerType !== 'mouse') return;
  const el = closest(e.target);
  if (el && el !== current) show(el);
});
document.addEventListener('pointerout', (e) => {
  if (e.pointerType && e.pointerType !== 'mouse') return;
  const el = closest(e.target);
  if (el && el === current && !el.contains(e.relatedTarget)) hide();
});
document.addEventListener('focusin', (e) => {
  const el = closest(e.target);
  if (el && el.matches(':focus-visible')) show(el);
});
document.addEventListener('focusout', (e) => { if (closest(e.target) === current) hide(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
window.addEventListener('scroll', hide, { passive: true });
window.addEventListener('hashchange', hide);
