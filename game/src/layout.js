// Sunpatch Garden — where every clickable thing on screen lives.
// input.js hit-tests against these rects; render.js draws them.

import { GRID_COLS, GRID_GAP, GRID_ROWS, GRID_X, GRID_Y, PLOT_H, PLOT_W } from './config.js';

export const PANEL_X = 848;
export const PANEL_W = 396;
export const CAL_Y = 70;
export const CAL_H = 34;

export function plotRect(col, row) {
  return {
    x: GRID_X + col * (PLOT_W + GRID_GAP),
    y: GRID_Y + row * (PLOT_H + GRID_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(x, y) {
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const r = plotRect(col, row);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { col, row };
    }
  }
  return null;
}

// Right panel sections (panel x 848..1244, garden area y 150..566).
export const TOOLS_Y = 176;
export const TOOL_SLOT_W = 52;
export const TOOL_SLOT_H = 52;

export function toolSlotRect(i) {
  return { x: PANEL_X + 8 + i * (TOOL_SLOT_W + 4), y: TOOLS_Y, w: TOOL_SLOT_W, h: TOOL_SLOT_H };
}

export const SHOP_Y = 290;
export const SHOP_ROW_H = 42;

export function shopRowRect(i) {
  return { x: PANEL_X + 8, y: SHOP_Y + i * SHOP_ROW_H, w: PANEL_W - 16, h: SHOP_ROW_H - 6 };
}

export function buyButtonRect(i, big) {
  const row = shopRowRect(i);
  return big
    ? { x: row.x + row.w - 52, y: row.y + 6, w: 48, h: 26 }
    : { x: row.x + row.w - 106, y: row.y + 6, w: 48, h: 26 };
}

export const SELL_Y = 472;
export const SELL_BUTTON = { x: PANEL_X + 8, y: SELL_Y + 46, w: 150, h: 34 };

// Bottom strip (y 580..780): gardener, well, end-day button.
export const WELL_RECT = { x: 820, y: 640, w: 130, h: 110 };
export const END_DAY_BUTTON = { x: 1060, y: 660, w: 180, h: 64 };
export const HELP_BUTTON = { x: 1210, y: 12, w: 58, h: 30 };
export const MUTE_BUTTON = { x: 1144, y: 12, w: 58, h: 30 };

export function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
