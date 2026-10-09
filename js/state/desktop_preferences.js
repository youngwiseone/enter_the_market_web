export const DESKTOP_PANELS = ['farm-panel', 'hud-profile-panel', 'market'];
export function normalizeDesktopPreferences(raw = {}) {
  raw = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const positions = {};
  for (const id of DESKTOP_PANELS) {
    const point = raw.positions?.[id];
    if (point && Number.isFinite(point.x) && Number.isFinite(point.y)) {
      positions[id] = { x: Math.max(0, point.x), y: Math.max(40, point.y) };
    }
  }
  return {
    enabled: raw.enabled === true,
    wallpaper: ['classic', 'meadow', 'evening'].includes(raw.wallpaper) ? raw.wallpaper : 'classic',
    names: [0, 1].map(i => String(raw.names?.[i] || `Farm ${i + 1}`).trim().slice(0, 32) || `Farm ${i + 1}`),
    positions
  };
}
export function updateDesktopPreference(state, change) {
  state.player.desktopPreferences = normalizeDesktopPreferences({ ...normalizeDesktopPreferences(state.player.desktopPreferences), ...change });
  return state.player.desktopPreferences;
}
