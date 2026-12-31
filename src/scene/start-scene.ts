import { atlas, atlasSize, type SpriteName } from "@/scene/atlas";
import {
  type Bird,
  createBird,
  getBirdPose,
  moveBird,
  type Perch,
  sendBird
} from "@/scene/bird";
import {
  type Camper,
  createCamper,
  getCamperPose,
  getDoorOpenness,
  getPeek,
  isCamperAway,
  scareCamper,
  waveBack
} from "@/scene/camper";
import {
  createCabinBlades,
  drawCabin,
  drawCabinShadow,
  getDoorFrame
} from "@/scene/cabin";
import {
  drawContactShadow,
  drawFallingMallows,
  drawFlames,
  drawHearts,
  drawLandingDust,
  drawShadow,
  drawSnores,
  getBlazeSize,
  getTailFrame
} from "@/scene/camp";
import {
  createContext,
  getDither,
  paintPixels,
  readColor,
  tintImage
} from "@/scene/canvas-tools";
import {
  drawBats,
  drawButterflies,
  drawFarBirds,
  drawLeaves,
  drawMoths,
  drawSmoke,
  getFireflies
} from "@/scene/creatures";
import { drawSprite } from "@/scene/draw-sprite";
import { createForest, drawMountains, drawTree } from "@/scene/forest";
import { drawLanterns, getLanterns } from "@/scene/lamp";
import { createLayout, type SceneLayout } from "@/scene/layout";
import {
  createLights,
  drawLight,
  drawLightMap,
  getFlicker,
  type Lights
} from "@/scene/light";
import {
  createBlades,
  createFlowers,
  createMeadow,
  drawBlades,
  drawFlowers
} from "@/scene/meadow";
import { periodSettings } from "@/scene/periods";
import { drawPuddle } from "@/scene/puddle";
import {
  createRhino,
  getRhinoPose,
  isRhinoAway,
  petRhino,
  type Rhino,
  scareRhino
} from "@/scene/rhino";
import { createClouds, createSky, drawSky, getOrbSpot } from "@/scene/sky";

const smokeColor = "#ded5dc";
const framesPerSecond = 30;
const fadeSeconds = 2.5;
// Younger smoke is still inside the chimney, in front of its back edge.
const smokeLeavesChimneyAt = 0.12;

function dim(color: string, light: number[]) {
  const channels = readColor(color).map((channel, index) =>
    Math.round((channel * light[index]) / 255)
  );
  return `rgb(${channels.join(" ")})`;
}

function createMist(layout: SceneLayout) {
  const context = createContext(layout.width, 40);
  paintPixels(context, (x, y) => {
    const angle = (x / layout.width) * Math.PI * 2;
    const thickness =
      Math.sin((y / 40) * Math.PI) *
      (0.5 + 0.3 * Math.sin(angle * 3 + y * 0.2) + 0.2 * Math.sin(angle * 7));
    return thickness > getDither(x, y) + 0.1 ? [255, 255, 255] : null;
  });
  return context.canvas;
}

function createWorld(width: number, height: number, seed: number) {
  const layout = createLayout(width, height);
  const blades = createBlades(layout, seed);
  const flowers = createFlowers(layout, seed);
  const isBehindCabin = ({ y }) => y <= layout.cabin.y + 10;
  const isInFront = ({ y }) => y > Math.max(layout.fire.y, layout.rhino.y);
  const isBetween = (plant: { y: number }) =>
    !isBehindCabin(plant) && !isInFront(plant);

  return {
    layout,
    forest: createForest(layout, seed),
    meadow: createMeadow(layout, seed),
    mist: createMist(layout),
    cabinBlades: createCabinBlades(layout, seed),
    farBlades: blades.filter(isBehindCabin),
    middleBlades: blades.filter(isBetween),
    frontBlades: blades.filter(isInFront),
    farFlowers: flowers.filter(isBehindCabin),
    middleFlowers: flowers.filter(isBetween),
    frontFlowers: flowers.filter(isInFront),
    world: createContext(width, height),
    lit: createContext(width, height),
    lightMap: createContext(width, height),
    silhouette: createContext(atlas.cabin.width, atlas.cabin.height),
    puddle: createContext(width, height),
    lastPeriodFrame: createContext(width, height)
  };
}

