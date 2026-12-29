import {
  createContext,
  getDither,
  mixColors,
  paintPixels,
  readColor
} from "@/scene/canvas-tools";
import {
  getHorizonAt,
  getPathEdges,
  isInPuddle,
  isOnPath,
  type SceneLayout
} from "@/scene/layout";
import { randomAt, randomBetween } from "@/scene/random";
import { getWind } from "@/scene/wind";

const groundColors = [
  "#a8c878",
  "#8fb868",
  "#74a45b",
  "#5b8f52",
  "#467a4b",
  "#376646"
].map(readColor);
const pathColors = ["#a67c5b", "#c79a6d", "#e0b985"].map(readColor);
const mudColor = readColor("#5a5145");
const bladeColors = ["#2f6146", "#3f7a4b", "#5a9651", "#7fb45c", "#a5cc6d"];

const flowerKinds = [
  { petals: "#fff6e0", center: "#f3b63f" },
  { petals: "#f07a6a", center: "#5a2438" },
  { petals: "#8f9cf0", center: "#fff1c4" },
  { petals: "#f7a8b8", center: "#fff6e0" },
  { petals: "#ffd257", center: "#c0672f" }
];

export function createMeadow(layout: SceneLayout, seed: number) {
  const context = createContext(layout.width, layout.height);
  const { horizon, ground, puddle } = layout;

  paintPixels(context, (x, y) => {
    if (y < getHorizonAt(layout, x)) return null;
    if (isInPuddle(puddle, x, y, 3)) return mudColor;

    const dither = getDither(x, y);
    const edges = getPathEdges(layout, y);
    if (edges && x > edges.left + dither * 3 && x < edges.right - dither * 3) {
      const grain = randomAt(seed + y, x);
      const side = (x - edges.left) / (edges.right - edges.left);
      return pathColors[Math.min(2, Math.floor(side * 2 + grain * 0.7 + 0.4))];
    }

    const depth = Math.max(0, (y - horizon) / ground) ** 0.72;
    const patches =
      Math.sin(x * 0.043 + seed) * Math.sin(y * 0.11 + x * 0.02) * 0.09;
    const shade = y - getHorizonAt(layout, x) < 5 + dither * 7 ? 0.45 : 0;
    const position = Math.max(
      0,
      Math.min(0.999, depth + shade + patches + (dither - 0.5) * 0.14)
    );
    const index = Math.floor(position * groundColors.length);
    return randomAt(seed + x, y) > 0.965
      ? mixColors(groundColors[index], groundColors[0], 0.3)
      : groundColors[index];
  });
  return context.canvas;
}

function isFreeGround(layout: SceneLayout, x: number, y: number) {
  if (isInPuddle(layout.puddle, x, y, 4)) return false;
  if (isOnPath(layout, x, y)) return false;
  return Math.hypot((x - layout.fire.x) / 30, (y - layout.fire.y) / 13) > 1;
}

export function createBlades(layout: SceneLayout, seed: number) {
  const count = Math.round((layout.width * layout.ground) / 34);
  const scattered = Array.from({ length: count }, (_, index) => {
    const depth = randomAt(seed + 5, index) ** 0.8;
    return {
      x: Math.floor(randomAt(seed + 6, index) * layout.width),
      y: Math.floor(layout.horizon + 5 + depth * (layout.ground - 5)),
      height: Math.round(2 + depth * 4 + randomAt(seed + 7, index) * 3),
      color:
        bladeColors[Math.floor(randomAt(seed + 8, index) * bladeColors.length)]
    };
  }).filter(({ x, y }) => isFreeGround(layout, x, y));

  const foreground = Array.from(
    { length: Math.round(layout.width * 1.3) },
    (_, index) => ({
      x: Math.floor(randomAt(seed + 9, index) * layout.width),
      y: layout.height,
      height: Math.round(4 + randomAt(seed + 10, index) ** 2 * 15),
      color: bladeColors[Math.floor(randomAt(seed + 11, index) * 3)]
    })
  );

  return [...scattered, ...foreground].sort(
    (first, second) => first.y - second.y
  );
}

export type Blade = ReturnType<typeof createBlades>[number];

export function createFlowers(layout: SceneLayout, seed: number) {
  const patchCount = Math.round(layout.width / 34);

  return Array.from({ length: patchCount }, (_, patch) => {
    const centerX = randomAt(seed + 20, patch) * layout.width;
    const depth = randomBetween(seed + 21, patch, 0.2, 0.97);
    const kind = Math.floor(randomAt(seed + 22, patch) * flowerKinds.length);
    const size = Math.round(randomBetween(seed + 23, patch, 2, 9));

    return Array.from({ length: size }, (_, index) => {
      const key = patch * 20 + index;
      return {
        x: Math.round(centerX + randomBetween(seed + 24, key, -17, 17)),
        y: Math.round(
          layout.horizon +
            layout.ground * depth +
            randomBetween(seed + 25, key, -6, 6)
        ),
        height: Math.round(3 + depth * randomBetween(seed + 26, key, 3, 9)),
        kind:
          randomAt(seed + 27, key) > 0.82
            ? flowerKinds[key % flowerKinds.length]
            : flowerKinds[kind],
        isLarge: depth > 0.45
      };
    });
  })
    .flat()
    .filter(({ x, y }) => isFreeGround(layout, x, y))
    .sort((first, second) => first.y - second.y);
}

export type Flower = ReturnType<typeof createFlowers>[number];

export function drawBlades(
  context: CanvasRenderingContext2D,
  blades: Blade[],
  time: number
) {
  blades.forEach(({ x, y, height, color }) => {
    const bend = getWind(x, time) * height * 0.62;
    const lower = Math.ceil(height / 2);
    context.fillStyle = color;
    context.fillRect(x, y - lower, 1, lower);
    context.fillRect(
      x + Math.round(bend * 0.45),
      y - height + 1,
      1,
      height - lower
    );
    context.fillRect(x + Math.round(bend), y - height, 1, 1);
  });
}

export function drawFlowers(
  context: CanvasRenderingContext2D,
  flowers: Flower[],
  time: number
) {
  flowers.forEach(({ x, y, height, kind, isLarge }) => {
    const nod = Math.sin(time * 2.1 + x) * 0.7;
    const bend = Math.round(getWind(x, time) * height * 0.5 + nod);
    const top = y - height;

    context.fillStyle = "#3f7a4b";
    context.fillRect(x, y - Math.ceil(height / 2), 1, Math.ceil(height / 2));
    context.fillRect(x + Math.round(bend / 2), top, 1, Math.ceil(height / 2));
    context.fillStyle = kind.petals;
    if (isLarge) {
      context.fillRect(x + bend - 1, top - 1, 3, 1);
      context.fillRect(x + bend, top - 2, 1, 3);
    } else {
      context.fillRect(x + bend, top - 1, 2, 1);
    }
    context.fillStyle = kind.center;
    if (isLarge) context.fillRect(x + bend, top - 1, 1, 1);
  });
}
