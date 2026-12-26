import { DESKTOP_PANELS, normalizeDesktopPreferences, updateDesktopPreference } from '../state/desktop_preferences.js';
import { RECIPES } from '../content/cooking_chapter.js';
import { resolveResourcePath } from '../content/resource_paths.js';

const make = (tag, text) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; return el; };
export function createPersonalDesktop({ state, saveState, isShopItemUnlocked, onLayoutChange }) {
  let installed = false;
  let highest = 50;
  let lastPlayer;
  let lastEnabled;
  const narrow = window.matchMedia('(max-width: 1100px), (pointer: coarse)');
  const hidden = new Set();
  const panels = new Map();
  const controls = {};
  const prefs = () => normalizeDesktopPreferences(state.player?.desktopPreferences);
  function change(value) { updateDesktopPreference(state, value); saveState(); render(); }
  function openHandbook() {
    const dialog = document.getElementById('desktop-handbook');
    const body = dialog.querySelector('.handbook-content');
    body.replaceChildren();
    body.append(make('p', 'Your discovered crops and recipes. Growth requires watered days; market prices can change.'));
    for (const item of state.items.filter(i => i.type === 'produce' && isShopItemUnlocked(i.id))) {
      const row = make('article'); const image = make('img'); image.src = resolveResourcePath(item.harvestImage || item.image); image.alt = ''; image.width = 32; image.height = 32;
      row.append(image, make('strong', item.name), make('span', ` · ${item.growDays} watered days`)); body.append(row);
    }
    body.append(make('h3', 'Recipe notebook'));
    if (!state.player.cookingChapter?.potUnlocked) body.append(make('p', 'Help Mina to receive her pot and discover recipes.'));
    else for (const recipe of RECIPES) body.append(make('p', `${recipe.name}: ${recipe.ingredients.map(id => state.items.find(i => i.id === id)?.name || `Item ${id}`).join(' + ')}. Use mature ingredients on one farm.`));
    dialog.showModal();
  }
  function install() {
    if (installed) return; installed = true;
    const link = make('link'); link.rel = 'stylesheet'; link.href = new URL('./personal_desktop.css', import.meta.url).href; document.head.append(link);
    const options = make('fieldset'); options.append(make('legend', 'Personal desktop'));
    const mode = make('button', 'Arrange desktop windows'); mode.type = 'button'; mode.onclick = () => change({ enabled: !prefs().enabled }); controls.mode = mode;
    options.append(mode, make('p', 'Available on wide screens with a mouse. Drag a window title; use the taskbar to reopen it.'));
    const wallpaper = make('select'); wallpaper.setAttribute('aria-label', 'Desktop wallpaper');
    for (const value of ['classic', 'meadow', 'evening']) { const option = make('option', value); option.value = value; wallpaper.append(option); }
    wallpaper.onchange = () => change({ wallpaper: wallpaper.value }); controls.wallpaper = wallpaper; options.append(wallpaper);
    controls.names = [0, 1].map(i => { const label = make('label', `Farm ${i + 1} name `); const input = make('input'); input.maxLength = 32; input.oninput = () => { const names = prefs().names; names[i] = input.value; updateDesktopPreference(state, { names }); saveState(); }; input.onchange = render; label.append(input); options.append(label); return input; });
    const reset = make('button', 'Reset window positions'); reset.type = 'button'; reset.onclick = () => { hidden.clear(); change({ positions: {} }); }; options.append(reset);
    document.querySelector('.options-popup')?.append(options);
    const taskbar = make('nav'); taskbar.id = 'personal-taskbar'; taskbar.setAttribute('aria-label', 'Desktop windows');
    DESKTOP_PANELS.forEach((id, index) => {
      const panel = document.getElementById(id); if (!panel) return;
      const title = make('div'); title.className = 'personal-window-title'; title.append(make('span', ['Farm', 'Farmer', 'Market & goals'][index]));
      const minimize = make('button', '−'); minimize.type = 'button'; minimize.setAttribute('aria-label', `Minimise ${['farm', 'farmer', 'market'][index]} window`); minimize.onclick = () => { hidden.add(id); render(); }; title.append(minimize); panel.prepend(title);
      const reopen = make('button', ['Farm', 'Farmer', 'Market & goals'][index]); reopen.type = 'button'; reopen.onclick = () => { hidden.delete(id); panel.style.zIndex = String(++highest); render(); }; taskbar.append(reopen); panels.set(id, panel);
      title.addEventListener('pointerdown', event => {
        if (!prefs().enabled || narrow.matches || event.target.closest('button') || event.button !== 0) return;
        const rect = panel.getBoundingClientRect(); const start = { x: event.clientX, y: event.clientY }; panel.style.zIndex = String(++highest); title.setPointerCapture(event.pointerId); event.preventDefault();
        const move = e => { panel.style.left = `${Math.max(0, Math.min(window.innerWidth - 100, rect.left + e.clientX - start.x))}px`; panel.style.top = `${Math.max(40, Math.min(window.innerHeight - 100, rect.top + e.clientY - start.y))}px`; };
        const finish = () => { title.removeEventListener('pointermove', move); title.removeEventListener('pointerup', finish); title.removeEventListener('pointercancel', finish); const positions = prefs().positions; positions[id] = { x: parseFloat(panel.style.left), y: parseFloat(panel.style.top) }; change({ positions }); };
        title.addEventListener('pointermove', move); title.addEventListener('pointerup', finish); title.addEventListener('pointercancel', finish);
      });
    });
    const handbook = make('button', 'Crop & recipe handbook'); handbook.type = 'button'; handbook.onclick = openHandbook; taskbar.append(handbook); document.body.append(taskbar);
    const shortcut = make('button', 'Crop & recipe handbook'); shortcut.type = 'button'; shortcut.onclick = openHandbook; options.append(shortcut);
    const dialog = make('dialog'); dialog.id = 'desktop-handbook'; dialog.append(make('h2', 'Crop & recipe handbook')); const close = make('button', 'Close'); close.type = 'button'; close.onclick = () => dialog.close(); const content = make('div'); content.className = 'handbook-content'; dialog.append(close, content); document.body.append(dialog);
    narrow.addEventListener('change', render); window.addEventListener('resize', render);
  }
  function render() {
    if (!installed || !state.player) return;
    if (lastPlayer !== state.player) { hidden.clear(); lastPlayer = state.player; }
    const value = prefs(); const enabled = value.enabled && !narrow.matches;
    document.body.classList.toggle('personal-desktop', enabled); document.body.dataset.wallpaper = value.wallpaper;
    controls.mode.setAttribute('aria-pressed', String(value.enabled)); controls.wallpaper.value = value.wallpaper;
    controls.names.forEach((input, i) => { if (document.activeElement !== input) input.value = value.names[i]; });
    let index = 0;
    for (const [id, panel] of panels) {
      panel.classList.toggle('personal-minimised', enabled && hidden.has(id));
      const point = value.positions[id] || { x: [270, 20, 760][index], y: [70, 70, 70][index] }; index++;
      if (enabled) { panel.style.left = `${Math.min(point.x, Math.max(0, window.innerWidth - 100))}px`; panel.style.top = `${Math.min(point.y, Math.max(40, window.innerHeight - 100))}px`; }
      else { panel.style.left = ''; panel.style.top = ''; panel.style.zIndex = ''; }
    }
    // The title also hosts the field status and mobile Sell/Give controls.
    const farmName = document.getElementById('farm-name');
    if (farmName) farmName.textContent = value.names[state.activeFarmId === 2 ? 1 : 0];
    if (lastEnabled !== enabled) { lastEnabled = enabled; onLayoutChange?.(); }
  }
  return { install, render, openHandbook };
}
