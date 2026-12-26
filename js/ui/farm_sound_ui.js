import { setFarmSoundEnabled } from '../controllers/farm_sound_controller.js';

const sessions = new WeakMap();

// A context is created only by the explicit sound button gesture. Remembered
// preferences never start audio automatically when a save is opened.
export function renderFarmSound({ state, saveState }) {
  if (typeof saveState !== 'function') return;
  const host = document.querySelector('#game-options .options-popup');
  if (!host) return;
  let session = sessions.get(state);
  if (!session) {
    session = { context: null, day: Number(state.player?.day) || 1, deliveries: Number(state.player?.cookingChapter?.completedRequests) || 0 };
    sessions.set(state, session);
  }
  let button = document.getElementById('farm-sound-toggle');
  if (!button) {
    button = document.createElement('button');
    button.id = 'farm-sound-toggle';
    button.type = 'button';
    host.appendChild(button);
    button.addEventListener('click', async () => {
      const enabled = !state.player?.farmSoundEnabled || !session.context;
      setFarmSoundEnabled({ state, saveState }, enabled);
      if (enabled) {
        const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (AudioContext) {
          try { session.context ||= new AudioContext(); await session.context.resume(); } catch { session.context = null; }
        }
      } else {
        const context = session.context;
        session.context = null;
        if (context) await context.close().catch(() => {});
      }
      renderFarmSound({ state, saveState });
    });
  }
  const enabled = state.player?.farmSoundEnabled === true;
  button.textContent = enabled ? session.context ? 'Rest & delivery sounds: On' : 'Start rest & delivery sounds' : 'Rest & delivery sounds: Off';
  button.setAttribute('aria-pressed', String(enabled && !!session.context));
  button.title = 'Optional quiet cues for completed deliveries and resting. No background music.';
  const day = Number(state.player?.day) || 1;
  const deliveries = Number(state.player?.cookingChapter?.completedRequests) || 0;
  if (enabled && session.context?.state === 'running') {
    if (deliveries > session.deliveries) playCue(session.context, [440, 554]);
    else if (day > session.day) playCue(session.context, [330, 440]);
  }
  session.day = day;
  session.deliveries = deliveries;
}

function playCue(context, notes) {
  const start = context.currentTime;
  notes.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const time = start + index * .12;
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(.025, time + .025);
    gain.gain.linearRampToValueAtTime(0, time + .17);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(time);
    oscillator.stop(time + .18);
    oscillator.addEventListener('ended', () => { oscillator.disconnect(); gain.disconnect(); }, { once: true });
  });
}
