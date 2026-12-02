// Sunpatch Garden — game configuration: crops, seasons, prices, layout.
// Every number the garden runs on lives here, so tuning never touches logic.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Garden grid: 6 columns x 4 rows of beds.
export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const PLOT_W = 118;
export const PLOT_H = 92;
export const GRID_X = 36;
export const GRID_Y = 150;
export const GRID_GAP = 12;

// The season calendar: 3 seasons, 7 days each, then the Harvest Festival.
export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { name: 'Spring', color: '#8fce6e', dark: '#4d8a35', sky: '#bfe8ff' },
  { name: 'Summer', color: '#ffd94d', dark: '#b8860b', sky: '#aee3ff' },
  { name: 'Autumn', color: '#ff9d4d', dark: '#a35a12', sky: '#ffe0b8' },
];
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS.length; // 21
export const FESTIVAL_GOAL = 400; // coins earned by the end of day 21 to win

// Tools the player can hold. Keys 1-7 select them.
export const TOOLS = [
  { id: 'hoe', key: '1', name: 'Hoe', verb: 'Till soil' },
  { id: 'radish', key: '2', name: 'Radish seeds', verb: 'Plant radish' },
  { id: 'carrot', key: '3', name: 'Carrot seeds', verb: 'Plant carrot' },
  { id: 'sunflower', key: '4', name: 'Sunflower seeds', verb: 'Plant sunflower' },
  { id: 'pumpkin', key: '5', name: 'Pumpkin seeds', verb: 'Plant pumpkin' },
  { id: 'can', key: '6', name: 'Watering can', verb: 'Water a bed' },
  { id: 'basket', key: '7', name: 'Harvest basket', verb: 'Harvest ripe crops' },
];

// Crops: days to grow (when watered daily), seed cost, sell price,
// favourite season (double sell price when harvested in it).
export const CROPS = {
  radish: {
    name: 'Radish', seedCost: 2, sell: 6, growDays: 2, favourite: 0,
    leaf: '#3f9e4d', fruit: '#e2455a', desc: 'Fast and cheap. Loves Spring.',
  },
  carrot: {
    name: 'Carrot', seedCost: 3, sell: 10, growDays: 3, favourite: 1,
    leaf: '#4da34d', fruit: '#ff8c2e', desc: 'Steady earner. Loves Summer.',
  },
  sunflower: {
    name: 'Sunflower', seedCost: 5, sell: 16, growDays: 4, favourite: 1,
    leaf: '#4d8a35', fruit: '#ffcf3d', desc: 'Tall and sunny. Loves Summer.',
  },
  pumpkin: {
    name: 'Pumpkin', seedCost: 8, sell: 24, growDays: 5, favourite: 2,
    leaf: '#3e7d32', fruit: '#ff7a1a', desc: 'Slow but rich. Loves Autumn.',
  },
};

export const CAN_CAPACITY = 8; // waters per full can
export const START_COINS = 30;
export const START_SEEDS = { radish: 6, carrot: 4, sunflower: 2, pumpkin: 1 };
export const RAIN_CHANCE = 0.25; // chance a new day opens with rain
export const WEED_CHANCE = 0.3; // chance a weed sprouts on an empty tilled bed overnight
export const DRY_WITHER_DAYS = 2; // unwatered days in a row before a crop withers

// Growth stages shown on a plot: 0 seed, 1 sprout, 2 growing, 3 ripe.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Ripe'];
