// The farm is live throughout the joke. Any input goes straight to its target.
export function playOpening({ root, first, reduced, speak, finish, boom }) {
  if (!first) return;
  const timers = [];
  const step = (fn,delay) => timers.push(setTimeout(fn, delay));
  function end() {
    timers.forEach(clearTimeout);
    root.classList.remove('g-void','g-bam');
    root.removeEventListener('pointerdown',end,true);
    root.removeEventListener('keydown',end,true);
    finish();
  }
  root.addEventListener('pointerdown',end,true);
  root.addEventListener('keydown',end,true);
  if (!reduced) {
    root.classList.add('g-void');
    speak('wrong','In the beginning…','I had nothing.');
  }
  step(()=>{
    root.classList.remove('g-void');
    if (!reduced) {
      root.classList.add('g-bam');
      boom();
    }
    speak('excited','OMG MY OWN FARM!','TY RANDOM DEV!');
  },reduced ? 0 : 1250);
  step(()=>root.classList.remove('g-bam'),reduced ? 0 : 1710);
  step(end,reduced ? 1400 : 3000);
}