type World = ReturnType<typeof createWorld>;

function createPeriodImages(sheet: Sheet, layout: SceneLayout, period: string) {
  const settings = periodSettings[period];
  const tint = (color: string, strength: number) =>
    tintImage(sheet, atlasSize.width, atlasSize.height, color, strength);

  return {
    settings,
    sky: createSky(layout, settings),
    clouds: createClouds(sheet, settings),
    farPines: tint(settings.haze, 0.68),
    middlePines: tint(settings.haze, 0.3),
    mountains: [
      `color-mix(in srgb, ${settings.haze} 62%, ${settings.sky[3]})`,
      `color-mix(in srgb, ${settings.haze} 82%, #1d3550)`
    ]
  };
}

type PeriodImages = ReturnType<typeof createPeriodImages>;

type Moment = {
  time: number;
  darkAt: number;
  rhino: Rhino;
  camper: Camper;
  bird: Bird;
  blaze: { startedAt: number; startSize: number };
  pointer: { x: number; y: number } | null;
};

type Sheet = HTMLImageElement | HTMLCanvasElement | ImageBitmap;
type Sheets = Record<string, Sheet>;

function pickSheet(sheets: Sheets, name: SpriteName) {
  return sheets[atlas[name].sheet];
}

function getPoses(layout: SceneLayout, moment: Moment) {
  const { time, darkAt, rhino, camper, bird } = moment;
  return {
    rhino: getRhinoPose(layout, rhino, time, darkAt),
    human: getCamperPose(layout, camper, time),
    bird: getBirdPose(layout, bird, time, time >= darkAt),
    doorOpenness: getDoorOpenness(camper, time)
  };
}

type Poses = ReturnType<typeof getPoses>;

function isBesideCabin({ cabin }: SceneLayout, tree: { x: number; y: number }) {
  return tree.x > cabin.x && tree.y > cabin.y;
}

function drawBackground(
  scene: World,
  images: PeriodImages,
  sheet: Sheet,
  time: number
) {
  const { layout, forest, world } = scene;
  const { settings } = images;

  world.clearRect(0, 0, layout.width, layout.height);
  drawMountains(world, layout, images.mountains);
  forest.far.forEach((tree) => drawTree(world, images.farPines, tree, time));
  forest.middle.forEach((tree) =>
    drawTree(world, images.middlePines, tree, time)
  );
  world.drawImage(scene.meadow, 0, 0);

  const mistX = Math.round(time * 5) % layout.width;
  world.globalAlpha = settings.mist * 0.55;
  world.drawImage(scene.mist, mistX, layout.horizon - 26);
  world.drawImage(scene.mist, mistX - layout.width, layout.horizon - 26);
  world.globalAlpha = 1;

  drawBlades(world, scene.farBlades, time);
  drawFlowers(world, scene.farFlowers, time);
  drawSmoke(
    world,
    layout.chimney,
    time,
    smokeColor,
    (age) => age >= smokeLeavesChimneyAt
  );
  forest.near.forEach((tree) => {
    if (isBesideCabin(layout, tree)) return;
    drawTree(world, sheet, tree, time);
  });
}

