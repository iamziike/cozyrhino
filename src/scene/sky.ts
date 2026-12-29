import {
  createContext,
  getDither,
  mixColors,
  paintPixels,
  readColor
} from "@/scene/canvas-tools";
import { atlas, type SpriteName } from "@/scene/atlas";
import type { SceneLayout } from "@/scene/layout";
import { drawLight, type Lights } from "@/scene/light";
import type { PeriodSettings } from "@/scene/periods";
import { randomAt, randomBetween } from "@/scene/random";

const colorSteps = 26;

// Clouds near the horizon are further away, so they are drawn first and seem slower.
const cloudLayers: { name: SpriteName; height: number; strength: number }[] = [
  { name: "cloud3", height: 0.5, strength: 0.85 },
  { name: "cloud2", height: 0.42, strength: 0.85 },
  { name: "cloud4", height: 0.3, strength: 0.7 },
  { name: "cloud6", height: 0.26, strength: 0.95 },
  { name: "cloud5", height: 0.14, strength: 0.85 },
  { name: "cloud1", height: 0.04, strength: 0.95 }
];

export function createSky(layout: SceneLayout, settings: PeriodSettings) {
  const context = createContext(layout.width, layout.height);
  const colors = settings.sky.map(readColor);

  paintPixels(context, (x, y) => {
    const progress = Math.min(1, y / layout.horizon);
    const step =
      Math.floor(progress * colorSteps + getDither(x, y)) / colorSteps;
    const position = Math.min(step, 0.999) * (colors.length - 1);
    const index = Math.floor(position);
    return mixColors(colors[index], colors[index + 1], position - index);
  });
  return context.canvas;
}

function createCloud(
  sheet: CanvasImageSource,
  name: SpriteName,
  settings: PeriodSettings
) {
  const { x, y, width, height } = atlas[name];
  const context = createContext(width, height);
  context.drawImage(sheet, x, y, width, height, 0, 0, width, height);
  const source = context.getImageData(0, 0, width, height).data;
  const shade = readColor(settings.cloudShade);
  const light = readColor(settings.cloudLight);

  paintPixels(context, (column, row) => {
    const start = (row * width + column) * 4;
    if (source[start + 3] === 0) return null;
    return mixColors(shade, light, Math.max(0.12, source[start] / 252));
  });
  return context.canvas;
}

export function createClouds(
  sheet: CanvasImageSource,
  settings: PeriodSettings
) {
  return cloudLayers.map(({ name }) => createCloud(sheet, name, settings));
}

function drawStars(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  strength: number,
  seed: number,
  time: number
) {
  Array.from({ length: Math.round(layout.width / 3.4) }).forEach((_, index) => {
    const brightness = randomAt(seed, index + 300);
    const twinkle =
      Math.sin(time * (0.6 + brightness * 2.4) + index) * 0.35 + 0.65;
    const y = randomAt(seed, index + 200) ** 1.4 * layout.horizon * 0.8;

    context.globalAlpha = strength * twinkle * (0.35 + brightness * 0.65);
    context.fillStyle = brightness > 0.8 ? "#ffe6bd" : "#dfe9ff";
    context.fillRect(
      Math.floor(randomAt(seed, index + 100) * layout.width),
      Math.floor(y),
      1,
      1
    );
  });
  context.globalAlpha = 1;
}

function drawShootingStar(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  seed: number,
  time: number
) {
  const turn = Math.floor(time / 40);
  const startsAt = randomBetween(seed + turn, 3, 4, 36);
  const progress = ((time % 40) - startsAt) / 0.7;
  if (progress < 0) return;
  if (progress > 1) return;

  const startX = randomBetween(seed + turn, 1, 0.1, 0.7) * layout.width;
  const startY = randomBetween(seed + turn, 2, 0.05, 0.3) * layout.horizon;
  Array.from({ length: 16 }).forEach((_, index) => {
    context.globalAlpha = (1 - index / 16) * (1 - progress);
    context.fillStyle = "#fff6e0";
    context.fillRect(
      Math.round(startX + progress * 90 - index),
      Math.round(startY + (progress * 90 - index) * 0.4),
      1,
      1
    );
  });
  context.globalAlpha = 1;
}

