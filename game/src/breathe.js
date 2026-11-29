// The closing breathing cue: after the last piece settles, the moon is whole
// and a circle slowly grows and shrinks, three breaths in and out, then the
// session closes with a good night. Nothing to win, nothing to lose.

import { BREATH } from './config.js';
import { playBreathSwell } from './audio.js';

/** Phases the cue moves through: breathe, then rest on the good night. */
export const BREATHE_PHASE = 'breathe';
export const DONE_PHASE = 'done';

export class Breathing {
  constructor() {
    this.reset();
  }

  reset() {
    this.phase = BREATHE_PHASE;
    /** Seconds since the cue began. */
    this.elapsed = 0;
    /** Which breath we are on, 0-based. */
    this.breath = 0;
    /** Seconds into the current half-breath (in or out). */
    this.halfElapsed = 0;
    /** True while breathing in, false while breathing out. */
    this.inhale = true;
    this.swelled = false;
  }

  /** Total seconds the cue lasts: three breaths, in and out. */
  get totalSeconds() {
    return BREATH.breaths * 2 * BREATH.halfSeconds;
  }

  /** 0 at the start of an inhale, 1 at its fullest, back to 0 at the exhale's end. */
  get circleSize() {
    const half = this.halfElapsed / BREATH.halfSeconds;
    return this.inhale ? half : 1 - half;
  }

  get label() {
    return this.inhale ? 'Breathe in' : 'Breathe out';
  }

  /** One fixed step. Returns true when the cue has just finished. */
  step(seconds) {
    if (this.phase === DONE_PHASE) return true;
    this.elapsed += seconds;
    this.halfElapsed += seconds;
    if (!this.swelled && this.halfElapsed < 0.1) {
      playBreathSwell(this.inhale ? 0 : 0.5);
      this.swelled = true;
    }
    if (this.halfElapsed >= BREATH.halfSeconds) {
      this.halfElapsed -= BREATH.halfSeconds;
      this.inhale = !this.inhale;
      this.swelled = false;
      if (this.inhale) this.breath += 1;
    }
    if (this.elapsed >= this.totalSeconds) {
      this.phase = DONE_PHASE;
      return true;
    }
    return false;
  }
}