// Shadows go on the solid ground: see-through pixels would pick up the light's own colour.
function drawGroundShadows(
  { world, silhouette, layout }: World,
  settings: PeriodImages["settings"],
  sheets: Sheets,
  { rhino, human }: Poses,
  time: number
) {
  const { fire, cabin, lamp } = layout;
  const fireShadow = {
    length: 0.16,
    strength: settings.shadow.strength > 0 ? 0 : 0.34 * getFlicker(time, 2)
  };
  const sunAndFire = [
    { ...settings.shadow, side: 1 },
    { ...fireShadow, lean: 0.9 + Math.sin(time * 8) * 0.05, side: -1 }
  ];

  drawShadow(
    world,
    silhouette,
    sheets.scene,
    "cabin",
    cabin,
    0,
    settings.shadow
  );
  drawCabinShadow(world, layout);
  drawContactShadow(world, lamp, 8, 2);
  sunAndFire.forEach((shadow) =>
    drawShadow(
      world,
      silhouette,
      pickSheet(sheets, rhino.sprite),
      rhino.sprite,
      rhino,
      rhino.frame,
      shadow
    )
  );
  if (!human.isHome) {
    sunAndFire.forEach((shadow) =>
      drawShadow(world, silhouette, sheets.scene, "log", layout.human, 1, {
        ...shadow,
        lean: shadow.lean * shadow.side
      })
    );
  }
  if (!human.isInDoorway) {
    sunAndFire.forEach((shadow) =>
      drawShadow(
        world,
        silhouette,
        pickSheet(sheets, human.sprite),
        human.sprite,
        human,
        human.frame,
        { ...shadow, lean: shadow.lean * shadow.side }
      )
    );
  }

  const closeness = (1 - rhino.height / 45) * rhino.scale;
  drawContactShadow(
    world,
    { x: rhino.x + 2, y: rhino.y - 3 * rhino.scale },
    38 * closeness,
    7 * closeness
  );
  drawContactShadow(
    world,
    { x: layout.human.x + 8, y: layout.human.y - 2 },
    28,
    5
  );
  drawContactShadow(
    world,
    { x: layout.human.x + 17, y: layout.human.y + 5 },
    11,
    3
  );
  if (!human.isInside && !human.isSeated) {
    drawContactShadow(world, human, 13 * human.scale, 4 * human.scale);
  }
  drawContactShadow(world, { x: fire.x, y: fire.y + 2 }, 30, 8);
}

function drawRhino(
  { world }: World,
  sheets: Sheets,
  { rhino }: Poses,
  { time, rhino: { pettedAt } }: Moment
) {
  const { x, frame, sprite, scale } = rhino;
  const y = rhino.y - rhino.height;
  const isExcited = rhino.isHome ? time - pettedAt < 3 : true;
  const sink = sprite === "rhinoSleep" ? Math.min(13, frame * 4 + 3) : 0;

  // The pictures from every direction already have a tail.
  if (atlas[sprite].sheet === "scene") {
    drawSprite(world, sheets.scene, "tail", x, y + sink, {
      frame: getTailFrame(rhino.isAsleep ? time / 4 : time, isExcited),
      scale
    });
  }
  drawSprite(world, pickSheet(sheets, sprite), sprite, x, y, { frame, scale });
  drawLandingDust(world, rhino, 1, rhino.landedAgo);
}

function drawCamper(
  { world, layout }: World,
  sheets: Sheets,
  human: Poses["human"]
) {
  const { cabin } = layout;

  world.save();
  if (human.isInDoorway) {
    world.beginPath();
    world.rect(cabin.x - 7, cabin.y - 48, 14, 48);
    world.clip();
  }
  drawSprite(
    world,
    pickSheet(sheets, human.sprite),
    human.sprite,
    human.x,
    human.y,
    human
  );
  world.restore();
  drawLandingDust(world, human, 0.6, human.landedAgo);
}

