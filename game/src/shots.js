// The screenshot scenes behind ?shot=start|dim|breathe. Each one sets the real
// game to the state a short session really reaches, so the frame is what the
// app genuinely looks like at that moment, and the same shot always gives the
// same frame. The cover is the bright beginning; the second shows the scene
// dimmed and quieted halfway through; the third is the closing breathing cue.

import { WEDGES } from './config.js';

/**
 * Put `puzzle` and `breathing` into the named scene and return the screen to
 * draw. Unknown names fall back to the start.
 */
export function stageShot(name, puzzle, breathing) {
  puzzle.reset();
  breathing.reset();
  if (name === 'dim') {
    // Five pieces home, the sixth turning toward its slot, the night half dim.
    for (let index = 0; index < 5; index += 1) {
      puzzle.wedges[index].settled = true;
    }
    puzzle.settledCount = 5;
    puzzle.activeIndex = 5;
    puzzle.angle = puzzle.wedges[5].home + 0.42;
    return 'play';
  }
  if (name === 'breathe') {
    // Every piece home, the moon whole, the cue halfway through its first breath.
    for (const wedge of puzzle.wedges) wedge.settled = true;
    puzzle.settledCount = WEDGES;
    puzzle.done = true;
    breathing.elapsed = 2;
    breathing.halfElapsed = 2;
    breathing.inhale = true;
    return 'breathe';
  }
  return 'title';
}
