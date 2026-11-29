# Lullock — a bedtime puzzle that dims you to sleep

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/TonyWanders/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/TonyWanders/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

An original, playable web app for desktop Chrome. One slow rotating puzzle:
guide the turning piece home, piece by piece. With every piece that settles
the scene dims a little and the hum quiets a little, until the moon is whole
and the session closes on a short breathing cue — three slow breaths, then
"Sleep well." No score, no timer, no fail state, no fast action.

## How to open it

Serve the `game/` folder with any static server and open `index.html` in
desktop Chrome. No install, no network: every file it loads lives under
`game/`, and all sound is synthesized in the browser.

```sh
node serve.ts
# then open http://localhost:8080
```

Or with Python:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

## How to play

- Press **Begin** (sound starts on that first click).
- Drag slowly, or use the **←** and **→** arrow keys, to guide the turning
  piece into its glowing home slot. The piece turns on its own, gently.
- When a piece settles you hear a soft chime, a firefly lights, and the
  night dims and quiets a step.
- When all eight pieces are home, follow the breathing circle: breathe in
  as it grows, breathe out as it shrinks, three times.
- **M** or the Sound button mutes. **Begin again** starts a new night.

## Files

- `game/index.html` — the page; `game/src/` holds the app in small files
  with one job each: `config.js` (tuning and colours), `puzzle.js` (the
  turning pieces), `render.js` (everything drawn), `audio.js` (the
  synthesized hum, chime and breath swell), `breathe.js` (the closing cue),
  `shots.js` (the three staged screenshot scenes), `main.js` (the loop and
  input).
- `screenshots/` — three real renders of the app: the bright beginning, the
  dimmed middle, and the breathing cue.
- `main.ts` — the hand-in program: it copies `game/` and `screenshots/` to
  the output and writes `dossier.json`.
- `serve.ts` — a tiny static server for playing locally.

## Entry

Built for the make.fun bounty "Lullock: the bedtime puzzle that dims you to
sleep" (https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