function drawForeground(
  scene: World,
  images: PeriodImages,
  sheets: Sheets,
  glass: HTMLCanvasElement,
  seed: number,
  poses: Poses,
  moment: Moment
) {
  const { layout, forest } = scene;
  const sheet = sheets.scene;
  const { settings } = images;
  const { world } = scene;
  const { fire, lamp, cabin } = layout;
  const { rhino, human } = poses;
  const { time } = moment;
  const isRhinoBehindCabin = rhino.y < cabin.y;

  world.clearRect(0, 0, layout.width, layout.height);
  if (isRhinoBehindCabin) drawRhino(scene, sheets, poses, moment);
  drawCabin(
    world,
    sheet,
    settings.lamps > 0 ? sheet : glass,
    layout,
    poses.doorOpenness
  );
  drawBlades(world, scene.cabinBlades, time);
  forest.near.forEach((tree) => {
    if (!isBesideCabin(layout, tree)) return;
    drawTree(world, sheet, tree, time);
  });
  drawBlades(world, scene.middleBlades, time);
  drawFlowers(world, scene.middleFlowers, time);

  const seat = layout.human;
  const things = [
    {
      y: lamp.y,
      draw: () => {
        drawSprite(world, sheet, "lamp", lamp.x, lamp.y);
        drawLanterns(world, sheet, "lantern", layout, time);
      }
    },
    { y: fire.y, draw: () => drawSprite(world, sheet, "pit", fire.x, fire.y) },
    {
      y: seat.y - 3,
      draw: () =>
        drawSprite(world, sheet, "log", seat.x, seat.y, {
          frame: human.hasStick ? 1 : 0
        })
    },
    {
      y: seat.y + 8,
      draw: () => drawSprite(world, sheet, "mallowBox", seat.x, seat.y)
    }
  ];
  const animals = isRhinoBehindCabin
    ? []
    : [{ y: rhino.y, draw: () => drawRhino(scene, sheets, poses, moment) }];
  const campers = human.isInside
    ? []
    : [{ y: human.y, draw: () => drawCamper(scene, sheets, human) }];
  [...things, ...animals, ...campers]
    .sort((first, second) => first.y - second.y)
    .forEach(({ draw }) => draw());
  if (settings.life === "day") drawButterflies(world, layout, seed, time);
  drawLeaves(world, layout, seed, time);
}

function prepareLight(
  scene: World,
  settings: PeriodImages["settings"],
  lights: Lights,
  seed: number,
  doorOpenness: number,
  { time, pointer }: Moment
) {
  const { layout, lightMap } = scene;
  const isDark = settings.life !== "day";
  const fireflies = isDark ? getFireflies(layout, seed, time) : [];

  drawLightMap(lightMap, layout, lights, settings, time);
  [
    { x: 0, y: -26, strength: 1 },
    { x: 14, y: 4, strength: 0.6 }
  ].forEach(({ x, y, strength }) =>
    drawLight(
      lightMap,
      lights.window,
      layout.cabin.x + x,
      layout.cabin.y + y,
      settings.lamps * doorOpenness * strength
    )
  );
  fireflies.forEach(({ x, y, glow }) =>
    drawLight(lightMap, lights.firefly, x, y, glow)
  );
  if (pointer && isDark) {
    drawLight(
      lightMap,
      lights.pointer,
      pointer.x,
      pointer.y,
      0.8 * getFlicker(time, 7)
    );
  }
  return fireflies;
}

function applyLight({ lit, world, lightMap }: World) {
  lit.globalCompositeOperation = "copy";
  lit.drawImage(world.canvas, 0, 0);
  lit.globalCompositeOperation = "multiply";
  lit.drawImage(lightMap.canvas, 0, 0);
  lit.globalCompositeOperation = "destination-in";
  lit.drawImage(world.canvas, 0, 0);
  lit.globalCompositeOperation = "source-over";
  return lit.canvas;
}

function drawCabinLights(
  context: CanvasRenderingContext2D,
  { layout }: World,
  sheet: Sheet,
  settings: PeriodImages["settings"],
  doorOpenness: number
) {
  const { cabin } = layout;

  context.globalAlpha = settings.lamps;
  drawSprite(context, sheet, "cabinLights", cabin.x, cabin.y);
  drawSprite(context, sheet, "cabinDoorLights", cabin.x, cabin.y, {
    frame: getDoorFrame(doorOpenness)
  });
  context.globalAlpha = 1;
}

