import { atlasSize, type SpriteName } from "@/scene/atlas";
import {
  getBlazeSeconds,
  getBlazeSize,
  getCamperTimes,
  getDoorOpenness,
  getHumanPose,
  getRhinoPose
} from "@/scene/actors";
import {
  type Bird,
  createBird,
  getBirdPose,
  moveBird,
  sendBird
} from "@/scene/bird";
import {
  createCabinBlades,
  drawCabin,
  drawCabinShadow,
  getDoorFrame
} from "@/scene/cabin";
import {
  drawContactShadow,
  drawFlames,
  drawHearts,
  drawLandingDust,
  drawShadow,
  drawSnores,
  getTailFrame
} from "@/scene/camp";
import {
  createContext,
  getDither,
  paintPixels,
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
import { clamp } from "@/scene/random";
import { createClouds, createSky, drawSky, getOrbSpot } from "@/scene/sky";

const framesPerSecond = 30;
const fadeSeconds = 2.5;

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
    puddle: createContext(width, height),
    lastPeriodFrame: createContext(width, height)
  };
}

type World = ReturnType<typeof createWorld>;

function createPeriodImages(
  sheet: HTMLImageElement,
  layout: SceneLayout,
  period: string
) {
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
  pettedAt: number;
  wavedAt: number;
  blazedAt: number;
  darkAt: number;
  bird: Bird;
  pointer: { x: number; y: number } | null;
};

function getPoses(layout: SceneLayout, moment: Moment) {
  const { time, pettedAt, wavedAt, blazedAt, darkAt, bird } = moment;
  return {
    rhino: getRhinoPose(layout, time, pettedAt, blazedAt, darkAt),
    human: getHumanPose(layout, time, wavedAt, blazedAt),
    bird: getBirdPose(layout, bird, time, time >= darkAt),
    doorOpenness: getDoorOpenness(layout, time - blazedAt)
  };
}

type Poses = ReturnType<typeof getPoses>;

function isBesideCabin({ cabin }: SceneLayout, tree: { x: number; y: number }) {
  return tree.x > cabin.x && tree.y > cabin.y;
}

function drawBackground(
  scene: World,
  images: PeriodImages,
  sheet: HTMLImageElement,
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
  drawSmoke(world, layout.chimney, time);
  forest.near.forEach((tree) => {
    if (isBesideCabin(layout, tree)) return;
    drawTree(world, sheet, tree, time);
  });
}

