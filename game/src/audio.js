// Tiny WebAudio sound effects, synthesized in code: no audio files, works offline.
let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, delay = 0) {
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.05); },
  key() { tone(880, 0.07, 'square', 0.03); },
  denied() { tone(160, 0.18, 'sawtooth', 0.05); tone(140, 0.2, 'sawtooth', 0.05, 0.09); },
  unlock() { tone(520, 0.1, 'triangle', 0.07); tone(780, 0.14, 'triangle', 0.07, 0.09); tone(1040, 0.2, 'triangle', 0.06, 0.2); },
  pickup() { tone(740, 0.09, 'sine', 0.07); tone(1100, 0.12, 'sine', 0.06, 0.07); },
  dial() { tone(420, 0.05, 'square', 0.035); },
  chime() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'sine', 0.07, i * 0.16)); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.6, 'triangle', 0.08, i * 0.14)); },
};