// The flames shine on their own, so whoever is in front is cut out of them.
function drawFlamesInPlace(
  context: CanvasRenderingContext2D,
  { lit, layout }: World,
  sheets: Sheets,
  { rhino, human }: Poses,
  time: number,
  blaze: number
) {
  lit.clearRect(0, 0, layout.width, layout.height);
  drawFlames(lit, layout.fire, time, blaze);
  lit.globalCompositeOperation = "destination-out";
  [rhino, human]
    .filter(({ y }) => y >= layout.fire.y)
    .forEach((pose) =>
      drawSprite(
        lit,
        pickSheet(sheets, pose.sprite),
        pose.sprite,
        pose.x,
        pose.y,
        pose
      )
    );
  lit.globalCompositeOperation = "source-over";
  context.drawImage(lit.canvas, 0, 0);
}

function drawGlows(
  context: CanvasRenderingContext2D,
  scene: World,
  sheet: Sheet,
  settings: PeriodImages["settings"],
  lights: Lights,
  time: number,
  blaze: number
) {
  const { layout } = scene;
  const flicker = getFlicker(time, 0);

  context.globalAlpha = settings.lamps;
  drawLanterns(context, sheet, "lanternLight", layout, time);
  context.globalAlpha = 1;

  drawLight(
    context,
    lights.fire[0],
    layout.fire.x,
    layout.fire.y - 14,
    (settings.fire * 0.17 + blaze * 0.3) * flicker
  );
  getLanterns(layout, time).forEach(({ flame }) => {
    if (settings.life !== "day") drawMoths(context, flame, time + flame.x);
    drawLight(
      context,
      lights.lamp[0],
      flame.x,
      flame.y,
      settings.lamps * 0.24 * flicker
    );
  });
}

function drawPeekingCamper(
  context: CanvasRenderingContext2D,
  { lit, layout }: World,
  sheet: Sheet,
  { camper, time }: Moment
) {
  const { cabin } = layout;
  const rise = getPeek(camper, time);
  const duck = Math.sin(time * 1.5) > 0.9 ? 12 : 0;

  lit.clearRect(0, 0, layout.width, layout.height);
  drawSprite(lit, sheet, "cabinLights", cabin.x, cabin.y);
  lit.globalCompositeOperation = "source-in";
  drawSprite(
    lit,
    sheet,
    "human",
    cabin.x + 66,
    cabin.y - 20 + (1 - rise) * 24 + duck,
    { frame: 29, scale: 0.6 }
  );
  lit.globalCompositeOperation = "source-over";
  context.drawImage(lit.canvas, 0, 0);
}

function drawOwlEyes(
  context: CanvasRenderingContext2D,
  scene: World,
  time: number
) {
  const isWatching = time % 11 > 3.5 && Math.floor(time * 6) % 23 !== 0;
  if (!isWatching) return;

  const [tree] = [...scene.forest.near].sort(
    (first, second) => first.x - second.x
  );
  const glance = Math.sin(time * 0.7) > 0.3 ? 1 : 0;
  context.fillStyle = "#ffe07a";
  context.fillRect(
    Math.round(tree.x) + 8 + glance,
    Math.round(tree.y) - 62,
    2,
    2
  );
  context.fillRect(
    Math.round(tree.x) + 13 + glance,
    Math.round(tree.y) - 62,
    2,
    2
  );
}

function drawWords(
  context: CanvasRenderingContext2D,
  sheet: Sheet,
  words: Word[]
) {
  words.forEach(({ name, x, y }) => drawSprite(context, sheet, name, x, y));
}

