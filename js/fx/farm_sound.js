// Original, deterministic material sounds. No recordings or network requests.
export const FARM_SOUND_KEY = 'enter-the-market.farm-sounds';
const durations = { plant: .12, water: .24, sale: .20, crow: .28, merge: .26, boom:.84,
  purr:.53, yip:.23, crunch:.36, flap:.33, rustle:.17, charge:.28, burst:.68, dud:.37 };

export function renderFarmCue(name, sampleRate) {
  if (!Object.hasOwn(durations, name)) return null;
  const length = Math.ceil(durations[name] * sampleRate);
  const samples = new Float32Array(length);
  let seed = 36111, slow = 0, previous = 0;
  const pulse = (t, delay, attack, decay) => {
    const x = t - delay;
    return x < 0 ? 0 : (1 - Math.exp(-x / attack)) * Math.exp(-x / decay);
  };
  const sine = (t, hz) => Math.sin(2 * Math.PI * hz * t);
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    slow += (noise - slow) * (1 - Math.exp(-11000 / sampleRate));
    const grain = slow - previous;
    previous = slow;
    let s;
    if (name === 'plant') {
      s = .28 * sine(t, 150) * pulse(t, 0, .003, .025)
        + grain * (.4 * pulse(t, 0, .0015, .016) + .25 * pulse(t, .028, .002, .014));
    } else if (name === 'flap') {
      const wind=pulse(t,0,.018,.045)+pulse(t,.115,.015,.04)+pulse(t,.21,.012,.04);
      s=(.38*slow+.14*sine(t,100-50*t))*wind;
    } else if (name === 'rustle') {
      const paper=pulse(t,0,.003,.021)+pulse(t,.043,.001,.012)+pulse(t,.081,.002,.027);
      s=(.48*grain+.14*slow)*paper;
    } else if (name === 'charge') {
      s=(.19*sine(t,280+3300*t)+.1*grain)*pulse(t,0,.048,.15);
    } else if (name === 'burst') {
      s=.44*sine(t,56+280*Math.exp(-t*29))*pulse(t,0,.002,.12)
        +.26*slow*pulse(t,.018,.004,.14)
        +(.12*sine(t,1570)+.08*sine(t,2475))*pulse(t,.03,.01,.27);
    } else if (name === 'dud') {
      s=.26*sine(t,237-310*t)*pulse(t,0,.006,.18)+grain*.13*pulse(t,0,.002,.03);
    } else if (name === 'boom') {
      s = .42 * sine(t, 42 + 95 * Math.exp(-12*t)) * pulse(t, 0, .004, .19)
        + .4 * slow * pulse(t, .012, .002, .21)
        + .1 * grain * pulse(t, .08, .002, .13);
    } else if (name === 'merge') {
      s = .32 * sine(t, 120 + 1250 * t) * pulse(t, 0, .005, .042)
        + .21 * sine(t, 515 + 940 * t) * pulse(t, .055, .002, .035)
        + .16 * grain * pulse(t, .068, .003, .033);
    } else if (name === 'purr') {
      const rumble=.55+.45*sine(t,25);
      s=(.23*sine(t,102)+.12*sine(t,205)+.09*slow)*rumble*pulse(t,0,.04,.32);
    } else if (name === 'yip') {
      const bark=sine(t,490+1800*t-11000*t*t);
      s=(.18*Math.tanh(2*bark)+.08*slow)*pulse(t,0,.011,.062);
    } else if (name === 'crunch') {
      const bites=pulse(t,0,.003,.027)+pulse(t,.11,.002,.03)+pulse(t,.24,.003,.021);
      s=(.32*grain+.12*slow+.12*sine(t,211))*bites;
    } else if (name === 'crow') {
      const croak = sine(t, 660 - 620 * t + 5 * sine(t, 19));
      s = (.28 * Math.tanh(3 * croak) + .17 * grain) * pulse(t, .005, .012, .09);
    } else if (name === 'water') {
      s = .47 * grain * pulse(t, 0, .025, .063)
        + .14 * sine(t, 810 - 2500 * t) * pulse(t, .028, .003, .03)
        + .08 * sine(t, 460 + 840 * t) * pulse(t, .087, .004, .039);
    } else {
      s = .45 * grain * pulse(t, 0, .002, .016)
        + .18 * sine(t, 203) * pulse(t, .023, .003, .025)
        + .14 * sine(t, 911) * pulse(t, .039, .002, .058)
        + .09 * sine(t, 1379) * pulse(t, .043, .002, .045);
    }
    samples[i] = s * Math.min(1, (length - i - 1) / (sampleRate * .02));
  }
  return samples;
}

export function createFarmSound({ makeContext, readPreference, writePreference } = {}) {
  let enabled = false, context = null, volume = null, pending = false;
  const cache = new Map(), lastPlayed = new Map();
  try { enabled = readPreference?.() === 'on'; } catch {}
  function activate() {
    if (!enabled || !makeContext || pending) return;
    try {
      if (!context) {
        context = makeContext();
        volume = context.createGain();
        volume.gain.value = .34;
        volume.connect(context.destination);
      }
      if (context.state === 'running') return;
      pending = true;
      Promise.resolve(context.resume()).catch(() => {}).finally(() => { pending = false; });
    } catch { pending = false; }
  }
  function setEnabled(value) {
    enabled = !!value;
    if (volume) volume.gain.value = enabled ? .34 : 0;
    try { writePreference?.(enabled ? 'on' : 'off'); } catch {}
    if (enabled) activate();
  }
  function play(name) {
    if (!enabled || context?.state !== 'running') return;
    try {
      const now = context.currentTime;
      const last = lastPlayed.get(name);
      if (name !== 'sale' && last !== undefined && now - last < .065) return;
      let buffer = cache.get(name);
      if (!buffer) {
        const samples = renderFarmCue(name, context.sampleRate);
        if (!samples) return;
        buffer = context.createBuffer(1, samples.length, context.sampleRate);
        buffer.getChannelData(0).set(samples);
        cache.set(name, buffer);
      }
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(volume);
      source.start();
      lastPlayed.set(name, now);
    } catch { /* Audio never gates a gameplay action. */ }
  }
  return { activate, play, setEnabled, isEnabled: () => enabled };
}
