// Sunpatch Garden — keyboard and mouse: tool selection, clicking beds,
// the shop, the well and the End Day button.

import { CROPS, TOOLS } from './config.js';
import { buySeeds, endDay, plotAt, refillCan, sellHarvest, setMessage, useToolOnPlot } from './world.js';
import {
  END_DAY_BUTTON, HELP_BUTTON, MUTE_BUTTON, SELL_BUTTON, WELL_RECT,
  buyButtonRect, inRect, plotAtPoint, shopRowRect, toolSlotRect,
} from './layout.js';
import {
  isMuted, playCoin, playDay, playError, playHarvest, playPlant, playTill,
  playWater, toggleMute,
} from './audio.js';

function toolSound(tool, ok) {
  if (!ok) { playError(); return; }
  if (tool === 'hoe') playTill();
  else if (tool === 'can') playWater();
  else if (tool === 'basket') playHarvest();
  else playPlant();
}

export function bindInput(canvas, garden, ui) {
  const input = { mouse: { x: -1, y: -1 }, hover: null, hoverTool: null };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function clickAt(x, y) {
    const phase = ui.phase();
    if (phase === 'title') { ui.setPhase('play'); playDay(); return; }
    if (phase === 'help') { ui.setPhase('play'); return; }
    if (phase === 'over') { ui.reset(); return; }
    if (inRect(x, y, MUTE_BUTTON)) { toggleMute(); return; }
    if (inRect(x, y, HELP_BUTTON)) { ui.setPhase('help'); return; }
    if (inRect(x, y, WELL_RECT)) { if (refillCan(garden)) playWater(); else playError(); return; }
    if (inRect(x, y, END_DAY_BUTTON)) { endDay(garden); playDay(); ui.afterDay(); return; }
    if (inRect(x, y, SELL_BUTTON)) { if (sellHarvest(garden)) playCoin(); else playError(); return; }

    for (let i = 0; i < TOOLS.length; i++) {
      if (inRect(x, y, toolSlotRect(i))) {
        garden.tool = TOOLS[i].id;
        setMessage(garden, `${TOOLS[i].name} in hand — ${TOOLS[i].verb}.`);
        return;
      }
    }
    const kinds = Object.keys(CROPS);
    for (let i = 0; i < kinds.length; i++) {
      const kind = kinds[i];
      if (inRect(x, y, buyButtonRect(i, false))) { if (buySeeds(garden, kind, 1)) playCoin(); else playError(); return; }
      if (inRect(x, y, buyButtonRect(i, true))) { if (buySeeds(garden, kind, 5)) playCoin(); else playError(); return; }
      if (inRect(x, y, shopRowRect(i))) { garden.tool = kind; return; }
    }

    const cell = plotAtPoint(x, y);
    if (cell) {
      const plot = plotAt(garden, cell.col, cell.row);
      const ok = useToolOnPlot(garden, plot);
      toolSound(garden.tool, ok);
    }
  }

  canvas.addEventListener('click', (event) => {
    const p = toGameCoords(event);
    clickAt(p.x, p.y);
  });

  canvas.addEventListener('mousemove', (event) => {
    const p = toGameCoords(event);
    input.mouse = p;
    input.hover = plotAtPoint(p.x, p.y);
  });

  canvas.addEventListener('mouseleave', () => {
    input.mouse = { x: -1, y: -1 };
    input.hover = null;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const phase = ui.phase();
    const tool = TOOLS.find((t) => t.key === event.key);
    if (tool && phase === 'play') {
      garden.tool = tool.id;
      setMessage(garden, `${tool.name} in hand — ${tool.verb}.`);
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (phase === 'title' || phase === 'over') { ui.setPhase('play'); if (phase === 'over') ui.reset(); playDay(); }
      else if (phase === 'help') ui.setPhase('play');
      else { endDay(garden); playDay(); ui.afterDay(); }
      return;
    }
    if (phase !== 'play') return;
    if (event.key === 'r' || event.key === 'R') { if (refillCan(garden)) playWater(); else playError(); }
    if (event.key === 's' || event.key === 'S') { if (sellHarvest(garden)) playCoin(); else playError(); }
    if (event.key === 'h' || event.key === 'H' || event.key === '?') ui.setPhase('help');
    if (event.key === 'm' || event.key === 'M') toggleMute();
    if (event.key === 'Escape') ui.setPhase('help');
  });

  input.isMuted = isMuted;
  return input;
}
