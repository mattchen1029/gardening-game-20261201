// Sunpatch Garden — tiny WebAudio sounds, synthesized live, no files.
// Every sound is a short oscillator blip so the game needs no audio assets.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function blip(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playPlant() { blip(320, 0.12, 'triangle', 0.12, 520); }
export function playWater() { blip(700, 0.25, 'sine', 0.1, 300); }
export function playHarvest() { blip(520, 0.1, 'triangle', 0.14, 780); blip(780, 0.14, 'triangle', 0.12, 1040); }
export function playCoin() { blip(880, 0.09, 'square', 0.06, 1320); }
export function playTill() { blip(180, 0.1, 'sawtooth', 0.07, 120); }
export function playError() { blip(160, 0.15, 'square', 0.06, 110); }
export function playDay() { blip(440, 0.12, 'triangle', 0.1, 660); blip(660, 0.16, 'triangle', 0.1, 880); }
export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.22, 'triangle', 0.12), i * 130));
}
