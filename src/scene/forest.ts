import { atlas, type SpriteName } from "@/scene/atlas";
import type { SceneLayout } from "@/scene/layout";
import { randomAt, randomBetween } from "@/scene/random";
import { getWind } from "@/scene/wind";

type Tree = {
  name: SpriteName;
  x: number;
  y: number;
  scale: number;
  isFlipped: boolean;
};

const pines: SpriteName[] = ["pine1", "pine2", "pine3", "pine4", "pine5"];
const stripHeight = 3;

function createTree(
  seed: number,
  index: number,
  x: number,
  y: number,
  scale: number
): Tree {
  return {
    name: pines[Math.floor(randomAt(seed, index) * pines.length)],
    x,
    y,
    scale: scale * randomBetween(seed, index + 50, 0.82, 1.15),
    isFlipped: randomAt(seed, index + 90) > 0.5
  };
}

function sortByDepth(trees: Tree[]) {
  return [...trees].sort((first, second) => first.y - second.y);
}

export function createForest(layout: SceneLayout, seed: number) {
  const { width, horizon, ground, isNarrow } = layout;
  const farCount = Math.ceil(width / 13);
  const middleCount = Math.ceil(width / 38);

  const far = Array.from({ length: farCount }, (_, index) =>
    createTree(
      seed + 1,
      index,
      index * 13 + randomBetween(seed, index + 500, -6, 6),
      horizon + randomBetween(seed, index + 700, 1, 5),
      0.27
    )
  );
  const middle = Array.from({ length: middleCount }, (_, index) =>
    createTree(
      seed + 2,
      index,
      index * 38 + randomBetween(seed, index + 600, -15, 15),
      horizon + randomBetween(seed, index + 800, 6, 14),
      0.46
    )
  );
  const near = [
    { x: 0.02, y: 0.3, scale: isNarrow ? 0.55 : 0.92, name: pines[4] },
    { x: 0.13, y: 0.2, scale: isNarrow ? 0.45 : 0.66, name: pines[3] },
    { x: 1, y: 0.34, scale: isNarrow ? 0.6 : 0.95, name: pines[1] },
    { x: 0.93, y: 0.18, scale: isNarrow ? 0.45 : 0.7, name: pines[2] }
  ].map((tree, index) => ({
    ...tree,
    x: tree.x * width + randomBetween(seed, index + 900, -8, 8),
    y: horizon + ground * tree.y,
    isFlipped: randomAt(seed, index + 950) > 0.5
  }));

  return {
    far: sortByDepth(far),
    middle: sortByDepth(middle),
    near: sortByDepth(near)
  };
}

export type Forest = ReturnType<typeof createForest>;

// Each branch moves a little on its own while the whole tree leans with the gust.
export function drawTree(
  context: CanvasRenderingContext2D,
  sheet: CanvasImageSource,
  tree: Tree,
  time: number
) {
  const sprite = atlas[tree.name];
  const wind = getWind(tree.x, time);
  const stripCount = Math.ceil(sprite.height / stripHeight);

  context.save();
  context.translate(Math.round(tree.x), Math.round(tree.y));
  if (tree.isFlipped) context.scale(-1, 1);
  const direction = tree.isFlipped ? -1 : 1;

  Array.from({ length: stripCount }, (_, index) => index * stripHeight).forEach(
    (top) => {
      const heightAboveRoots = 1 - top / sprite.height;
      const lean = wind * 9 * heightAboveRoots ** 1.7;
      const rustle =
        Math.sin(time * 2.7 + top * 0.16 + tree.x) *
        wind *
        1.5 *
        Math.min(1, heightAboveRoots * 4);
      const rows = Math.min(stripHeight, sprite.height - top);
      const drawnTop = Math.round((top - sprite.anchorY) * tree.scale);
      const drawnBottom = Math.round(
        (top + rows - sprite.anchorY) * tree.scale
      );

      context.drawImage(
        sheet,
        sprite.x,
        sprite.y + top,
        sprite.width,
        rows,
        Math.round(
          (-sprite.anchorX + (lean + rustle) * direction) * tree.scale
        ),
        drawnTop,
        Math.round(sprite.width * tree.scale),
        drawnBottom - drawnTop
      );
    }
  );
  context.restore();
}

export function drawMountains(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  colors: string[]
) {
  colors.forEach((color, layer) => {
    context.fillStyle = color;
    Array.from({ length: layout.width }, (_, x) => x).forEach((x) => {
      const position = x / (62 - layer * 18) + layer * 7;
      const peaks =
        Math.abs(Math.sin(position)) * 24 +
        Math.abs(Math.sin(position * 2.3 + 1)) * 11 +
        Math.abs(Math.sin(position * 7.1)) * 3;
      const height = Math.round((peaks + 16) * (1 - layer * 0.38));
      context.fillRect(x, layout.horizon - height, 1, height + 8);
    });
  });
}
