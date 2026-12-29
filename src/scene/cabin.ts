import { drawSprite } from "@/scene/draw-sprite";
import type { SceneLayout } from "@/scene/layout";
import { randomAt, randomBetween } from "@/scene/random";

const leftCorner = { x: -89, y: -12 };
const frontCorner = { x: -44, y: 3 };
const rightCorner = { x: 89, y: -10 };

// Where the stone base meets the ground, following the corners of the picture.
function getBaseHeight(x: number) {
  const [start, end] =
    x < frontCorner.x ? [leftCorner, frontCorner] : [frontCorner, rightCorner];
  const progress = (x - start.x) / (end.x - start.x);
  return start.y + (end.y - start.y) * progress;
}

function isDoorstep(x: number) {
  return x > -5 && x < 31;
}

export function createCabinBlades({ cabin }: SceneLayout, seed: number) {
  const colors = ["#23503c", "#2f6146", "#3f7a4b", "#5a9651"];

  return Array.from({ length: 230 }, (_, index) => {
    const x = Math.round(randomBetween(seed + 60, index, -93, 93));
    const closeness = randomAt(seed + 61, index);
    const isNearCorner = [leftCorner, frontCorner, rightCorner].some(
      (corner) => Math.abs(corner.x - x) < 9
    );
    return {
      x,
      drop: 1 + closeness * 6,
      height: Math.round(
        randomBetween(seed + 62, index, 4, 8) + (isNearCorner ? 5 : 0)
      ),
      color: colors[Math.floor(closeness * colors.length)]
    };
  })
    .filter(({ x }) => !isDoorstep(x))
    .map(({ x, drop, height, color }) => ({
      x: cabin.x + x,
      y: Math.round(cabin.y + getBaseHeight(x) + drop),
      height,
      color
    }))
    .sort((first, second) => first.y - second.y);
}

export function drawCabinShadow(
  context: CanvasRenderingContext2D,
  { cabin }: SceneLayout
) {
  context.fillStyle = "#12241f";
  Array.from({ length: 190 }, (_, index) => index - 95).forEach((x) =>
    [10, 7, 4].forEach((depth) => {
      const edge = Math.min(1, (95 - Math.abs(x)) / 12);
      context.globalAlpha = 0.24;
      context.fillRect(
        cabin.x + x,
        Math.round(cabin.y + getBaseHeight(x) - 4),
        1,
        Math.round((depth + 4) * edge)
      );
    })
  );
  context.globalAlpha = 1;
}

export function getDoorFrame(openness: number) {
  return Math.round(openness * 4);
}

export function drawCabin(
  context: CanvasRenderingContext2D,
  sheet: CanvasImageSource,
  windows: CanvasImageSource,
  { cabin }: SceneLayout,
  doorOpenness: number
) {
  const door = { frame: getDoorFrame(doorOpenness) };

  drawSprite(context, sheet, "cabin", cabin.x, cabin.y);
  drawSprite(context, sheet, "cabinDoor", cabin.x, cabin.y, door);
  drawSprite(context, sheet, "nest", cabin.x, cabin.y);
  drawSprite(context, windows, "cabinLights", cabin.x, cabin.y);
  drawSprite(context, windows, "cabinDoorLights", cabin.x, cabin.y, door);
}
