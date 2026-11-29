// Lullock: one slow rotating puzzle that dims you to sleep. The loop runs at
// a fixed step, the screens are title, play, breathe and done, and the input
// is a pointer drag or the arrow keys. A ?shot=start|dim|breathe query stages
// a fixed scene for screenshots instead of starting a session.

import { FIELD, STEP } from './config.js';
import { Breathing } from './breathe.js';
import { Puzzle } from './puzzle.js';
import { BUTTONS, pointIn, render } from './render.js';
import { stageShot } from './shots.js';
import { isMuted, setQuiet, startAudio, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const puzzle = new Puzzle();
const breathing = new Breathing();

/** The screen being drawn: title, play, breathe or done. */
let screen = 'title';
/** Seconds since the page opened, for twinkles and pulses. */
let time = 0;
/** The last pointer position while dragging, in field coordinates. */
let lastPointer = null;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  screen = stageShot(shot, puzzle, breathing);
  setQuiet(puzzle.settledCount, 8);
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  canvas.style.width = `${Math.floor(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.floor(FIELD.height * scale)}px`;
}

function toField(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

function announce(text) {
  status.textContent = text;
}

function begin() {
  startAudio();
  setQuiet(puzzle.settledCount, 8);
  screen = 'play';
  announce('The puzzle has begun. Guide the turning piece home, slowly.');
}

canvas.addEventListener('pointerdown', (event) => {
  const point = toField(event);
  if (pointIn(BUTTONS.mute, point.x, point.y)) {
    startAudio();
    toggleMute();
    return;
  }
  if (screen === 'title' && pointIn(BUTTONS.begin, point.x, point.y)) {
    begin();
    return;
  }
  if (screen === 'done' && pointIn(BUTTONS.again, point.x, point.y)) {
    puzzle.reset();
    breathing.reset();
    begin();
    return;
  }
  if (screen === 'play') {
    startAudio();
    lastPointer = point;
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener('pointermove', (event) => {
  if (lastPointer === null || screen !== 'play') return;
  const point = toField(event);
  puzzle.drag(point.x - lastPointer.x);
  lastPointer = point;
});

function endDrag() {
  lastPointer = null;
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'a') {
    puzzle.keys.left = true;
    event.preventDefault();
  }
  if (event.key === 'ArrowRight' || event.key === 'd') {
    puzzle.keys.right = true;
    event.preventDefault();
  }
  if (event.key === 'Enter' && screen === 'title') begin();
  if (event.key === 'Enter' && screen === 'done') {
    puzzle.reset();
    breathing.reset();
    begin();
  }
  if (event.key === 'm' || event.key === 'M') {
    startAudio();
    toggleMute();
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'a') puzzle.keys.left = false;
  if (event.key === 'ArrowRight' || event.key === 'd') puzzle.keys.right = false;
});

window.addEventListener('resize', fitCanvas);
fitCanvas();

/** One frame: step the world at a fixed rate, then draw it. */
let last = performance.now();
let accumulator = 0;
function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  time += elapsed;
  accumulator += elapsed;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    if (screen === 'play') {
      const settled = puzzle.step(STEP);
      if (settled && puzzle.done) {
        screen = 'breathe';
        announce('The moon is whole. Breathe in, breathe out, three times.');
      } else if (settled) {
        announce(`${puzzle.settledCount} of 8 pieces home. The night grows dimmer.`);
      }
    } else if (screen === 'breathe') {
      if (breathing.step(STEP)) {
        screen = 'done';
        announce('Sleep well.');
      }
    }
  }
  render(ctx, screen, { puzzle, breathing, muted: isMuted() }, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
