import { clamp } from "@/scene/random";

export type Spot = { x: number; y: number };

export function createLayout(width: number, height: number) {
  const ground = Math.round(clamp(height * 0.36, 80, 160));
  const horizon = height - ground;
  const isNarrow = width < 300;

  const place = (across: number, down: number): Spot => ({
    x: Math.round(width * across),
    y: Math.round(horizon + ground * down)
  });

  const fire = isNarrow ? place(0.7, 0.54) : place(0.52, 0.74);
  const rhino = isNarrow
    ? place(0.31, 0.74)
    : { x: fire.x - 118, y: fire.y - 8 };
  const human = isNarrow ? place(0.9, 0.51) : { x: fire.x + 52, y: fire.y };
  const cabin = isNarrow ? place(0.5, 0.28) : place(0.77, 0.27);
  const lamp = isNarrow ? place(0.13, 0.46) : place(0.93, 0.56);

  return {
    width,
    height,
    ground,
    horizon,
    isNarrow,
    fire,
    rhino,
    human,
    cabin,
    lamp,
    // Behind the corner of the cabin, or in front of it when there is no room.
    hideout: isNarrow
      ? { x: cabin.x - 46, y: cabin.y + 14, peek: 0 }
      : { x: cabin.x - 48, y: cabin.y - 14, peek: 33 },
    door: { x: cabin.x + 14, y: cabin.y + 3 },
    chimney: { x: cabin.x + 28, y: cabin.y - 160 },
    puddle: {
      x: rhino.x + 46,
      y: rhino.y + 13,
      radiusX: isNarrow ? 30 : 42,
      radiusY: isNarrow ? 8 : 10
    }
  };
}

// The ground rises and falls a little, so the woods don't stand on a ruler.
export function getHorizonAt(layout: SceneLayout, x: number) {
  return Math.round(
    layout.horizon + Math.sin(x * 0.031) * 3 + Math.sin(x * 0.083 + 2) * 1.6
  );
}

export type SceneLayout = ReturnType<typeof createLayout>;

export function getPuddleHalfWidth(
  puddle: SceneLayout["puddle"],
  row: number,
  side: number
) {
  const fromCenter = row / puddle.radiusY;
  if (Math.abs(fromCenter) >= 1) return 0;

  const wobble = 1 + Math.sin(fromCenter * 4 + side * 1.7) * 0.13;
  return Math.round(
    puddle.radiusX * Math.sqrt(1 - fromCenter * fromCenter) * wobble
  );
}

export function isInPuddle(
  puddle: SceneLayout["puddle"],
  x: number,
  y: number,
  margin: number
) {
  const horizontal = (x - puddle.x) / (puddle.radiusX + margin);
  const vertical = (y - puddle.y) / (puddle.radiusY + margin * 0.5);
  return Math.hypot(horizontal, vertical) < 1;
}

export function getPathEdges(layout: SceneLayout, y: number) {
  const progress = (y - layout.door.y) / (layout.height - layout.door.y);
  if (progress < 0) return null;

  const center =
    layout.door.x +
    Math.sin(progress * 2.6) * (layout.isNarrow ? -30 : 26) +
    progress * 8;
  const halfWidth = 12 + progress * 16 + Math.sin(y * 0.7) * 1.2;
  return { left: center - halfWidth, right: center + halfWidth };
}

export function isOnPath(layout: SceneLayout, x: number, y: number) {
  const edges = getPathEdges(layout, y);
  if (!edges) return false;
  return x > edges.left && x < edges.right;
}
