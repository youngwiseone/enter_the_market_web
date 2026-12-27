// Drag and keyboard/tap use the same operations. A cancelled pointer never spends.
export function bindGardenDrag(root, { start, drop, hint, cancel }) {
  let drag, blockClick = false;
  const target = event => document.elementFromPoint(event.clientX, event.clientY)
    ?.closest('[data-plot],#garden-order,#garden-sell');
  const clear = () => {
    drag?.ghost?.remove();
    drag = null;
    root.classList.remove('g-dragging');
    root.querySelectorAll('.g-over,.g-match').forEach(el => el.classList.remove('g-over','g-match'));
  };
  root.addEventListener('pointerdown', e => {
    blockClick = false;
    if (!e.isPrimary || e.button !== 0 || drag || e.target.closest('.g-bird')) return;
    const from = e.target.closest('[data-plot],[data-seed],#garden-water');
    if (!from || from.disabled) return;
    const action = start(from);
    if (!action) return;
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY, from, action, beds:new Set() };
  });
  root.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x,e.clientY - drag.y) < 6) return;
      root.setPointerCapture(e.pointerId);
      root.classList.add('g-dragging');
      const img = drag.from.querySelector('canvas.g-plant') || drag.from.querySelector('img');
      drag.ghost = img.cloneNode();
      if (img.tagName==='CANVAS') drag.ghost.getContext('2d').drawImage(img,0,0);
      drag.ghost.style.visibility='visible';
      drag.ghost.className = 'g-ghost';
      drag.ghost.setAttribute('aria-hidden','true');
      document.body.append(drag.ghost);
      hint(drag.action);
    }
    const lift=drag.action.type==='crop' ? 26 : 50;
    drag.ghost.style.transform = 'translate(' + (e.clientX - 26) + 'px,' + (e.clientY - lift) + 'px)';
    const dest = target(e);
    if (drag.action.type === 'water' && dest?.dataset.plot) drag.beds.add(+dest.dataset.plot);
    if (drag.action.type !== 'water') drag.over?.classList.remove('g-over');
    dest?.classList.add('g-over');
    drag.over = dest;
  });
  window.addEventListener('pointerup', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const { action, beds, ghost } = drag;
    const dest = target(e);
    clear();
    if (!ghost) return;
    blockClick = true;
    if (dest?.dataset.plot) beds.add(+dest.dataset.plot);
    drop(action,dest,[...beds]);
  });
  root.addEventListener('click', e => {
    if (blockClick && (e.detail || e.pointerType)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      blockClick = false;
    }
  }, true);
  function abort() {
    if (!drag) return;
    clear();
    cancel();
  }
  window.addEventListener('pointercancel',abort);
  window.addEventListener('blur',abort);
}
