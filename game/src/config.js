// Every tuning number and colour in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends
// on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Eight wedges make the moon; each one is a 45-degree slice. */
export const WEDGES = 8;
export const WEDGE_ANGLE = (Math.PI * 2) / WEDGES;

/** The moon's centre and radius on the field. */
export const MOON = { x: 640, y: 330, radius: 185 };

/** How fast the awake piece turns on its own, degrees per second: a gentle pace. */
export const DRIFT_DEGREES = 7;

/** How fast the arrow keys turn the awake piece, degrees per second. */
export const KEY_DEGREES = 26;

/** Dragging across the whole field turns the piece by this many degrees. */
export const DRAG_DEGREES = 180;

/** Within this many degrees of home the piece eases in and settles. */
export const SETTLE_DEGREES = 4;

/** Within this many degrees the home slot glows, inviting the piece in. */
export const GLOW_DEGREES = 14;

/** Darkness over the scene: it starts here and deepens with every settled piece. */
export const DIM = { start: 0.12, perPiece: 0.065, breathing: 0.62 };

/** The breathing cue: three slow breaths, in and out. Seconds per half-breath. */
export const BREATH = { halfSeconds: 4, breaths: 3 };

/** How loud the hum is at the start (0 to 1) and how quiet it gets by the last piece. */
export const HUM = { start: 0.05, end: 0.014 };

export const PALETTE = {
  skyTop: '#1d2440',
  skyBottom: '#0b0e1e',
  skyDimTop: '#12162c',
  skyDimBottom: '#05060f',
  moon: '#f4ead2',
  moonEdge: '#d9c9a3',
  moonSettled: '#efe3c2',
  awake: '#ffe9a8',
  homeGlow: '#ffd98a',
  star: '#e8ecff',
  text: '#efe9d8',
  muted: '#b9bfae',
  faint: '#8b90a8',
  firefly: '#ffe9a8',
  panel: 'rgba(10, 12, 26, 0.55)',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** A small deterministic generator, so the stars are the same every visit. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
