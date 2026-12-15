// Small synthesised sounds: a chime that climbs with the combo, a soft
// thud for a wrong mark, a hint shimmer and a clear-scene arpeggio.
// No audio files, nothing loaded.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(frequency, startOffset, duration, type, gainValue) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

export function playFound(combo) {
  const step = Math.min(combo, 8);
  tone(620 + step * 55, 0, 0.16, 'sine', 0.16);
  tone(930 + step * 80, 0.07, 0.22, 'sine', 0.13);
}

export function playWrong() {
  tone(150, 0, 0.2, 'triangle', 0.16);
  tone(112, 0.05, 0.24, 'triangle', 0.12);
}

export function playHint() {
  tone(1180, 0, 0.14, 'sine', 0.09);
  tone(1560, 0.1, 0.2, 'sine', 0.08);
}

export function playClear() {
  [523, 659, 784, 1046].forEach((frequency, index) => {
    tone(frequency, index * 0.11, 0.34, 'sine', 0.14);
  });
}

export function playTick() {
  tone(980, 0, 0.06, 'square', 0.045);
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
