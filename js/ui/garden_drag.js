// Drag and keyboard/tap use the same operations. A cancelled pointer never spends.
export function markDrop(node,action,label) {
  if (!node) return;
  node.classList.add('g-match');
  node.dataset.drop=action;
  node.dataset.preview=label;
}

export function bindGardenDrag(root, { start, drop, hint, cancel }) {
  let drag, blockClick = false;
  const target = event => document.elementFromPoint(event.clientX, event.clientY)
    ?.closest('[data-plot],#garden-order,#garden-sell');
  const clear = () => {
    drag?.ghost?.remove();
    drag = null;
    root.classList.remove('g-dragging');
    root.querySelectorAll('.g-over,.g-match,.g-origin').forEach(el => {
      el.classList.remove('g-over','g-match','g-origin');
      delete el.dataset.drop;
      delete el.dataset.preview;
    });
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
      drag.from.classList.add('g-origin');
      const img = drag.from.querySelector('canvas.g-plant') || drag.from.querySelector('img');
      drag.ghost = img.cloneNode();
      if (img.tagName==='CANVAS') drag.ghost.getContext('2d').drawImage(img,0,0);
      drag.ghost.style.visibility='visible';
      drag.ghost.className = 'g-ghost';
      drag.ghost.dataset.tool=drag.action.type;
      drag.ghost.setAttribute('aria-hidden','true');
      document.body.append(drag.ghost);
      hint(drag.action);
    }
    const can=drag.action.type==='water';
    const lift=can ? 55 : 43;
    // Translate in screen space before the sprite's own tilt and wind-up.
    drag.ghost.style.translate = (e.clientX - (can ? 5 : 26)) + 'px ' + (e.clientY - lift) + 'px';
    const dest = target(e);
    if (!can) drag.over?.classList.remove('g-over');
    const valid=dest?.dataset.drop && (!can || drag.beds.size<drag.action.limit || drag.beds.has(+dest.dataset.plot));
    drag.ghost.classList.toggle('g-aim',!!valid);
    drag.over=valid ? dest : null;
    drag.over?.classList.add('g-over');
    if(can && valid)drag.beds.add(+dest.dataset.plot);
  });
  window.addEventListener('pointerup', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const { action, beds, ghost } = drag;
    const hit=target(e);
    const dest=hit?.dataset.drop ? hit : null;
    clear();
    if (!ghost) return;
    blockClick = true;
    if (dest?.dataset.plot && action.type==='water' && beds.size<action.limit) beds.add(+dest.dataset.plot);
    if (!dest && !beds.size) return cancel();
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
