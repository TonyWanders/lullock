// Everything the player sees, drawn on one canvas: a night sky that deepens,
// a moon of eight wedges, the one awake piece turning slowly home, a row of
// fireflies for the pieces already settled, and the closing breathing circle.
// The scene is drawn first, then a dark veil over it: the veil thickens as
// pieces settle, so the whole session visibly dims. Words are drawn last,
// over the veil, so they stay readable.

import { DIM, FIELD, FONT, FONT_UI, MOON, PALETTE, WEDGES, WEDGE_ANGLE, mulberry32 } from './config.js';

const TWO_PI = Math.PI * 2;

/** Stars placed once, the same every visit, scattered across the sky. */
const STARS = (() => {
  const random = mulberry32(20261129);
  const stars = [];
  for (let index = 0; index < 110; index += 1) {
    stars.push({
      x: random() * FIELD.width,
      y: random() * 560,
      radius: 0.6 + random() * 1.4,
      phase: random() * TWO_PI,
      speed: 0.2 + random() * 0.5,
    });
  }
  return stars;
})();

/** Darkness over the scene: deeper with every settled piece, deepest at rest. */
export function dimLevel(settledCount, breathing) {
  if (breathing) return DIM.breathing;
  return DIM.start + (settledCount / WEDGES) * DIM.perPiece * WEDGES * 0.9;
}