// Shadows go on the solid ground: see-through pixels would pick up the light's own colour.
function drawGroundShadows(
  { world, layout }: World,
  settings: PeriodImages["settings"],
  shadowSheet: HTMLCanvasElement,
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

  drawShadow(world, shadowSheet, "cabin", cabin, 0, false, settings.shadow);
  drawCabinShadow(world, layout);
  drawContactShadow(world, lamp, 8, 2);
  sunAndFire.forEach((shadow) =>
    drawShadow(
      world,
      shadowSheet,
      rhino.sprite,
      rhino,
      rhino.frame,
      rhino.isFlipped,
      shadow
    )
  );
  if (!human.isHome) {
    sunAndFire.forEach((shadow) =>
      drawShadow(world, shadowSheet, "log", layout.human, 0, false, {
        ...shadow,
        lean: shadow.lean * shadow.side
      })
    );
  }
  if (!human.isInDoorway) {
    sunAndFire.forEach((shadow) =>
      drawShadow(
        world,
        shadowSheet,
        human.sprite,
        human,
        human.frame,
        human.isFlipped,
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
  if (!human.isInside) {
    drawContactShadow(world, human, 13 * human.scale, 4 * human.scale);
  }
  drawContactShadow(world, { x: fire.x, y: fire.y + 2 }, 30, 8);
}

function drawRhino(
  { world, layout }: World,
  sheet: HTMLImageElement,
  { rhino }: Poses,
  { time, pettedAt }: Moment
) {
  const { x, frame, isFlipped, scale } = rhino;
  const y = rhino.y - rhino.height;
  const wasJustPetted = time - pettedAt < 3;
  const isExcited = rhino.isHome ? wasJustPetted : true;

  // The tail sinks to the grass together with the rest of the rhino.
  const sink = rhino.sprite === "rhinoSleep" ? Math.min(13, frame * 4 + 3) : 0;

  drawSprite(world, sheet, "tail", x, y + sink, {
    frame: getTailFrame(rhino.isAsleep ? time / 4 : time, isExcited),
    isFlipped,
    scale
  });
  drawSprite(world, sheet, rhino.sprite, x, y, { frame, isFlipped, scale });
  drawLandingDust(world, layout.rhino, time - pettedAt);
}

function drawCamper(
  { world, layout }: World,
  sheet: HTMLImageElement,
  human: Poses["human"]
) {
  const { cabin } = layout;

  world.save();
  if (human.isInDoorway) {
    world.beginPath();
    world.rect(cabin.x - 7, cabin.y - 48, 14, 48);
    world.clip();
  }
  drawSprite(world, sheet, human.sprite, human.x, human.y, human);
  world.restore();
}

function drawForeground(
  scene: World,
  images: PeriodImages,
  sheet: HTMLImageElement,
  glass: HTMLCanvasElement,
  seed: number,
  poses: Poses,
  moment: Moment
) {
  const { layout, forest } = scene;
  const { settings } = images;
  const { world } = scene;
  const { fire, lamp, cabin } = layout;
  const { rhino, human } = poses;
  const { time } = moment;
  const isRhinoBehindCabin = rhino.y < cabin.y;

  world.clearRect(0, 0, layout.width, layout.height);
  if (isRhinoBehindCabin) drawRhino(scene, sheet, poses, moment);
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
  drawSprite(world, sheet, "lamp", lamp.x, lamp.y);
  drawLanterns(world, sheet, "lantern", layout, time);
  drawSprite(world, sheet, "pit", fire.x, fire.y);
  if (!isRhinoBehindCabin) drawRhino(scene, sheet, poses, moment);
  const isBehindLog = human.y < layout.human.y - 3;
  if (isBehindLog && !human.isInside) drawCamper(scene, sheet, human);
  if (!human.isHome) {
    drawSprite(world, sheet, "log", layout.human.x, layout.human.y);
  }
  if (!isBehindLog) drawCamper(scene, sheet, human);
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
  sheet: HTMLImageElement,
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

function drawGlows(
  context: CanvasRenderingContext2D,
  scene: World,
  sheet: HTMLImageElement,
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

  drawFlames(context, layout.fire, time, blaze);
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

// The camper hides indoors and only shows through the window panes.
function drawPeekingCamper(
  context: CanvasRenderingContext2D,
  { lit, layout }: World,
  sheet: HTMLImageElement,
  blazeAge: number
) {
  const { cabin } = layout;
  const { isInsideAt, leavesRoomAt } = getCamperTimes(layout);
  const appeared = blazeAge - isInsideAt - 1.1;
  const remaining = leavesRoomAt - 1 - blazeAge;
  const rise = clamp(Math.min(appeared, remaining) * 1.6, 0, 1);
  const duck = Math.sin(blazeAge * 1.5) > 0.9 ? 12 : 0;

  lit.clearRect(0, 0, layout.width, layout.height);
  drawSprite(lit, sheet, "cabinLights", cabin.x, cabin.y);
  lit.globalCompositeOperation = "source-in";
  drawSprite(
    lit,
    sheet,
    "human",
    cabin.x + 66,
    cabin.y - 20 + (1 - rise) * 24 + duck,
    { frame: 10, scale: 0.6 }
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
  sheet: HTMLImageElement,
  words: Word[]
) {
  words.forEach(({ name, x, y }) => drawSprite(context, sheet, name, x, y));
}

function drawFrame(
  context: CanvasRenderingContext2D,
  scene: World,
  images: PeriodImages,
  sheet: HTMLImageElement,
  tinted: { shadow: HTMLCanvasElement; glass: HTMLCanvasElement },
  lights: Lights,
  words: Word[],
  seed: number,
  moment: Moment
) {
  const { layout, puddle } = scene;
  const { time, pettedAt, blazedAt } = moment;
  const poses = getPoses(layout, moment);
  const blaze = getBlazeSize(time - blazedAt);
  const settings = {
    ...images.settings,
    fire: Math.min(1, images.settings.fire + blaze)
  };

  drawSky(context, layout, settings, lights, images, seed, time);
  if (settings.life === "day") drawFarBirds(context, layout, seed, time);
  if (settings.life === "evening") drawBats(context, layout, seed, time);

  const fireflies = prepareLight(
    scene,
    settings,
    lights,
    seed,
    poses.doorOpenness,
    moment
  );
  drawBackground(scene, images, sheet, time);
  drawGroundShadows(scene, settings, tinted.shadow, poses, time);
  context.drawImage(applyLight(scene), 0, 0);
  if (!layout.isNarrow) drawWords(context, sheet, words);

  drawForeground(scene, images, sheet, tinted.glass, seed, poses, moment);
  context.drawImage(applyLight(scene), 0, 0);
  // The house can reach the name on a small phone, and would hide its letters.
  if (layout.isNarrow) drawWords(context, sheet, words);
  if (settings.life === "night") drawOwlEyes(context, scene, time);
  drawCabinLights(context, scene, sheet, settings, poses.doorOpenness);
  if (poses.human.isInside) {
    drawPeekingCamper(context, scene, sheet, time - blazedAt);
  }
  drawGlows(context, scene, sheet, settings, lights, time, blaze);

  drawPuddle(
    puddle,
    { sheet, sky: images.sky },
    layout,
    settings,
    poses.rhino,
    time
  );
  // The rhino stands in front of the water, so it is cut out of the reflection.
  puddle.globalCompositeOperation = "destination-out";
  drawSprite(
    puddle,
    sheet,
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
    time - pettedAt
  );
  if (poses.rhino.isAsleep) {
    drawSnores(context, layout.rhino.x + 62, layout.rhino.y - 36, time);
  }
}

type Word = { name: SpriteName; x: number; y: number };

export type SceneSpots = {
  rhino: { x: number; y: number };
  human: { x: number; y: number };
  fire: { x: number; y: number };
  orb: { x: number; y: number };
};

type SceneOptions = {
  canvas: HTMLCanvasElement;
  sheet: HTMLImageElement;
  title: HTMLElement;
  onSpotsChange: (spots: SceneSpots) => void;
};

function readPixelSize(canvas: HTMLCanvasElement) {
  return parseFloat(getComputedStyle(canvas).getPropertyValue("--pixel"));
}

export function startScene({
  canvas,
  sheet,
  title,
  onSpotsChange
}: SceneOptions) {
  const frame = canvas.parentElement;
  const context = canvas.getContext("2d");
  const seed = Math.floor(Math.random() * 1000);
  const lights = createLights();
  const tinted = {
    shadow: tintImage(sheet, atlasSize.width, atlasSize.height, "#1a1433", 1),
    glass: tintImage(sheet, atlasSize.width, atlasSize.height, "#8fbfd6", 1)
  };
  const startedAt = performance.now() / 1000;
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    scene: null as World,
    images: null as PeriodImages,
    words: [] as Word[],
    period: "",
    periodChangedAt: -10,
    pettedAt: -10,
    wavedAt: -10,
    blazedAt: -100,
    darkAt: Infinity,
    bird: createBird(),
    pointer: null as Moment["pointer"],
    isVisible: true,
    lastFrameAt: 0,
    request: 0
  };

  const getTime = () => performance.now() / 1000 - startedAt;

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

  const isEveryoneHiding = () =>
    getTime() - state.blazedAt < getBlazeSeconds(state.scene.layout);

  function sendBirdHome(restSeconds: number) {
    state.bird = sendBird(
      state.scene.layout,
      state.bird,
      getTime(),
      "nest",
      restSeconds
    );
  }

  function reportSpots() {
    const { layout } = state.scene;
    const orb = getOrbSpot(layout, state.images.settings);
    onSpotsChange({
      rhino: { x: layout.rhino.x + 6, y: layout.rhino.y },
      human: { x: layout.human.x - 3, y: layout.human.y },
      fire: { x: layout.fire.x, y: layout.fire.y + 8 },
      orb: { x: orb.x, y: orb.y + 18 }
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
    reportSpots();
  }

  function draw() {
    const time = getTime();
    const { period } = document.documentElement.dataset;
    if (period !== state.period) changePeriod(period);

    const isDark = time >= state.darkAt;
    state.bird = moveBird(state.scene.layout, state.bird, time, isDark);
    const { scene, images, words, pointer } = state;
    context.imageSmoothingEnabled = false;
    drawFrame(context, scene, images, sheet, tinted, lights, words, seed, {
      time,
      pettedAt: state.pettedAt,
      wavedAt: state.wavedAt,
      blazedAt: state.blazedAt,
      darkAt: state.darkAt,
      bird: state.bird,
      pointer
    });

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
    petRhino() {
      if (isEveryoneHiding()) return;
      state.pettedAt = getTime();
      if (state.bird.perch === "rhino") sendBirdHome(40);
    },
    greetHuman() {
      if (isEveryoneHiding()) return;
      state.wavedAt = getTime();
      if (state.bird.perch === "hat") sendBirdHome(40);
    },
    feedFire() {
      if (isEveryoneHiding()) return false;
      state.blazedAt = getTime();
      sendBirdHome(getBlazeSeconds(state.scene.layout));
      return true;
    },
    stop() {
      cancelAnimationFrame(state.request);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      periodObserver.disconnect();
      window.removeEventListener("pointermove", movePointer);
    }
  };
}
