export function setFarmSoundEnabled({ state, saveState }, enabled) {
  state.player ||= {};
  state.player.farmSoundEnabled = enabled === true;
  saveState();
  return state.player.farmSoundEnabled;
}