function drawSky(ctx, dim, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  gradient.addColorStop(0, dim > 0.4 ? PALETTE.skyDimTop : PALETTE.skyTop);
  gradient.addColorStop(1, dim > 0.4 ? PALETTE.skyDimBottom : PALETTE.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Stars come out as the sky darkens.
  const starAlpha = 0.25 + dim * 1.1;
  for (const star of STARS) {
    const twinkle = 0.75 + 0.25 * Math.sin(time * star.speed + star.phase);
    ctx.globalAlpha = Math.min(1, starAlpha * twinkle);
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, TWO_PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWedge(ctx, centreAngle, radius, fill, glow) {
  ctx.beginPath();
  ctx.moveTo(MOON.x, MOON.y);
  ctx.arc(MOON.x, MOON.y, radius, centreAngle - WEDGE_ANGLE / 2 + 0.015, centreAngle + WEDGE_ANGLE / 2 - 0.015);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (glow) {
    ctx.save();
    ctx.shadowColor = PALETTE.homeGlow;
    ctx.shadowBlur = 26;
    ctx.strokeStyle = PALETTE.homeGlow;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(20, 24, 48, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawMoon(ctx, puzzle, dim, time) {
  // A faint halo behind the moon, softer as the night deepens.
  const halo = ctx.createRadialGradient(MOON.x, MOON.y, MOON.radius * 0.5, MOON.x, MOON.y, MOON.radius * 1.7);
  halo.addColorStop(0, `rgba(244, 234, 210, ${0.14 - dim * 0.12})`);
  halo.addColorStop(1, 'rgba(244, 234, 210, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // The home slot of the awake piece glows when it is near.
  if (!puzzle.done && puzzle.nearHome) {
    const pulse = 0.5 + 0.3 * Math.sin(time * 1.4);
    ctx.save();
    ctx.globalAlpha = pulse;
    drawWedge(ctx, puzzle.active.home, MOON.radius + 6, 'rgba(255, 217, 138, 0.16)', false);
    ctx.restore();
  }

  // Settled wedges: the moon, piece by piece.
  for (const wedge of puzzle.wedges) {
    if (!wedge.settled) continue;
    drawWedge(ctx, wedge.home, MOON.radius, PALETTE.moonSettled, false);
  }

  // The awake piece, turning slowly, a little brighter than the rest.
  if (!puzzle.done) {
    const wobble = 1 + 0.02 * Math.sin(time * 0.8);
    drawWedge(ctx, puzzle.angle, MOON.radius * wobble, PALETTE.awake, true);
    // A small handle dot on the awake piece, so the eye can follow its turn.
    const handleAngle = puzzle.angle;
    const hx = MOON.x + Math.cos(handleAngle) * MOON.radius * 0.62;
    const hy = MOON.y + Math.sin(handleAngle) * MOON.radius * 0.62;
    ctx.fillStyle = 'rgba(20, 24, 48, 0.55)';
    ctx.beginPath();
    ctx.arc(hx, hy, 7, 0, TWO_PI);
    ctx.fill();
  }

  // The moon's rim.
  ctx.strokeStyle = PALETTE.moonEdge;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(MOON.x, MOON.y, MOON.radius, 0, TWO_PI);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawFireflies(ctx, settledCount, time) {
  for (let index = 0; index < WEDGES; index += 1) {
    const x = 520 + index * 40;
    const y = 640 + Math.sin(time * 0.7 + index * 1.3) * 3;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, TWO_PI);
    if (index < settledCount) {
      const glow = 0.65 + 0.35 * Math.sin(time * 1.1 + index);
      ctx.fillStyle = `rgba(255, 233, 168, ${glow})`;
      ctx.shadowColor = PALETTE.firefly;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = 'rgba(139, 144, 168, 0.35)';
      ctx.fill();
    }
  }
}

function drawText(ctx, text, x, y, size, colour, font, align) {
  ctx.fillStyle = colour;
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawButton(ctx, rect, label) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(239, 233, 216, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  drawText(ctx, label, rect.x + rect.width / 2, rect.y + rect.height / 2 + 1, 19, PALETTE.text, FONT_UI);
}

/** Where the buttons sit, so input can test a click against them. */
export const BUTTONS = {
  begin: { x: 560, y: 560, width: 160, height: 48 },
  again: { x: 560, y: 560, width: 160, height: 48 },
  mute: { x: 1208, y: 16, width: 56, height: 32 },
};

export function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/**
 * Draw one frame. `screen` is title, play, breathe or done; `time` is seconds
 * since the page opened; `state` carries the puzzle, the breathing cue and
 * whether sound is muted.
 */
export function render(ctx, screen, state, time) {
  const { puzzle, breathing, muted } = state;
  const dim = dimLevel(puzzle.settledCount, screen === 'breathe' || screen === 'done');

  ctx.save();
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx, dim, time);

  if (screen === 'title') {
    // The title screen shows the moon whole and waiting, bright and calm.
    for (const wedge of puzzle.wedges) {
      drawWedge(ctx, wedge.home, MOON.radius, PALETTE.moon, false);
    }
    ctx.strokeStyle = PALETTE.moonEdge;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(MOON.x, MOON.y, MOON.radius, 0, TWO_PI);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else {
    drawMoon(ctx, puzzle, dim, time);
    drawFireflies(ctx, puzzle.settledCount, time);
  }

  // The veil: the whole scene dims as the session goes on.
  ctx.fillStyle = `rgba(5, 7, 18, ${dim})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  // Words over the veil.
  if (screen === 'title') {
    drawText(ctx, 'Lullock', 640, 84, 64, PALETTE.text, FONT);
    drawText(ctx, 'a bedtime puzzle that dims you to sleep', 640, 134, 21, PALETTE.muted, FONT);
    drawText(ctx, 'One slow turning piece. Guide it home, and the night will dim', 640, 640, 18, PALETTE.muted, FONT_UI);
    drawText(ctx, 'around you. There is nowhere to hurry to.', 640, 664, 18, PALETTE.muted, FONT_UI);
    drawButton(ctx, BUTTONS.begin, 'Begin');
  } else if (screen === 'play') {
    drawText(ctx, 'Lullock', 640, 52, 30, PALETTE.text, FONT);
    const hint = puzzle.nearHome
      ? 'Nearly home now. Let it settle.'
      : 'Drag slowly, or use the arrow keys. The piece turns on its own.';
    drawText(ctx, hint, 640, 84, 17, PALETTE.muted, FONT_UI);
    drawText(ctx, 'No score. No timer. Nothing to lose.', 640, 690, 15, PALETTE.faint, FONT_UI);
  } else if (screen === 'breathe') {
    const size = breathing.circleSize;
    const radius = 46 + size * 74;
    const glow = 0.35 + size * 0.45;
    ctx.save();
    ctx.globalAlpha = glow;
    ctx.fillStyle = PALETTE.awake;
    ctx.shadowColor = PALETTE.homeGlow;
    ctx.shadowBlur = 40;
    ctx.beginPath();
    ctx.arc(640, 330, radius, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(239, 233, 216, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(640, 330, 120, 0, TWO_PI);
    ctx.stroke();
    drawText(ctx, breathing.label, 640, 330, 26, PALETTE.text, FONT);
    const breathNumber = Math.min(BREATH_COUNT(breathing), 3);
    drawText(ctx, `Breath ${breathNumber} of 3`, 640, 520, 17, PALETTE.muted, FONT_UI);
    drawText(ctx, 'The moon is whole. Let the night finish the work.', 640, 556, 17, PALETTE.muted, FONT_UI);
  } else if (screen === 'done') {
    drawText(ctx, 'Sleep well.', 640, 300, 44, PALETTE.text, FONT);
    drawText(ctx, 'The puzzle is done, the room is dim, and the night is yours.', 640, 356, 18, PALETTE.muted, FONT_UI);
    drawButton(ctx, BUTTONS.again, 'Begin again');
  }

  // A small sound toggle, top right, on every screen.
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, BUTTONS.mute.x, BUTTONS.mute.y, BUTTONS.mute.width, BUTTONS.mute.height, 8);
  ctx.fill();
  drawText(ctx, muted ? 'Muted' : 'Sound', BUTTONS.mute.x + 28, BUTTONS.mute.y + 17, 13, PALETTE.muted, FONT_UI);

  ctx.restore();
}

function BREATH_COUNT(breathing) {
  return breathing.breath + 1;
}