export function getOrbSpot(layout: SceneLayout, { orb }: PeriodSettings) {
  // On a phone the cabin fills the horizon, so the sun and moon use the corners.
  if (layout.isNarrow) {
    return { x: Math.round(layout.width * (orb.x < 0.5 ? 0.1 : 0.9)), y: 26 };
  }

  const isUpright = layout.height > layout.width;
  const height = isUpright ? Math.max(0.42, orb.y) : orb.y;
  return {
    x: Math.round(orb.x * layout.width),
    y: Math.round(height * layout.horizon)
  };
}

function drawOrbFace(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  settings: PeriodSettings
) {
  const { orb } = settings;
  const { x, y } = getOrbSpot(layout, settings);
  const radius = orb.isMoon ? 13 : 15;

  Array.from({ length: radius * 2 + 1 }, (_, index) => index - radius).forEach(
    (row) => {
      const halfWidth = Math.round(
        Math.sqrt(Math.max(0, (radius + 0.4) ** 2 - row * row))
      );
      context.fillStyle = orb.isMoon ? "#f5ecd2" : "#fff3c4";
      context.fillRect(x - halfWidth, y + row, halfWidth * 2 + 1, 1);
    }
  );
  if (!orb.isMoon) return;

  context.fillStyle = "#d9ccb4";
  [
    [-6, -5, 4, 3],
    [-7, -4, 6, 1],
    [3, 2, 5, 4],
    [4, 1, 3, 6],
    [-3, 6, 3, 2],
    [5, -7, 2, 2],
    [-9, 3, 2, 2]
  ].forEach(([left, top, width, height]) =>
    context.fillRect(x + left, y + top, width, height)
  );
}

function drawOrb(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  settings: PeriodSettings,
  lights: Lights
) {
  const { orb } = settings;
  const { x, y } = getOrbSpot(layout, settings);

  drawLight(
    context,
    orb.isMoon ? lights.moon : lights.orb,
    x,
    y,
    orb.isMoon ? 0.5 : 0.55
  );
  drawOrbFace(context, layout, settings);
}

export function drawSky(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  settings: PeriodSettings,
  lights: Lights,
  images: { sky: HTMLCanvasElement; clouds: HTMLCanvasElement[] },
  seed: number,
  time: number
) {
  context.drawImage(images.sky, 0, 0);
  drawStars(context, layout, settings.stars, seed, time);
  if (settings.life === "night") drawShootingStar(context, layout, seed, time);
  drawOrb(context, layout, settings, lights);
  drawClouds(context, layout, images.clouds, seed, time);

  // A second, fainter pass lets the sun and moon shine through passing clouds.
  context.globalAlpha = 0.4;
  drawOrbFace(context, layout, settings);
  context.globalAlpha = 1;
}

function drawClouds(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  clouds: HTMLCanvasElement[],
  seed: number,
  time: number
) {
  // Moving by screen pixels instead of the bigger art pixels keeps the slow drift smooth.
  const pixel = context.getTransform().a;

  cloudLayers.forEach(({ height, strength }, index) => {
    const cloud = clouds[index];
    const distance = layout.width + cloud.width;
    const speed = 2.8 - height * 3;
    const place = (index * 0.382 + randomAt(seed, index + 40) * 0.15) % 1;
    const x = ((place * distance + time * speed) % distance) - cloud.width;

    context.globalAlpha = strength;
    context.drawImage(
      cloud,
      Math.round(x * pixel) / pixel,
      Math.round(height * layout.horizon)
    );
  });
  context.globalAlpha = 1;
}
