// The puzzle itself: one moon of eight wedges. One wedge at a time is awake:
// it turns slowly on its own, and the player guides it home by dragging or
// with the arrow keys. When it comes within a few degrees of its home slot it
// eases in and settles, the scene dims a step and the hum quiets a step.
// There is no score, no timer and no fail state.

import {
  DRAG_DEGREES,
  DRIFT_DEGREES,
  GLOW_DEGREES,
  KEY_DEGREES,
  MOON,
  SETTLE_DEGREES,
  WEDGES,
  WEDGE_ANGLE,
  mulberry32,
} from './config.js';
import { playChime, setQuiet } from './audio.js';

const TWO_PI = Math.PI * 2;

/** Smallest signed gap between two angles, in radians, between -PI and PI. */
export function angleGap(a, b) {
  let gap = (a - b) % TWO_PI;
  if (gap > Math.PI) gap -= TWO_PI;
  if (gap < -Math.PI) gap += TWO_PI;
  return gap;
}

/** A fixed, calm starting offset for the awake piece, so every visit begins alike. */
function startOffset(index) {
  const random = mulberry32(ullockSeed(index));
  return (0.9 + random() * 0.7) * (index % 2 === 0 ? 1 : -1);
}

// A tiny seed per wedge, kept readable: wedge 0 starts 1.4 turns away, and so on.
function ullockSeed(index) {
  return 1000 + index * 137;
}

export class Puzzle {
  constructor() {
    this.reset();
  }

  reset() {
    // Each wedge knows its home angle and whether it has settled.
    this.wedges = [];
    for (let index = 0; index < WEDGES; index += 1) {
      this.wedges.push({
        home: index * WEDGE_ANGLE - Math.PI / 2,
        settled: false,
      });
    }
    this.settledCount = 0;
    this.activeIndex = 0;
    // The awake piece starts away from home and turns on its own.
    this.angle = this.wedges[0].home + startOffset(0);
    this.dragging = false;
    this.keys = { left: false, right: false };
    this.done = false;
  }

  /** The wedge the player is guiding home right now. */
  get active() {
    return this.wedges[this.activeIndex];
  }

  /** How close the awake piece is to home, in degrees (0 means home). */
  get gapDegrees() {
    return Math.abs(angleGap(this.angle, this.active.home)) * (180 / Math.PI);
  }

  /** The home slot glows when the piece is near it. */
  get nearHome() {
    return this.gapDegrees <= GLOW_DEGREES;
  }

  /** Dragging across the field turns the piece; dragging is always gentle. */
  drag(deltaX) {
    if (this.done) return;
    this.angle += (deltaX / 1280) * ((DRAG_DEGREES * Math.PI) / 180) * 2;
  }

  /** One fixed step of the puzzle. Returns true when a piece just settled. */
  step(seconds) {
    if (this.done) return false;
    // The piece turns on its own, slowly, in the direction of home.
    const drift = ((DRIFT_DEGREES * Math.PI) / 180) * seconds;
    const gap = angleGap(this.active.home, this.angle);
    this.angle += Math.sign(gap) * Math.min(Math.abs(gap), drift);
    // The arrow keys nudge it either way.
    if (this.keys.left) this.angle -= ((KEY_DEGREES * Math.PI) / 180) * seconds;
    if (this.keys.right) this.angle += ((KEY_DEGREES * Math.PI) / 180) * seconds;
    // Close enough: ease it home and let it settle.
    if (this.gapDegrees <= SETTLE_DEGREES) {
      this.angle = this.active.home;
      this.active.settled = true;
      this.settledCount += 1;
      playChime();
      setQuiet(this.settledCount, WEDGES);
      if (this.settledCount >= WEDGES) {
        this.done = true;
        return true;
      }
      this.activeIndex = this.settledCount;
      this.angle = this.wedges[this.activeIndex].home + startOffset(this.activeIndex);
      return true;
    }
    return false;
  }
}

/** The moon's centre and radius, shared with the renderer. */
export { MOON };
