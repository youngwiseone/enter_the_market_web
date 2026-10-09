import assert from 'node:assert/strict';
import { normalizeDesktopPreferences, updateDesktopPreference } from '../../state/desktop_preferences.js';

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
console.log('Desktop preferences passed: legacy player preservation, reload, bounded positions, names and wallpaper.');
