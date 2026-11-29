// All sound is synthesized with WebAudio: a low hum that quiets as the puzzle
// settles, a soft chime when a piece comes home, and a slow swell that follows
// the breathing cue. No audio files, no network. Nothing starts until the
// player presses Begin (browsers need a gesture for sound).

import { HUM } from './config.js';

let context = null;
let master = null;
let humOscA = null;
let humOscB = null;
let humGain = null;
let muted = false;
let started = false;

/** Start the hum after a user gesture. Safe to call more than once. */
export function startAudio() {
  if (started) return;
  started = true;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(context.destination);

    // Two low sines, slightly detuned, through a gentle lowpass: a warm hum.
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(master);

    humGain = context.createGain();
    humGain.gain.value = HUM.start;
    humGain.connect(filter);

    humOscA = context.createOscillator();
    humOscA.type = 'sine';
    humOscA.frequency.value = 110;
    humOscA.connect(humGain);
    humOscA.start();

    humOscB = context.createOscillator();
    humOscB.type = 'sine';
    humOscB.frequency.value = 164.81;
    humOscB.detune.value = 4;
    humOscB.connect(humGain);
    humOscB.start();

    // A slow swell on the hum, one rise and fall every twelve seconds.
    const lfo = context.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 1 / 12;
    const lfoGain = context.createGain();
    lfoGain.gain.value = HUM.start * 0.25;
    lfo.connect(lfoGain);
    lfoGain.connect(humGain.gain);
    lfo.start();
  } catch {
    context = null;
  }
}

/** The hum quiets as pieces settle: `settled` of `total` are home. */
export function setQuiet(settled, total) {
  if (!context || !humGain) return;
  const fraction = total === 0 ? 0 : settled / total;
  const level = HUM.start + (HUM.end - HUM.start) * fraction;
  humGain.gain.linearRampToValueAtTime(level, context.currentTime + 2.5);
}

/** A soft three-note chime when a piece settles. */
export function playChime() {
  if (!context || !master) return;
  const now = context.currentTime;
  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const gain = context.createGain();
    const start = now + index * 0.16;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.055, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.2);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + 2.4);
  });
}

/** A slow swell that follows one breath: `phase` 0 is the start of the inhale. */
export function playBreathSwell(phase) {
  if (!context || !master) return;
  const now = context.currentTime;
  const osc = context.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 220;
  const gain = context.createGain();
  const loud = phase < 0.5 ? 0.04 : 0.012;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(loud, now + 1.8);
  gain.gain.linearRampToValueAtTime(0.0001, now + 3.8);
  osc.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + 4);
}

export function toggleMute() {
  muted = !muted;
  if (master && context) master.gain.linearRampToValueAtTime(muted ? 0 : 1, context.currentTime + 0.3);
  return muted;
}

export function isMuted() {
  return muted;
}
