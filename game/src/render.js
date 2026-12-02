// Sunpatch Garden — everything the player sees: the beds, the crops at
// every stage of growth, the gardener with the watering can in hand, the
// seed and harvest inventory, and the season calendar. Canvas 2D only.

import {
  CAN_CAPACITY, CANVAS_H, CANVAS_W, CROPS, DAYS_PER_SEASON, FESTIVAL_GOAL,
  GRID_COLS, GRID_ROWS, SEASONS, STAGE_NAMES, TOOLS, TOTAL_DAYS,
} from './config.js';
import { dayInSeason, seasonOfDay } from './world.js';
import {
  CAL_H, CAL_Y, END_DAY_BUTTON, HELP_BUTTON, MUTE_BUTTON, PANEL_W, PANEL_X,
  SELL_BUTTON, SELL_Y, SHOP_ROW_H, SHOP_Y, TOOLS_Y, TOOL_SLOT_H, TOOL_SLOT_W,
  WELL_RECT, buyButtonRect, plotRect, shopRowRect, toolSlotRect,
} from './layout.js';

const INK = '#3a2a18';
const PANEL = '#fff8e7';
const PANEL_LINE = '#d9b380';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || '600'} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawWateringCan(ctx, x, y, s, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || -0.15);
  ctx.scale(s, s);
  // body
  ctx.fillStyle = '#5b8dd9';
  roundRect(ctx, -16, -12, 32, 26, 7);
  ctx.fill();
  ctx.fillStyle = '#4a76b8';
  ctx.fillRect(-16, 8, 32, 6);
  // spout
  ctx.strokeStyle = '#4a76b8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14, -4);
  ctx.lineTo(30, -14);
  ctx.stroke();
  ctx.fillStyle = '#7fb2e5';
  ctx.beginPath();
  ctx.arc(31, -15, 4, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.strokeStyle = '#3f6ea6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.quadraticCurveTo(-30, -8, -28, 6);
  ctx.stroke();
  ctx.restore();
}

