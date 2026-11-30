import { isFreshStorage } from '../state/opening_state.js';

export function getMarketOpeningMode(load, search = '') {
  let fresh = false;
  try { fresh = isFreshStorage(load); } catch { /* No storage access: don't block play. */ }
  if (fresh) return 'new';
  return new URLSearchParams(search).get('opening') === '1' ? 'returning' : null;
}

export function showMarketOpening(load) {
  const mode = getMarketOpeningMode(load, window.location.search);
  const dialog = document.getElementById('market-opening');
  const enter = document.getElementById('market-opening-enter');
  const label = document.getElementById('market-opening-enter-label');
  if (!mode || !dialog?.showModal || !enter || !label) return;
  label.textContent = mode === 'new' ? 'Open the stall' : 'Back to the farm';
  let phase = 'loading';
  let enterRequested = false;

  // Keep game shortcuts out of the dialog, including during an early request.
  function stopGameKeys(event) { event.stopPropagation(); }
  function close() { if (dialog.open) dialog.close(); }
  function onEnter() {
    if (phase === 'ready') {
      close();
    } else if (phase === 'failed') {
      window.location.reload();
    } else if (!enterRequested) {
      enterRequested = true;
      // Keep the focused button in place while the farm loads.
      enter.setAttribute('aria-disabled', 'true');
      label.textContent = 'Opening the stall…';
    }
  }
  function onCancel(event) {
    if (phase === 'ready') return; // Keep native Escape after bootstrap.
    event.preventDefault();
    if (phase === 'loading') onEnter();
  }
  dialog.addEventListener('keydown', stopGameKeys);
  dialog.addEventListener('cancel', onCancel);
  enter.addEventListener('click', onEnter);
  dialog.addEventListener('close', () => {
    dialog.removeEventListener('keydown', stopGameKeys);
    dialog.removeEventListener('cancel', onCancel);
    enter.removeEventListener('click', onEnter);
    enter.removeAttribute('aria-disabled');
  }, { once: true });
  dialog.showModal();

  return {
    ready() {
      phase = 'ready';
      if (enterRequested) close();
    },
    failed() {
      if (!dialog.open) return;
      phase = 'failed';
      enter.removeAttribute('aria-disabled');
      label.textContent = 'Reload the game';
      const description = document.getElementById('market-opening-description');
      if (description) description.textContent = 'The farm couldn’t open. Reload to try again.';
    }
  };
}