function drawFrame(
  context: CanvasRenderingContext2D,
  scene: World,
  images: PeriodImages,
  sheets: Sheets,
  glass: HTMLCanvasElement,
  lights: Lights,
  words: Word[],
  seed: number,
  moment: Moment
) {
  const { layout, puddle } = scene;
  const { time, rhino, camper } = moment;
  const sheet = sheets.scene;
  const poses = getPoses(layout, moment);
  const blaze = getBlazeSize(moment.blaze, time);
  const settings = {
    ...images.settings,
    fire: Math.min(1, images.settings.fire + blaze)
  };

  drawSky(context, layout, settings, lights, images, seed, time);
  if (settings.life === "day") drawFarBirds(context, layout, seed, time);
  if (settings.life === "evening") drawBats(context, sheet, layout, seed, time);

  const fireflies = prepareLight(
    scene,
    settings,
    lights,
    seed,
    poses.doorOpenness,
    moment
  );
  drawBackground(scene, images, sheet, time);
  drawGroundShadows(scene, settings, sheets, poses, time);
  context.drawImage(applyLight(scene), 0, 0);
  if (!layout.isNarrow) drawWords(context, sheet, words);

  drawForeground(scene, images, sheets, glass, seed, poses, moment);
  context.drawImage(applyLight(scene), 0, 0);
  // The house can reach the name on a small phone, and would hide its letters.
  if (layout.isNarrow) drawWords(context, sheet, words);
  if (settings.life === "night") drawOwlEyes(context, scene, time);
  drawCabinLights(context, scene, sheet, settings, poses.doorOpenness);
  drawSmoke(
    context,
    layout.chimney,
    time,
    dim(smokeColor, settings.ambient),
    (age) => age < smokeLeavesChimneyAt
  );
  if (poses.human.isInside) {
    drawPeekingCamper(context, scene, sheet, moment);
  }
  drawFallingMallows(context, layout, time - camper.droppedAt);
  drawFlamesInPlace(context, scene, sheets, poses, time, blaze);
  drawGlows(context, scene, sheet, settings, lights, time, blaze);

  drawPuddle(
    puddle,
    { rhino: pickSheet(sheets, poses.rhino.sprite), sky: images.sky },
    layout,
    settings,
    poses.rhino,
    time
  );
  puddle.globalCompositeOperation = "destination-out";
  drawSprite(
    puddle,
    pickSheet(sheets, poses.rhino.sprite),
    poses.rhino.sprite,
    poses.rhino.x,
    poses.rhino.y - poses.rhino.height,
    poses.rhino
  );
  puddle.globalCompositeOperation = "source-over";
  context.drawImage(puddle.canvas, 0, 0);

  scene.world.clearRect(0, 0, layout.width, layout.height);
  drawBlades(scene.world, scene.frontBlades, time);
  drawFlowers(scene.world, scene.frontFlowers, time);
  drawSprite(
    scene.world,
    sheet,
    poses.bird.sprite,
    poses.bird.x,
    poses.bird.y,
    poses.bird
  );
  if (moment.bird.perch === "nest") {
    drawSprite(scene.world, sheet, "nest", layout.cabin.x, layout.cabin.y, {
      frame: 1
    });
  }
  context.drawImage(applyLight(scene), 0, 0);

  context.fillStyle = "#eaff9a";
  fireflies.forEach(({ x, y, glow }) => {
    context.globalAlpha = glow;
    context.fillRect(Math.round(x), Math.round(y), 1, 1);
  });
  context.globalAlpha = 1;
  drawHearts(
    context,
    layout.rhino.x + 30,
    layout.rhino.y - 58,
    time - rhino.pettedAt
  );
  if (poses.rhino.isAsleep) {
    drawSnores(context, layout.rhino.x + 62, layout.rhino.y - 36, time);
  }
}

type Word = { name: SpriteName; x: number; y: number };

type SceneOptions = {
  canvas: HTMLCanvasElement;
  sheet: HTMLImageElement;
  title: HTMLElement;
};

function readPixelSize(canvas: HTMLCanvasElement) {
  return parseFloat(getComputedStyle(canvas).getPropertyValue("--pixel"));
}

