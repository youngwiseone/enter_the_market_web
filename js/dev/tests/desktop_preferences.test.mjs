import assert from 'node:assert/strict';
import { normalizeDesktopPreferences, updateDesktopPreference } from '../../state/desktop_preferences.js';
import { createPersonalDesktop } from '../../ui/personal_desktop.js';

assert.deepEqual(normalizeDesktopPreferences(null).names, ['Farm 1', 'Farm 2']);
const legacy = { player: { cash: 42, cookingChapter: { stage: 2 } } };
updateDesktopPreference(legacy, { enabled: true, names: ['Carrot Corner', 'Hilltop'], wallpaper: 'meadow',
  positions: { 'farm-panel': { x: 150, y: 85 }, untrusted: { x: 1, y: 2 } } });
const reopened = JSON.parse(JSON.stringify(legacy));
assert.equal(reopened.player.cash, 42);
assert.equal(reopened.player.cookingChapter.stage, 2);
assert.deepEqual(normalizeDesktopPreferences(reopened.player.desktopPreferences), legacy.player.desktopPreferences);
assert.equal(reopened.player.desktopPreferences.positions.untrusted, undefined);
updateDesktopPreference(reopened, { positions: { market: { x: Infinity, y: 100 }, 'farm-panel': { x: -20, y: -100 } }, wallpaper: 'invalid' });
assert.deepEqual(reopened.player.desktopPreferences.positions, { 'farm-panel': { x: 0, y: 40 } });
assert.equal(reopened.player.desktopPreferences.wallpaper, 'classic');
assert.equal(normalizeDesktopPreferences({ names: ['x'.repeat(100), ''] }).names[0].length, 32);
assert.deepEqual(normalizeDesktopPreferences({}).positions, {});

// On phones the farm title contains live controls alongside the custom name.
const noop = () => {};
const element = () => ({ append: noop, addEventListener: noop, setAttribute: noop, classList: { toggle: noop }, dataset: {} });
const farmName = element();
const title = { set textContent(_) { assert.fail('Replacing the title removes the readout and mobile action dock'); } };
globalThis.window = { matchMedia: () => ({ matches: true, addEventListener: noop }), addEventListener: noop };
globalThis.document = {
  head: element(), body: element(), createElement: element, querySelector: () => null,
  getElementById: id => ({ 'farm-name': farmName, 'farm-title': title })[id]
};
const desktop = createPersonalDesktop({ state: reopened });
desktop.install();
desktop.render();
assert.equal(farmName.textContent, 'Carrot Corner');
reopened.activeFarmId = 2;
desktop.render();
assert.equal(farmName.textContent, 'Hilltop');
console.log('Desktop preferences passed: legacy player preservation, reload, bounded positions, names and wallpaper.');
