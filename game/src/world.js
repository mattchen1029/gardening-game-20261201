// Sunpatch Garden — the garden itself: plots, days, seasons, weather,
// seeds, harvests and coins. No drawing here; render.js reads this state.

import {
  CAN_CAPACITY, CROPS, DAYS_PER_SEASON, DRY_WITHER_DAYS, FESTIVAL_GOAL,
  GRID_COLS, GRID_ROWS, RAIN_CHANCE, SEASONS, START_COINS, START_SEEDS,
  TOTAL_DAYS, WEED_CHANCE,
} from './config.js';
import { chance, makeRng } from './random.js';

export function seasonOfDay(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function makePlot() {
  return {
    tilled: false, weed: false, crop: null, // crop: { kind, stage, watered, dryDays }
    watered: false, sparkle: 0,
  };
}

export function newGarden(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(makePlot());
  return {
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    earned: 0, // coins earned from selling, counts toward the festival goal
    canWater: CAN_CAPACITY,
    seeds: { ...START_SEEDS },
    harvest: { radish: 0, carrot: 0, sunflower: 0, pumpkin: 0 },
    plots,
    tool: 'can',
    rainedToday: false,
    message: 'Welcome to Sunpatch Garden! Till a bed, plant a seed, water it.',
    messageAge: 0,
    over: false,
    won: false,
    planted: 0,
    harvested: 0,
  };
}

export function plotAt(garden, col, row) {
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return garden.plots[row * GRID_COLS + col];
}

export function setMessage(garden, text) {
  garden.message = text;
  garden.messageAge = 0;
}

// Apply the selected tool to one plot. Returns true when something happened.
export function useToolOnPlot(garden, plot) {
  if (!plot || garden.over) return false;
  const tool = garden.tool;

  if (tool === 'hoe') {
    if (plot.weed) {
      plot.weed = false;
      setMessage(garden, 'Weed pulled. The bed is clear again.');
      return true;
    }
    if (!plot.tilled && !plot.crop) {
      plot.tilled = true;
      setMessage(garden, 'Bed tilled. Now plant a seed.');
      return true;
    }
    if (plot.crop && plot.crop.stage === -1) {
      plot.crop = null; // clear a withered crop
      setMessage(garden, 'Withered crop cleared.');
      return true;
    }
    setMessage(garden, 'Nothing to hoe here.');
    return false;
  }

  if (tool in CROPS) {
    if (!plot.tilled) { setMessage(garden, 'Till the bed with the hoe first.'); return false; }
    if (plot.weed) { setMessage(garden, 'Pull the weed with the hoe first.'); return false; }
    if (plot.crop) { setMessage(garden, 'Something already grows here.'); return false; }
    if (garden.seeds[tool] <= 0) {
      setMessage(garden, `No ${CROPS[tool].name} seeds left — buy more in the shop.`);
      return false;
    }
    garden.seeds[tool] -= 1;
    plot.crop = { kind: tool, stage: 0, progress: 0, dryDays: 0 };
    plot.watered = false;
    garden.planted += 1;
    setMessage(garden, `${CROPS[tool].name} planted. Water it so it grows!`);
    return true;
  }

  if (tool === 'can') {
    if (garden.canWater <= 0) {
      setMessage(garden, 'The can is empty! Click the well (or press R) to refill.');
      return false;
    }
    if (!plot.crop) { setMessage(garden, 'Water a planted bed — empty soil stays dry.'); return false; }
    if (plot.watered) { setMessage(garden, 'This bed is already watered today.'); return false; }
    garden.canWater -= 1;
    plot.watered = true;
    plot.sparkle = 1;
    setMessage(garden, 'Splish! The bed is watered and happy.');
    return true;
  }

  if (tool === 'basket') {
    if (!plot.crop) { setMessage(garden, 'Nothing to harvest here.'); return false; }
    if (plot.crop.stage === -1) { setMessage(garden, 'It withered. Hoe it away and replant.'); return false; }
    if (plot.crop.stage < 3) {
      setMessage(garden, `${CROPS[plot.crop.kind].name} is still ${['a seed', 'a sprout', 'growing'][plot.crop.stage]} — wait for it to ripen.`);
      return false;
    }
    const kind = plot.crop.kind;
    garden.harvest[kind] += 1;
    garden.harvested += 1;
    plot.crop = null;
    plot.watered = false;
    setMessage(garden, `Harvested a ${CROPS[kind].name}! Sell it from the basket.`);
    return true;
  }
  return false;
}

export function refillCan(garden) {
  if (garden.canWater >= CAN_CAPACITY) {
    setMessage(garden, 'The can is already full.');
    return false;
  }
  garden.canWater = CAN_CAPACITY;
  setMessage(garden, 'Can refilled at the well. Glug glug.');
  return true;
}

export function buySeeds(garden, kind, count) {
  const cost = CROPS[kind].seedCost * count;
  if (garden.coins < cost) {
    setMessage(garden, `Not enough coins for ${count} ${CROPS[kind].name} seeds (${cost}c).`);
    return false;
  }
  garden.coins -= cost;
  garden.seeds[kind] += count;
  setMessage(garden, `Bought ${count} ${CROPS[kind].name} seeds for ${cost} coins.`);
  return true;
}

export function sellPrice(garden, kind, count) {
  const crop = CROPS[kind];
  const bonus = seasonOfDay(garden.day) === crop.favourite ? 2 : 1;
  return crop.sell * bonus * count;
}

export function sellHarvest(garden) {
  let total = 0;
  let kinds = 0;
  for (const kind of Object.keys(CROPS)) {
    const n = garden.harvest[kind];
    if (n > 0) {
      total += sellPrice(garden, kind, n);
      garden.harvest[kind] = 0;
      kinds += 1;
    }
  }
  if (total === 0) {
    setMessage(garden, 'The basket is empty — harvest ripe crops first.');
    return false;
  }
  garden.coins += total;
  garden.earned += total;
  setMessage(garden, `Sold ${kinds} kind${kinds > 1 ? 's' : ''} of produce for ${total} coins!`);
  return true;
}

// End the day: crops grow if watered, weeds sprout, rain may fall.
export function endDay(garden) {
  if (garden.over) return;
  garden.day += 1;
  garden.messageAge = 0;
  if (garden.day > TOTAL_DAYS) {
    garden.over = true;
    garden.won = garden.earned >= FESTIVAL_GOAL;
    setMessage(
      garden,
      garden.won
        ? `Harvest Festival! You earned ${garden.earned} coins — the garden wins!`
        : `Harvest Festival. You earned ${garden.earned} of ${FESTIVAL_GOAL} coins — so close!`,
    );
    return;
  }
  garden.rainedToday = chance(garden.rng, RAIN_CHANCE);
  for (const plot of garden.plots) {
    plot.sparkle = 0;
    if (plot.crop) {
      const crop = plot.crop;
      const wet = plot.watered || garden.rainedToday;
      if (crop.stage === -1) {
        // withered stays withered
      } else if (wet) {
        crop.dryDays = 0;
        // A watered day earns one day of growth; a crop ripens after its
        // own growDays of watered days, so crops pay off on different
        // schedules: radish 2 days, carrot 3, sunflower 4, pumpkin 5.
        crop.progress = Math.min(CROPS[crop.kind].growDays, crop.progress + 1);
        crop.stage = crop.progress >= CROPS[crop.kind].growDays
          ? 3
          : Math.floor((crop.progress / CROPS[crop.kind].growDays) * 3);
      } else {
        crop.dryDays += 1;
        if (crop.dryDays >= DRY_WITHER_DAYS) crop.stage = -1;
      }
      plot.watered = garden.rainedToday;
    } else if (plot.tilled && !plot.weed && chance(garden.rng, WEED_CHANCE)) {
      plot.weed = true;
    }
  }
  if (garden.rainedToday) {
    setMessage(garden, `Day ${garden.day}: rain! Every bed is watered for free.`);
  } else {
    setMessage(garden, `Day ${garden.day} of ${TOTAL_DAYS} — ${SEASONS[seasonOfDay(garden.day)].name}. Water your crops!`);
  }
}
