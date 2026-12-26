import assert from 'node:assert/strict';
import { getMarketOpeningMode, showMarketOpening } from '../../ui/market_opening.js';
assert.equal(getMarketOpeningMode(() => null), 'new');
assert.equal(getMarketOpeningMode((key) => key === 'player' ? { day: 1 } : null), null);
assert.equal(getMarketOpeningMode((key) => key === 'farms' ? {} : null), null);
assert.equal(getMarketOpeningMode((key) => key === 'player' ? { day: 42 } : null, '?opening=1'), 'returning');
assert.equal(getMarketOpeningMode(() => { throw Error('storage blocked'); }), null);

function simulateOpening({ returning = false, search = '' } = {}) {
  const label = { textContent: '' };
  const description = { textContent: '' };
  const listeners = new EventTarget();
  const enter = new EventTarget();
  const attrs = new Map();
  enter.setAttribute = (key, value) => attrs.set(key, value);
  enter.removeAttribute = (key) => attrs.delete(key);
  listeners.showModal = () => { listeners.open = true; };
  listeners.close = () => {
    listeners.open = false;
    listeners.dispatchEvent(new Event('close'));
  };
  const elements = {
    'market-opening': listeners,
    'market-opening-enter': enter,
    'market-opening-enter-label': label,
    'market-opening-description': description
  };
  globalThis.document = { getElementById: key => elements[key] };
  let reloads = 0;
  globalThis.window = { location: { search, reload() { reloads++; } } };
  const load = key => returning && key === 'player' ? { day: 3 } : null;
  const opening = showMarketOpening(load);
  return {
    opening, label, description, dialog: listeners, attrs,
    click: () => enter.dispatchEvent(new Event('click')),
    escape() {
      if (listeners.dispatchEvent(new Event('cancel', { cancelable: true }))) listeners.close();
    },
    reloads: () => reloads
  };
}

{
  const test = simulateOpening();
  assert.equal(test.label.textContent, 'Open the stall');
  test.click();
  test.click();
  assert.equal(test.dialog.open, true, 'an early tap must not reveal a blank field');
  assert.equal(test.label.textContent, 'Opening the stall…');
  assert.equal(test.attrs.get('aria-disabled'), 'true');
  test.opening.ready();
  assert.equal(test.dialog.open, false, 'opening resumes without a second tap');
  assert.equal(test.attrs.has('aria-disabled'), false);
}
{
  const test = simulateOpening();
  test.opening.ready();
  assert.equal(test.dialog.open, true, 'fast loads still leave the title for the player');
  test.click();
  assert.equal(test.dialog.open, false);
}
{
  const test = simulateOpening();
  test.escape();
  assert.equal(test.dialog.open, true);
  test.opening.ready();
  assert.equal(test.dialog.open, false, 'early Escape is remembered');
}
{
  assert.equal(simulateOpening({ returning: true }).opening, undefined);
  const test = simulateOpening({ returning: true, search: '?opening=1' });
  assert.equal(test.label.textContent, 'Back to the farm');
  test.opening.ready();
  test.escape();
  assert.equal(test.dialog.open, false);
}
{
  const test = simulateOpening();
  test.click();
  test.opening.failed();
  assert.equal(test.dialog.open, true);
  assert.equal(test.label.textContent, 'Reload the game');
  assert.match(test.description.textContent, /try again/);
  assert.equal(test.attrs.has('aria-disabled'), false);
  test.click();
  assert.equal(test.reloads(), 1);
}