function drawDroplets(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(90,160,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const dy = ((t * 60 + i * 14) % 34);
    const dx = (i - 1) * 10;
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHoeIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(8, 10);
  ctx.stroke();
  ctx.fillStyle = '#9aa0a6';
  ctx.beginPath();
  ctx.moveTo(8, 10);
  ctx.lineTo(18, 16);
  ctx.lineTo(12, 22);
  ctx.lineTo(4, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSeedPacket(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  roundRect(ctx, -10, -13, 20, 26, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(-6, -6, 12, 8);
  ctx.fillStyle = '#3f9e4d';
  ctx.beginPath();
  ctx.ellipse(0, 5, 4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBasketIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#b5763a';
  roundRect(ctx, -14, -4, 28, 16, 4);
  ctx.fill();
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -4, 10, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#ff8c2e';
  ctx.beginPath();
  ctx.arc(-6, -6, 4, 0, Math.PI * 2);
  ctx.arc(5, -7, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawToolIcon(ctx, toolId, x, y, s) {
  if (toolId === 'hoe') drawHoeIcon(ctx, x, y, s);
  else if (toolId === 'can') drawWateringCan(ctx, x, y, s, -0.15);
  else if (toolId === 'basket') drawBasketIcon(ctx, x, y, s);
  else drawSeedPacket(ctx, x, y, s, CROPS[toolId].fruit);
}

function drawPlant(ctx, kind, stage, cx, cy, s, t) {
  const crop = CROPS[kind];
  const sway = Math.sin(t * 1.5 + cx * 0.05) * 2;
  if (stage === -1) {
    // withered: brown and drooping
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx - 6, cy - 12, cx - 12, cy - 6);
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + 6, cy - 10, cx + 12, cy - 4);
    ctx.stroke();
    text(ctx, '✕', cx, cy - 14, 14, '#7a5a2a', '700', 'center');
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = '#5a3a22';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  // stem + leaves
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.quadraticCurveTo(cx + sway, cy - 14 * stage * 0.6, cx + sway, cy - 18 * stage * 0.6);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * 9, cy - 10 - stage * 4, 8 + stage * 2, 4 + stage, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 1) return;
  // fruit / flower
  const fy = cy - 20 * stage * 0.6;
  if (kind === 'sunflower') {
    ctx.fillStyle = '#ffcf3d';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + sway + Math.cos(a) * 11, fy + Math.sin(a) * 11, 6, 3.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6b4a1f';
    ctx.beginPath();
    ctx.arc(cx + sway, fy, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    const r = kind === 'pumpkin' ? 12 : 8;
    ctx.arc(cx + sway, fy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(cx + sway - 3, fy - 3, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    ctx.fillStyle = '#fff2a8';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', cx - 16, cy - 30);
    ctx.fillText('✦', cx + 16, cy - 24);
  }
}

function drawPlot(ctx, garden, col, row, t, hover) {
  const r = plotRect(col, row);
  const plot = garden.plots[row * GRID_COLS + col];
  const isHover = hover && hover.col === col && hover.row === row;
  // soil
  ctx.fillStyle = plot.tilled ? (plot.watered ? '#5d3a1e' : '#7a4e28') : '#5f9e46';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  if (!plot.tilled) {
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (!plot.tilled) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(r.x + 20 + i * 26, r.y + 24 + (i % 2) * 40, 7, 3, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + (r.h / 4) * i);
      ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * i);
      ctx.stroke();
    }
  }
  if (plot.weed) {
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 3;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(r.x + r.w / 2 + dx, r.y + r.h - 14);
      ctx.quadraticCurveTo(r.x + r.w / 2 + dx - 6, r.y + r.h - 34, r.x + r.w / 2 + dx - 10, r.y + r.h - 44);
      ctx.stroke();
    }
    text(ctx, 'weed!', r.x + r.w / 2, r.y + 14, 11, '#e8f5d8', '700', 'center');
  }
  if (plot.crop) {
    drawPlant(ctx, plot.crop.kind, plot.crop.stage, r.x + r.w / 2, r.y + r.h - 12, 1, t);
    if (plot.crop.stage === 3) {
      text(ctx, 'READY', r.x + r.w / 2, r.y + 13, 11, '#ffe082', '800', 'center');
    } else if (plot.crop.stage === -1) {
      text(ctx, 'WITHERED', r.x + r.w / 2, r.y + 13, 10, '#d7b98a', '800', 'center');
    } else {
      text(ctx, STAGE_NAMES[plot.crop.stage], r.x + r.w / 2, r.y + 13, 10, 'rgba(255,255,255,0.85)', '700', 'center');
    }
  }
  if (plot.watered && plot.crop) {
    ctx.fillStyle = 'rgba(120,190,255,0.5)';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 14, r.y + 14, 4, 0, Math.PI * 2);
    ctx.arc(r.x + r.w - 24, r.y + 20, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (plot.sparkle > 0) drawDroplets(ctx, r.x + r.w / 2, r.y + 8, t);
  if (isHover) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 10);
    ctx.stroke();
  }
}

function drawCalendar(ctx, garden) {
  const x0 = 36;
  const cellW = 54;
  const cellH = CAL_H;
  text(ctx, 'SEASON', x0, CAL_Y + cellH / 2 - 14, 11, '#7a5a2a', '800', 'left');
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const s = seasonOfDay(d);
    const x = x0 + 78 + (d - 1) * cellW;
    const today = d === garden.day;
    ctx.fillStyle = SEASONS[s].color;
    roundRect(ctx, x, CAL_Y, cellW - 4, cellH, 6);
    ctx.fill();
    if (today) {
      ctx.strokeStyle = '#3a2a18';
      ctx.lineWidth = 3;
      roundRect(ctx, x, CAL_Y, cellW - 4, cellH, 6);
      ctx.stroke();
    }
    if (d === TOTAL_DAYS) {
      text(ctx, '🎉', x + (cellW - 4) / 2, CAL_Y + cellH / 2 - 8, 13, INK, '700', 'center');
    }
    text(ctx, String(d), x + (cellW - 4) / 2, CAL_Y + cellH / 2 + (d === TOTAL_DAYS ? 8 : 0), 12, INK, today ? '800' : '600', 'center');
  }
  let sx = x0 + 78;
  for (let s = 0; s < SEASONS.length; s++) {
    text(ctx, SEASONS[s].name, sx + (DAYS_PER_SEASON * cellW) / 2 - 27, CAL_Y + cellH + 12, 11, SEASONS[s].dark, '800', 'center');
    sx += DAYS_PER_SEASON * cellW;
  }
}

function drawTopBar(ctx, garden) {
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(0, 0, CANVAS_W, 60);
  ctx.fillStyle = '#e8c98a';
  ctx.fillRect(0, 60, CANVAS_W, 3);
  text(ctx, '☀ Sunpatch Garden', 24, 31, 26, '#5a3a12', '800');
  const season = SEASONS[seasonOfDay(garden.day)];
  text(ctx, `Day ${garden.day} / ${TOTAL_DAYS}  •  ${season.name} ${dayInSeason(garden.day)}`, 330, 31, 18, season.dark, '700');
  text(ctx, `🪙 ${garden.coins} coins`, 700, 31, 20, '#8a6d00', '800');
  // festival goal progress
  const gw = 180;
  const gx = 880;
  ctx.fillStyle = '#e0d0b0';
  roundRect(ctx, gx, 20, gw, 20, 10);
  ctx.fill();
  ctx.fillStyle = '#ffb703';
  const frac = Math.min(1, garden.earned / FESTIVAL_GOAL);
  if (frac > 0) {
    roundRect(ctx, gx, 20, gw * frac, 20, 10);
    ctx.fill();
  }
  text(ctx, `Festival ${garden.earned}/${FESTIVAL_GOAL}`, gx + gw / 2, 30, 12, INK, '700', 'center');
}

function drawPanel(ctx, garden, input) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, PANEL_X, 150, PANEL_W, 426, 14);
  ctx.fill();
  ctx.strokeStyle = PANEL_LINE;
  ctx.lineWidth = 2;
  roundRect(ctx, PANEL_X, 150, PANEL_W, 426, 14);
  ctx.stroke();

  text(ctx, 'TOOLS  (keys 1–7)', PANEL_X + 12, TOOLS_Y - 12, 13, '#7a5a2a', '800');
  for (let i = 0; i < TOOLS.length; i++) {
    const r = toolSlotRect(i);
    const selected = garden.tool === TOOLS[i].id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#f3e2c2';
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8a100' : '#d9b380';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.stroke();
    drawToolIcon(ctx, TOOLS[i].id, r.x + r.w / 2, r.y + r.h / 2 - 4, 0.9);
    text(ctx, TOOLS[i].key, r.x + 6, r.y + 10, 10, '#8a6d3a', '700');
  }
  const tool = TOOLS.find((t) => t.id === garden.tool);
  text(ctx, `${tool.name} — ${tool.verb}`, PANEL_X + 12, TOOLS_Y + TOOL_SLOT_H + 18, 13, INK, '700');
  if (garden.tool === 'can') {
    text(ctx, `💧 Water left: ${garden.canWater}/${CAN_CAPACITY}  (R or well refills)`, PANEL_X + 12, TOOLS_Y + TOOL_SLOT_H + 36, 12, '#2a6db0', '700');
  }

  text(ctx, 'SEED SHOP  (click a row to hold it)', PANEL_X + 12, SHOP_Y - 12, 13, '#7a5a2a', '800');
  const kinds = Object.keys(CROPS);
  kinds.forEach((kind, i) => {
    const row = shopRowRect(i);
    const crop = CROPS[kind];
    const fav = seasonOfDay(garden.day) === crop.favourite;
    ctx.fillStyle = i % 2 ? '#fbf0d3' : '#fff8e7';
    roundRect(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    drawSeedPacket(ctx, row.x + 20, row.y + row.h / 2, 0.85, crop.fruit);
    text(ctx, crop.name, row.x + 38, row.y + row.h / 2 - 7, 14, INK, '700');
    text(ctx, `${crop.sell}c${fav ? ' ×2★' : ''} · ${crop.growDays}d`, row.x + 38, row.y + row.h / 2 + 11, 11, '#7a5a2a', '600');
    text(ctx, `own ${garden.seeds[kind]}`, row.x + 165, row.y + row.h / 2, 12, INK, '700');
    for (const big of [false, true]) {
      const b = buyButtonRect(i, big);
      ctx.fillStyle = '#7fb069';
      roundRect(ctx, b.x, b.y, b.w, b.h, 6);
      ctx.fill();
      text(ctx, big ? `+5 ${crop.seedCost * 5}c` : `+1 ${crop.seedCost}c`, b.x + b.w / 2, b.y + b.h / 2, 11, '#fff', '700', 'center');
    }
  });

  text(ctx, 'HARVEST BASKET', PANEL_X + 12, SELL_Y - 12, 13, '#7a5a2a', '800');
  drawBasketIcon(ctx, PANEL_X + 30, SELL_Y + 22, 1.1);
  const anyHarvest = kinds.some((kind) => garden.harvest[kind] > 0);
  if (!anyHarvest) {
    text(ctx, 'empty — harvest ripe crops!', PANEL_X + 62, SELL_Y + 12, 12, '#b09a7a', '600');
  } else {
    kinds.forEach((kind, idx) => {
      const n = garden.harvest[kind];
      const cx = PANEL_X + 62 + (idx % 2) * 150;
      const cy = SELL_Y + 8 + Math.floor(idx / 2) * 20;
      text(ctx, `${CROPS[kind].name} ×${n}`, cx, cy, 13, n > 0 ? INK : '#b09a7a', '700');
    });
  }
  ctx.fillStyle = '#e8a100';
  roundRect(ctx, SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h, 8);
  ctx.fill();
  text(ctx, 'SELL ALL  💰', SELL_BUTTON.x + SELL_BUTTON.w / 2, SELL_BUTTON.y + SELL_BUTTON.h / 2, 14, '#fff', '800', 'center');
  text(ctx, '★ = double price in its favourite season', PANEL_X + 12, SELL_Y + 88, 11, '#7a5a2a', '600');
}

function drawGardener(ctx, garden, t) {
  const x = 150;
  const y = 690;
  // gardener: straw hat, green apron
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.ellipse(x, y - 52, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b93a';
  ctx.beginPath();
  ctx.arc(x, y - 56, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffdbac';
  ctx.beginPath();
  ctx.arc(x, y - 38, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.arc(x - 5, y - 40, 2, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 40, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 33, 5, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = '#4d8a35';
  roundRect(ctx, x - 18, y - 24, 36, 44, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x - 16, y + 20, 12, 18);
  ctx.fillRect(x + 4, y + 20, 12, 18);
  // the tool in hand
  const hx = x + 42;
  const hy = y - 8;
  if (garden.tool === 'can') drawWateringCan(ctx, hx, hy, 1.15, -0.35 + Math.sin(t * 2) * 0.05);
  else if (garden.tool === 'hoe') drawHoeIcon(ctx, hx, hy, 1.4);
  else if (garden.tool === 'basket') drawBasketIcon(ctx, hx, hy, 1.2);
  else drawSeedPacket(ctx, hx, hy, 1.2, CROPS[garden.tool].fruit);
  text(ctx, 'Your gardener — the tool in hand', x - 60, y + 56, 12, '#5a4a30', '600');
}

function drawWell(ctx, garden) {
  const r = WELL_RECT;
  ctx.fillStyle = '#9a7b52';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = '#5a9bd4';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2, r.y + 58, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2 - 10, r.y + 54, 12, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(r.x + 12, r.y + 50);
  ctx.lineTo(r.x + 12, r.y + 6);
  ctx.moveTo(r.x + r.w - 12, r.y + 50);
  ctx.lineTo(r.x + r.w - 12, r.y + 6);
  ctx.stroke();
  ctx.fillStyle = '#a34d2d';
  ctx.beginPath();
  ctx.moveTo(r.x, r.y + 8);
  ctx.lineTo(r.x + r.w / 2, r.y - 16);
  ctx.lineTo(r.x + r.w, r.y + 8);
  ctx.closePath();
  ctx.fill();
  text(ctx, 'WELL — click to refill can', r.x + r.w / 2, r.y + r.h + 14, 12, '#5a4a30', '700', 'center');
}

function drawBottomStrip(ctx, garden, t) {
  ctx.fillStyle = 'rgba(255,248,231,0.9)';
  ctx.fillRect(0, 580, CANVAS_W, CANVAS_H - 580);
  ctx.fillStyle = '#e8c98a';
  ctx.fillRect(0, 580, CANVAS_W, 3);
  drawGardener(ctx, garden, t);
  drawWell(ctx, garden);
  // message bubble
  ctx.fillStyle = '#fff';
  roundRect(ctx, 330, 620, 460, 70, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9b380';
  ctx.lineWidth = 2;
  roundRect(ctx, 330, 620, 460, 70, 12);
  ctx.stroke();
  text(ctx, garden.message, 348, 655, 15, INK, '600');
  const hints = 'Click a bed to use the tool  •  1–7 tools  •  Space: end day  •  R refill  •  S sell';
  text(ctx, hints, 348, 678, 11, '#8a7a5a', '600');
  // End Day button
  const b = END_DAY_BUTTON;
  ctx.fillStyle = garden.over ? '#b0a890' : '#e07840';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, garden.over ? 'FESTIVAL OVER' : 'END DAY  ⏰', b.x + b.w / 2, b.y + b.h / 2 - 8, 18, '#fff', '800', 'center');
  text(ctx, garden.over ? '' : 'Space', b.x + b.w / 2, b.y + b.h / 2 + 16, 12, 'rgba(255,255,255,0.8)', '600', 'center');
}

function drawBackground(ctx, garden) {
  const season = SEASONS[seasonOfDay(garden.day)];
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.45, '#cfe8a8');
  grad.addColorStop(1, '#8fce6e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // sun
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(1180, 120, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,176,0.4)';
  ctx.beginPath();
  ctx.arc(1180, 120, 48, 0, Math.PI * 2);
  ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [cx, cy, s] of [[220, 90, 1], [520, 70, 0.7], [900, 100, 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26 * s, cy + 4, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // grass
  ctx.fillStyle = '#79c25a';
  ctx.fillRect(0, 140, CANVAS_W, CANVAS_H - 140);
  // fence behind the beds
  ctx.strokeStyle = '#a97c50';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(24, 566);
  ctx.lineTo(828, 566);
  ctx.stroke();
  for (let x = 40; x <= 820; x += 52) {
    ctx.beginPath();
    ctx.moveTo(x, 548);
    ctx.lineTo(x, 578);
    ctx.stroke();
  }
}

function drawTitle(ctx, garden, t) {
  ctx.fillStyle = 'rgba(40,30,10,0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 290, 180, 700, 420, 20);
  ctx.fill();
  ctx.strokeStyle = '#e8a100';
  ctx.lineWidth = 4;
  roundRect(ctx, 290, 180, 700, 420, 20);
  ctx.stroke();
  text(ctx, '☀ Sunpatch Garden', 640, 250, 46, '#5a3a12', '800', 'center');
  text(ctx, 'A little garden, a whole season of choices.', 640, 300, 19, '#7a5a2a', '600', 'center');
  text(ctx, 'Till beds • Plant seeds • Water daily • Harvest ripe crops', 640, 340, 17, INK, '700', 'center');
  text(ctx, 'Sell at the market and earn 400 coins before the', 640, 372, 16, '#7a5a2a', '600', 'center');
  text(ctx, 'Harvest Festival on Day 21. Crops pay double in', 640, 396, 16, '#7a5a2a', '600', 'center');
  text(ctx, 'their favourite season — plant with the calendar in mind!', 640, 420, 16, '#7a5a2a', '600', 'center');
  const pulse = 0.75 + Math.sin(t * 3) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, '▶  Click anywhere to start  (or press Space)', 640, 500, 22, '#e07840', '800', 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'Mouse + keyboard  •  1–7 tools  •  Space ends the day', 640, 545, 14, '#8a7a5a', '600', 'center');
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(40,30,10,0.5)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 330, 140, 620, 520, 20);
  ctx.fill();
  ctx.strokeStyle = '#e8a100';
  ctx.lineWidth = 3;
  roundRect(ctx, 330, 140, 620, 520, 20);
  ctx.stroke();
  text(ctx, 'How to play', 640, 185, 30, '#5a3a12', '800', 'center');
  const lines = [
    ['Hoe (1)', 'Till an empty grass bed so it can be planted.'],
    ['Seeds (2–5)', 'Click a seed, then a tilled bed. Seeds cost coins.'],
    ['Watering can (6)', 'Water planted beds every day or crops stall.'],
    ['Basket (7)', 'Harvest ripe crops, then SELL ALL for coins.'],
    ['Well / R', 'Refill the can — it holds 8 waters.'],
    ['Space', 'End the day. Rain waters everything for free.'],
    ['Weeds', 'They sprout overnight on empty beds — hoe them.'],
    ['Withering', 'A crop unwatered 2 days in a row withers.'],
    ['Seasons', 'Crops sell for DOUBLE in their favourite season.'],
    ['Goal', 'Earn 400 coins by the Harvest Festival, Day 21.'],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, 370, 225 + i * 36, 15, '#5a3a12', '800');
    text(ctx, v, 520, 225 + i * 36, 15, INK, '600');
  });
  text(ctx, 'Click anywhere to go back to the garden', 640, 620, 15, '#e07840', '700', 'center');
}

function drawGameOver(ctx, garden) {
  ctx.fillStyle = 'rgba(40,30,10,0.5)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 340, 220, 600, 330, 20);
  ctx.fill();
  ctx.strokeStyle = garden.won ? '#e8a100' : '#b0a890';
  ctx.lineWidth = 4;
  roundRect(ctx, 340, 220, 600, 330, 20);
  ctx.stroke();
  text(ctx, garden.won ? '🎉 Harvest Festival — You Win!' : '🌾 Harvest Festival', 640, 285, 34, '#5a3a12', '800', 'center');
  text(ctx, `You earned ${garden.earned} coins in ${TOTAL_DAYS} days`, 640, 335, 19, INK, '700', 'center');
  text(ctx, `Planted ${garden.planted} seeds • Harvested ${garden.harvested} crops`, 640, 368, 17, '#7a5a2a', '600', 'center');
  text(ctx, garden.won
    ? 'The festival crowd cheers for Sunpatch Garden!'
    : `The goal was ${FESTIVAL_GOAL} coins — plant earlier, water daily!`, 640, 400, 16, '#7a5a2a', '600', 'center');
  text(ctx, '▶  Click anywhere to play again', 640, 480, 20, '#e07840', '800', 'center');
}

export function drawGame(ctx, garden, input, phase, t) {
  drawBackground(ctx, garden);
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      drawPlot(ctx, garden, col, row, t, phase === 'play' ? input.hover : null);
    }
  }
  drawCalendar(ctx, garden);
  drawTopBar(ctx, garden);
  drawPanel(ctx, garden, input);
  drawBottomStrip(ctx, garden, t);
  // mute / help buttons
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h, 8);
  ctx.fill();
  text(ctx, input.isMuted() ? '🔇' : '🔊', MUTE_BUTTON.x + 29, MUTE_BUTTON.y + 16, 15, INK, '700', 'center');
  roundRect(ctx, HELP_BUTTON.x, HELP_BUTTON.y, HELP_BUTTON.w, HELP_BUTTON.h, 8);
  ctx.fill();
  text(ctx, '?', HELP_BUTTON.x + 29, HELP_BUTTON.y + 16, 16, INK, '800', 'center');
  // the watering can follows the hand (mouse) when it is the active tool
  if (phase === 'play' && garden.tool === 'can' && input.mouse.x >= 0) {
    drawWateringCan(ctx, input.mouse.x + 14, input.mouse.y - 6, 0.9, -0.35);
    if (input.hover) drawDroplets(ctx, input.mouse.x + 34, input.mouse.y + 2, t);
  }
  if (phase === 'title') drawTitle(ctx, garden, t);
  if (phase === 'help') drawHelp(ctx);
  if (phase === 'over') drawGameOver(ctx, garden);
}
