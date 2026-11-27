// Gobble's Great Escape — tuning, stages and the autumn palette.
// One job: every number the game balances on lives here, so tuning never
// means hunting through the update loop.

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;
export const GROUND_Y = 452;
export const TURKEY_X = 190;
export const ESCAPE_DISTANCE_M = 2000;
export const START_LIVES = 3;

export const PALETTE = {
  skyFarmyard: ['#ffd9a0', '#ffb347', '#f4845f'],
  skyBarn: ['#e8a56b', '#c97b4a', '#8a4b2d'],
  skyKitchen: ['#f7e3c3', '#e8b06a', '#b56b3a'],
  groundFarmyard: '#8a5a2b',
  groundBarn: '#6b4423',
  groundKitchen: '#c98f5f',
  turkeyBrown: '#8b5a2b',
  turkeyDark: '#6b4423',
  featherRed: '#c0392b',
  featherOrange: '#e67e22',
  featherGold: '#f1c40f',
  farmerOveralls: '#3a6ea5',
  farmerShirt: '#c0392b',
  ovenSteel: '#7f8c8d',
  ovenGlow: '#ff6b35',
  knifeSteel: '#dfe6e9',
  hayGold: '#e6b800',
  cornYellow: '#f9d423',
  hudCream: '#fff3d6',
  hudInk: '#4a2c14',
};

export const PHYSICS = {
  gravity: 2400,
  jumpVelocity: -880,
  doubleJumpVelocity: -760,
  runBobHz: 9,
  baseSpeed: 260,
  maxSpeed: 470,
  speedPerMetre: 0.09,
  farmerBaseGap: 150,
  farmerCatchGap: 26,
  farmerSurge: 46,
  farmerSearchPause: 1.1,
  invulnerableSeconds: 1.6,
  knockbackPx: 60,
};

// Stages the turkey runs through. Distance in metres; each stage swaps the
// backdrop, the palette and the hazard mix, and raises the spawn pressure.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    fromM: 0,
    toM: 600,
    sky: PALETTE.skyFarmyard,
    ground: PALETTE.groundFarmyard,
    spawnEveryS: [1.15, 0.8],
    hazardMix: { knife: 0.35, oven: 0.25, fence: 0.2, corn: 0.2 },
    caption: 'Dawn on the farm — run, Gobble, run!',
  },
  {
    id: 'barn',
    name: 'THE BARN',
    fromM: 600,
    toM: 1400,
    sky: PALETTE.skyBarn,
    ground: PALETTE.groundBarn,
    spawnEveryS: [0.95, 0.62],
    hazardMix: { knife: 0.4, oven: 0.3, fence: 0.25, corn: 0.15 },
    caption: 'Through the barn — the farmer is gaining!',
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    fromM: 1400,
    toM: ESCAPE_DISTANCE_M,
    sky: PALETTE.skyKitchen,
    ground: PALETTE.groundKitchen,
    spawnEveryS: [0.8, 0.5],
    hazardMix: { knife: 0.45, oven: 0.4, fence: 0.15, corn: 0.1 },
    caption: 'The kitchen! The feast table is just ahead!',
  },
];

export function stageForDistance(distanceM) {
  for (const stage of STAGES) {
    if (distanceM >= stage.fromM && distanceM < stage.toM) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function runSpeedAt(distanceM) {
  return Math.min(
    PHYSICS.maxSpeed,
    PHYSICS.baseSpeed + distanceM * PHYSICS.speedPerMetre,
  );
}
