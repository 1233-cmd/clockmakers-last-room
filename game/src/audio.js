// Tiny WebAudio sound effects for the midnight store, synthesized in code:
// a register beep, a fridge hum, a microwave ding — no audio files, offline.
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
  click() { tone(720, 0.06, 'triangle', 0.05); },
  key() { tone(1180, 0.07, 'square', 0.025); },
  denied() { tone(220, 0.16, 'sawtooth', 0.04); tone(185, 0.2, 'sawtooth', 0.04, 0.09); },
  unlock() { tone(660, 0.1, 'triangle', 0.07); tone(880, 0.14, 'triangle', 0.07, 0.09); tone(1320, 0.22, 'triangle', 0.06, 0.2); },
  pickup() { tone(880, 0.09, 'sine', 0.07); tone(1320, 0.12, 'sine', 0.06, 0.07); },
  dial() { tone(520, 0.05, 'square', 0.03); },
  ding() { tone(1568, 0.55, 'sine', 0.08); tone(2093, 0.4, 'sine', 0.04, 0.02); },
  chime() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.45, 'sine', 0.07, i * 0.15)); },
  win() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.6, 'triangle', 0.08, i * 0.14)); },
};
