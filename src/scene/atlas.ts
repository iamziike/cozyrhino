export const atlasSize = { width: 2048, height: 502 };

export const atlas = {
  rhino: { x: 0, y: 341, width: 128, height: 88, anchorX: 54, anchorY: 66 },
  human: { x: 217, y: 248, width: 92, height: 90, anchorX: 50, anchorY: 72 },
  cabin: { x: 920, y: 0, width: 210, height: 186, anchorX: 106, anchorY: 170 },
  cabinLights: {
    x: 1131,
    y: 0,
    width: 210,
    height: 186,
    anchorX: 106,
    anchorY: 170
  },
  pit: { x: 564, y: 430, width: 52, height: 30, anchorX: 26, anchorY: 18 },
  lamp: { x: 0, y: 430, width: 36, height: 72, anchorX: 14, anchorY: 66 },
  lampLight: { x: 37, y: 430, width: 36, height: 72, anchorX: 14, anchorY: 66 },
  lantern: { x: 74, y: 430, width: 40, height: 64, anchorX: 20, anchorY: 0 },
  lanternLight: {
    x: 115,
    y: 430,
    width: 40,
    height: 64,
    anchorX: 20,
    anchorY: 0
  },
  mailbox: { x: 0, y: 248, width: 72, height: 92, anchorX: 34, anchorY: 84 },
  pine1: { x: 130, y: 0, width: 96, height: 246, anchorX: 48, anchorY: 243 },
  pine2: { x: 227, y: 0, width: 90, height: 232, anchorX: 45, anchorY: 229 },
  pine3: { x: 1342, y: 0, width: 95, height: 175, anchorX: 47, anchorY: 172 },
  pine4: { x: 822, y: 0, width: 97, height: 202, anchorX: 48, anchorY: 199 },
  pine5: { x: 0, y: 0, width: 129, height: 247, anchorX: 64, anchorY: 244 },
  stump: { x: 617, y: 430, width: 42, height: 29, anchorX: 22, anchorY: 24 },
  birdIdle: { x: 660, y: 430, width: 32, height: 21, anchorX: 16, anchorY: 20 },
  birdPeck: { x: 949, y: 430, width: 32, height: 21, anchorX: 16, anchorY: 20 },
  birdFly: { x: 1206, y: 430, width: 32, height: 21, anchorX: 16, anchorY: 20 },
  cloud1: { x: 1592, y: 0, width: 222, height: 123, anchorX: 0, anchorY: 0 },
  cloud2: { x: 1438, y: 0, width: 153, height: 142, anchorX: 0, anchorY: 0 },
  cloud3: { x: 156, y: 430, width: 74, height: 50, anchorX: 0, anchorY: 0 },
  cloud4: { x: 318, y: 0, width: 503, height: 203, anchorX: 0, anchorY: 0 },
  cloud5: { x: 1815, y: 0, width: 175, height: 101, anchorX: 0, anchorY: 0 },
  cloud6: { x: 501, y: 430, width: 62, height: 41, anchorX: 0, anchorY: 0 },
  wordCozy: { x: 231, y: 430, width: 119, height: 50, anchorX: 0, anchorY: 0 },
  wordRhino: { x: 351, y: 430, width: 149, height: 44, anchorX: 0, anchorY: 0 }
};

export type SpriteName = keyof typeof atlas;
