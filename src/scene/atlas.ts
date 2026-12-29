export const atlasSize = { width: 3712, height: 605 };

export const atlas = {
  rhino: { x: 0, y: 248, width: 132, height: 108, anchorX: 54, anchorY: 86 },
  humanStand: {
    x: 1321,
    y: 357,
    width: 92,
    height: 104,
    anchorX: 50,
    anchorY: 86
  },
  humanTurn: {
    x: 2058,
    y: 357,
    width: 92,
    height: 104,
    anchorX: 50,
    anchorY: 86
  },
  humanRun: {
    x: 2335,
    y: 357,
    width: 92,
    height: 104,
    anchorX: 50,
    anchorY: 86
  },
  humanWalk: { x: 0, y: 466, width: 92, height: 104, anchorX: 50, anchorY: 86 },
  log: { x: 913, y: 466, width: 92, height: 90, anchorX: 50, anchorY: 72 },
  human: { x: 1006, y: 466, width: 92, height: 90, anchorX: 50, anchorY: 72 },
  cabinDoor: {
    x: 2624,
    y: 466,
    width: 28,
    height: 54,
    anchorX: 12,
    anchorY: 56
  },
  cabinDoorLights: {
    x: 2765,
    y: 466,
    width: 28,
    height: 54,
    anchorX: 12,
    anchorY: 56
  },
  cabin: { x: 920, y: 0, width: 210, height: 186, anchorX: 106, anchorY: 170 },
  cabinLights: {
    x: 1131,
    y: 0,
    width: 210,
    height: 186,
    anchorX: 106,
    anchorY: 170
  },
  rhinoSleep: {
    x: 0,
    y: 357,
    width: 132,
    height: 108,
    anchorX: 54,
    anchorY: 86
  },
  nest: { x: 0, y: 571, width: 40, height: 34, anchorX: 14, anchorY: 78 },
  pit: { x: 81, y: 571, width: 52, height: 30, anchorX: 26, anchorY: 18 },
  lamp: { x: 2571, y: 466, width: 52, height: 72, anchorX: 26, anchorY: 66 },
  tail: { x: 3101, y: 466, width: 34, height: 46, anchorX: 52, anchorY: 52 },
  lantern: { x: 134, y: 571, width: 30, height: 30, anchorX: 15, anchorY: 4 },
  lanternLight: {
    x: 405,
    y: 571,
    width: 30,
    height: 30,
    anchorX: 15,
    anchorY: 4
  },
  pine1: { x: 130, y: 0, width: 96, height: 246, anchorX: 48, anchorY: 243 },
  pine2: { x: 227, y: 0, width: 90, height: 232, anchorX: 45, anchorY: 229 },
  pine3: { x: 1342, y: 0, width: 95, height: 175, anchorX: 47, anchorY: 172 },
  pine4: { x: 822, y: 0, width: 97, height: 202, anchorX: 48, anchorY: 199 },
  pine5: { x: 0, y: 0, width: 129, height: 247, anchorX: 64, anchorY: 244 },
  stump: { x: 676, y: 571, width: 42, height: 29, anchorX: 22, anchorY: 24 },
  birdIdle: { x: 719, y: 571, width: 32, height: 21, anchorX: 16, anchorY: 20 },
  birdPeck: {
    x: 1008,
    y: 571,
    width: 32,
    height: 21,
    anchorX: 16,
    anchorY: 20
  },
  birdFly: { x: 1265, y: 571, width: 32, height: 21, anchorX: 16, anchorY: 20 },
  cloud1: { x: 1592, y: 0, width: 222, height: 123, anchorX: 0, anchorY: 0 },
  cloud2: { x: 1438, y: 0, width: 153, height: 142, anchorX: 0, anchorY: 0 },
  cloud3: { x: 2906, y: 466, width: 74, height: 50, anchorX: 0, anchorY: 0 },
  cloud4: { x: 318, y: 0, width: 503, height: 203, anchorX: 0, anchorY: 0 },
  cloud5: { x: 737, y: 466, width: 175, height: 101, anchorX: 0, anchorY: 0 },
  cloud6: { x: 3592, y: 466, width: 62, height: 41, anchorX: 0, anchorY: 0 },
  wordCozy: { x: 2981, y: 466, width: 119, height: 50, anchorX: 0, anchorY: 0 },
  wordRhino: { x: 3442, y: 466, width: 149, height: 44, anchorX: 0, anchorY: 0 }
};

export type SpriteName = keyof typeof atlas;
