// Sunpatch Garden — screenshot presets: ?shot=start|play|end&seed=N builds
// one fixed garden state, so a screenshot is a real render of the game
// at its best and most complete. The game always draws on load, so a
// headless browser shot catches the finished frame.

import { CROPS } from './config.js';
import { plotAt } from './world.js';

function plantAt(garden, col, row, kind, stage, watered) {
  const plot = plotAt(garden, col, row);
  if (!plot) return;
  plot.tilled = true;
  // progress consistent with the shown stage, so the next watered day
  // grows it exactly as live play would.
  const g = CROPS[kind].growDays;
  const progress = stage >= 3 ? g : Math.ceil((stage * g) / 3);
  plot.crop = { kind, stage, progress, dryDays: 0 };
  plot.watered = !!watered;
}

function tillAt(garden, col, row) {
  const plot = plotAt(garden, col, row);
  if (plot) plot.tilled = true;
}

export function shotParams() {
  const q = new URLSearchParams(window.location.search);
  return {
    shot: q.get('shot') || '',
    seed: Number(q.get('seed') || '7'),
  };
}

// Fill the garden for one named shot. Returns the phase to start in.
export function applyShot(garden, shot) {
  if (shot === 'start') {
    // Day 1, Spring: fresh beds, first seeds in the ground, can in hand.
    garden.tool = 'can';
    tillAt(garden, 0, 0); tillAt(garden, 1, 0); tillAt(garden, 2, 0); tillAt(garden, 3, 0);
    tillAt(garden, 0, 1); tillAt(garden, 1, 1); tillAt(garden, 2, 1);
    tillAt(garden, 0, 2); tillAt(garden, 1, 2); tillAt(garden, 2, 2);
    plantAt(garden, 0, 0, 'radish', 0, false);
    plantAt(garden, 1, 0, 'radish', 1, true);
    plantAt(garden, 2, 0, 'carrot', 1, true);
    plantAt(garden, 0, 1, 'sunflower', 1, true);
    plantAt(garden, 1, 1, 'radish', 0, false);
    garden.message = 'Day 1 — Spring! Till a bed, plant a seed, water it.';
    return 'play';
  }
  if (shot === 'play') {
    // Day 9, Summer: beds full of crops at every stage, basket filling up.
    garden.day = 9;
    garden.coins = 128;
    garden.earned = 150;
    garden.tool = 'can';
    garden.seeds = { radish: 4, carrot: 3, sunflower: 2, pumpkin: 1 };
    garden.harvest = { radish: 3, carrot: 2, sunflower: 0, pumpkin: 0 };
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) tillAt(garden, col, row);
    }
    plantAt(garden, 0, 0, 'radish', 3, true);
    plantAt(garden, 1, 0, 'radish', 2, true);
    plantAt(garden, 2, 0, 'carrot', 3, true);
    plantAt(garden, 3, 0, 'carrot', 1, false);
    plantAt(garden, 4, 0, 'sunflower', 2, true);
    plantAt(garden, 5, 0, 'sunflower', 3, true);
    plantAt(garden, 0, 1, 'pumpkin', 2, true);
    plantAt(garden, 1, 1, 'pumpkin', 1, false);
    plantAt(garden, 2, 1, 'radish', 3, true);
    plantAt(garden, 3, 1, 'carrot', 2, true);
    plantAt(garden, 4, 1, 'sunflower', 1, true);
    plantAt(garden, 5, 1, 'radish', 0, false);
    plantAt(garden, 0, 2, 'carrot', 3, true);
    plantAt(garden, 1, 2, 'pumpkin', 3, true);
    plantAt(garden, 2, 2, 'sunflower', 2, true);
    plantAt(garden, 3, 2, 'radish', 2, false);
    plantAt(garden, 0, 3, 'pumpkin', 2, true);
    plantAt(garden, 1, 3, 'sunflower', 3, true);
    const weed = plotAt(garden, 5, 3);
    if (weed) weed.weed = true;
    garden.canWater = 5;
    garden.message = 'Day 9 — Summer! Sunflowers love this season (double price ★).';
    return 'play';
  }
  if (shot === 'end') {
    // Day 21, Autumn: the Harvest Festival, ripe pumpkins, a full basket.
    garden.day = 21;
    garden.coins = 382;
    garden.earned = 390;
    garden.tool = 'basket';
    garden.seeds = { radish: 2, carrot: 1, sunflower: 0, pumpkin: 0 };
    garden.harvest = { radish: 4, carrot: 5, sunflower: 4, pumpkin: 6 };
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) tillAt(garden, col, row);
    }
    plantAt(garden, 0, 0, 'pumpkin', 3, true);
    plantAt(garden, 1, 0, 'pumpkin', 3, true);
    plantAt(garden, 2, 0, 'sunflower', 3, true);
    plantAt(garden, 3, 0, 'pumpkin', 2, true);
    plantAt(garden, 4, 0, 'carrot', 3, true);
    plantAt(garden, 5, 0, 'radish', 3, true);
    plantAt(garden, 0, 1, 'pumpkin', 3, true);
    plantAt(garden, 1, 1, 'sunflower', 3, true);
    plantAt(garden, 2, 1, 'carrot', 2, true);
    plantAt(garden, 0, 2, 'pumpkin', 3, true);
    plantAt(garden, 1, 2, 'radish', 1, false);
    garden.canWater = 8;
    garden.message = 'Day 21 — Harvest Festival! Sell the basket and win!';
    return 'play';
  }
  return null;
}

export { CROPS };