export function startScene({ canvas, sheet, title }: SceneOptions) {
  const frame = canvas.parentElement;
  const context = canvas.getContext("2d");
  const seed = Math.floor(Math.random() * 1000);
  const lights = createLights();
  const { width: sheetWidth, height: sheetHeight } = atlasSize;
  const glass = tintImage(sheet, sheetWidth, sheetHeight, "#8fbfd6", 1);
  const startedAt = performance.now() / 1000;
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    scene: null as World,
    images: null as PeriodImages,
    words: [] as Word[],
    period: "",
    periodChangedAt: -10,
    sheets: { scene: sheet } as Sheets,
    darkAt: Infinity,
    blaze: { startedAt: -100, startSize: 0 },
    rhino: createRhino(),
    camper: createCamper(),
    bird: createBird(),
    pointer: null as Moment["pointer"],
    isVisible: true,
    lastFrameAt: 0,
    request: 0
  };

  const getTime = () => performance.now() / 1000 - startedAt;

  // Only needed once somebody gets scared, so the scene doesn't wait for it.
  const moves = new Image();
  moves.onload = async () => {
    const picture = await createImageBitmap(moves);
    // The first use of a big picture is slow, so that happens before any click.
    createContext(1, 1).drawImage(picture, 0, 0);
    state.sheets = { scene: sheet, moves: picture };
  };
  moves.src = "/scene/moves.png";

  // The name is laid out by CSS, then drawn here so the bird and house can pass in front.
  function readWords() {
    const bounds = canvas.getBoundingClientRect();
    const pixel = readPixelSize(canvas);
    return [...title.querySelectorAll<HTMLElement>("[data-sprite]")].map(
      (word) => {
        const { left, top } = word.getBoundingClientRect();
        return {
          name: word.dataset.sprite as SpriteName,
          x: Math.round((left - bounds.left) / pixel),
          y: Math.round((top - bounds.top) / pixel)
        };
      }
    );
  }

  function startleBirdFrom(...perches: Perch[]) {
    if (!perches.includes(state.bird.perch)) return;
    const { layout } = state.scene;
    state.bird = sendBird(layout, state.bird, getTime(), "nest", 40);
  }

  function scareRhinoAway(hideSeconds: number) {
    if (!state.sheets.moves) return;
    const { layout } = state.scene;
    startleBirdFrom("rhino");
    state.rhino = scareRhino(
      layout,
      state.rhino,
      getTime(),
      hideSeconds,
      state.darkAt
    );
  }

  function scareCamperAway(hideSeconds: number) {
    if (!state.sheets.moves) return;
    const { layout } = state.scene;
    startleBirdFrom("hat");
    state.camper = scareCamper(layout, state.camper, getTime(), hideSeconds);
  }

  function placeButtons({ rhino, human, bird }: Poses) {
    const { layout } = state.scene;
    const { settings } = state.images;
    const orb = getOrbSpot(layout, settings);
    const spots = {
      orb: { x: orb.x, y: orb.y + 18, scale: 1, isHidden: settings.orb.isMoon },
      fire: { ...layout.fire, y: layout.fire.y + 8, scale: 1 },
      rhino: { ...rhino, x: rhino.x + (rhino.isHome ? 6 : 0) },
      human: { ...human, isHidden: human.isInside },
      bird: { ...bird, y: bird.y + 4 }
    };
    frame.querySelectorAll<HTMLElement>("[data-follows]").forEach((button) => {
      const { x, y, scale, isHidden = false } = spots[button.dataset.follows];
      button.hidden = isHidden;
      button.style.left = `calc(${Math.round(x)} * var(--pixel))`;
      button.style.top = `calc(${Math.round(y)} * var(--pixel))`;
      button.style.scale = `${scale}`;
    });
  }

  // Someone who arrives after dark finds everybody already asleep.
  function getDarkAt() {
    if (state.images.settings.life === "day") return Infinity;
    if (state.darkAt < Infinity) return state.darkAt;
    return state.period && !isStill ? getTime() : -100;
  }

  function changePeriod(period: string) {
    if (state.period) {
      const { width, height } = state.scene.layout;
      state.scene.lastPeriodFrame.drawImage(canvas, 0, 0, width, height);
      state.periodChangedAt = getTime();
    }
    state.images = createPeriodImages(sheet, state.scene.layout, period);
    state.darkAt = getDarkAt();
    state.period = period;
  }

  function draw() {
    const time = getTime();
    const { period } = document.documentElement.dataset;
    if (period !== state.period) changePeriod(period);

    const isDark = time >= state.darkAt;
    const { layout } = state.scene;
    const awayPerches: Perch[] = [
      ...(isRhinoAway(state.rhino, time) ? ["rhino" as const] : []),
      ...(isCamperAway(state.camper, time) ? ["hat" as const] : [])
    ];
    state.bird = moveBird(layout, state.bird, time, isDark, awayPerches);
    const { scene, images, words, pointer } = state;
    const moment = {
      time,
      darkAt: state.darkAt,
      rhino: state.rhino,
      camper: state.camper,
      bird: state.bird,
      blaze: state.blaze,
      pointer
    };
    context.imageSmoothingEnabled = false;
    drawFrame(
      context,
      scene,
      images,
      state.sheets,
      glass,
      lights,
      words,
      seed,
      moment
    );
    placeButtons(getPoses(layout, moment));

    const fade = 1 - (time - state.periodChangedAt) / fadeSeconds;
    if (fade <= 0) return;
    context.globalAlpha = fade;
    context.drawImage(scene.lastPeriodFrame.canvas, 0, 0);
    context.globalAlpha = 1;
  }

  function resize() {
    const pixel = readPixelSize(canvas);
    const width = Math.ceil(frame.clientWidth / pixel);
    const height = Math.ceil(frame.clientHeight / pixel);
    const isSameWidth = canvas.width === width * pixel;
    const isSameHeight = canvas.height === height * pixel;
    if (isSameWidth && isSameHeight && state.scene) return;

    canvas.width = width * pixel;
    canvas.height = height * pixel;
    context.scale(pixel, pixel);
    canvas.style.width = `calc(${width} * var(--pixel))`;
    state.scene = createWorld(width, height, seed);
    state.words = readWords();
    state.period = "";
    draw();
  }

  function loop(now: number) {
    state.request = requestAnimationFrame(loop);
    if (!state.isVisible) return;
    if (now - state.lastFrameAt < 1000 / framesPerSecond - 2) return;

    state.lastFrameAt = now;
    draw();
  }

  function movePointer(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();
    const pixel = readPixelSize(canvas);
    state.pointer = {
      x: (event.clientX - bounds.left) / pixel,
      y: (event.clientY - bounds.top) / pixel
    };
  }

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    state.isVisible = entry.isIntersecting;
  });
  const periodObserver = new MutationObserver(() => {
    if (!isStill) return;
    draw();
    state.periodChangedAt = -10;
    draw();
  });

  resize();
  resizeObserver.observe(frame);
  visibilityObserver.observe(canvas);
  periodObserver.observe(document.documentElement, {
    attributeFilter: ["data-period"]
  });
  window.addEventListener("pointermove", movePointer);
  if (!isStill) state.request = requestAnimationFrame(loop);

  return {
    draw,
    touchRhino() {
      const time = getTime();
      if (isRhinoAway(state.rhino, time)) return scareRhinoAway(3.5);
      startleBirdFrom("rhino");
      const { layout } = state.scene;
      state.rhino = petRhino(layout, state.rhino, time, state.darkAt);
    },
    touchCamper() {
      const time = getTime();
      if (isCamperAway(state.camper, time)) return scareCamperAway(4);
      startleBirdFrom("hat");
      state.camper = waveBack(state.camper, time);
    },
    touchBird() {
      if (state.bird.perch !== "nest") {
        return startleBirdFrom("rhino", "hat", "shore");
      }
      const time = getTime();
      const isAsleep = time >= state.darkAt;
      if (isAsleep) return;
      const { layout } = state.scene;
      state.bird = sendBird(layout, state.bird, time, "shore", 30);
    },
    feedFire() {
      const time = getTime();
      const startSize = getBlazeSize(state.blaze, time);
      state.blaze = { startedAt: time, startSize };
      scareRhinoAway(6);
      scareCamperAway(7);
      startleBirdFrom("rhino", "hat", "shore");
    },
    stop() {
      moves.onload = null;
      cancelAnimationFrame(state.request);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      periodObserver.disconnect();
      window.removeEventListener("pointermove", movePointer);
    }
  };
}
