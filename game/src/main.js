// Sunpatch Garden — bootstrap: build the garden, bind input, run the loop.

import { CANVAS_H, CANVAS_W } from './config.js';
import { newGarden } from './world.js';
import { bindInput } from './input.js';
import { drawGame } from './render.js';
import { applyShot, shotParams } from './shots.js';
import { playWin } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const { shot, seed } = shotParams();
let garden = newGarden(seed);
let phase = 'title';
if (shot) {
  const shotPhase = applyShot(garden, shot);
  if (shotPhase) phase = shotPhase;
}

const ui = {
  phase: () => phase,
  setPhase: (p) => { phase = p; },
  // Reset in place: input handlers close over this same garden object,
  // so replacing its fields (rather than the object) keeps them pointed
  // at the live state.
  reset: () => {
    Object.assign(garden, newGarden((Date.now() % 100000) | 0));
    phase = 'title';
  },
  afterDay: () => {
    if (garden.over) {
      phase = 'over';
      if (garden.won) playWin();
    }
  },
};

const input = bindInput(canvas, garden, ui);

let last = performance.now();
function frame(now) {
  const t = now / 1000;
  garden.messageAge += (now - last) / 1000;
  last = now;
  for (const plot of garden.plots) {
    if (plot.sparkle > 0) plot.sparkle = Math.max(0, plot.sparkle - 0.02);
  }
  drawGame(ctx, garden, input, phase, t);
  requestAnimationFrame(frame);
}

// Draw once immediately, so a headless screenshot catches a finished frame
// even before the first animation tick.
drawGame(ctx, garden, input, phase, 0.5);
requestAnimationFrame(frame);
