import type { Spot } from "@/scene/layout";
import { easeInOut } from "@/scene/random";

const sampleCount = 24;
// The ground is seen at a low angle, so one step up the screen is a long way to walk.
const depthStretch = 4;

export const directionCount = 16;

// 0 faces right, 4 the viewer, 8 left and 12 away, like the frames in the pictures.
export function getDirection(across: number, down: number) {
  const angle = Math.atan2(down * depthStretch, across);
  const step = Math.round((angle / (Math.PI * 2)) * directionCount);
  return (step + directionCount) % directionCount;
}

function getCurvePoint(from: Spot, bend: Spot, to: Spot, progress: number) {
  const rest = 1 - progress;
  const mix = (start: number, middle: number, end: number) =>
    rest * rest * start +
    2 * rest * progress * middle +
    progress * progress * end;
  return { x: mix(from.x, bend.x, to.x), y: mix(from.y, bend.y, to.y) };
}

// A curved way over the ground. Its length is measured on the ground, so steps
// get shorter on the screen in the distance.
export function createRoute(
  from: Spot,
  bend: Spot,
  to: Spot,
  getScale: (y: number) => number
) {
  const spots = Array.from({ length: sampleCount + 1 }, (_, index) => {
    const { x, y } = getCurvePoint(from, bend, to, index / sampleCount);
    return { x, y, scale: getScale(y) };
  });
  const gaps = spots.slice(1).map((spot, index) => {
    const previous = spots[index];
    const across = spot.x - previous.x;
    const down = spot.y - previous.y;
    return {
      length:
        Math.hypot(across, down * depthStretch) /
        ((spot.scale + previous.scale) / 2),
      direction: getDirection(across, down)
    };
  });
  return {
    spots,
    gaps,
    length: gaps.reduce((sum, gap) => sum + gap.length, 0)
  };
}

export type Route = ReturnType<typeof createRoute>;

export function getRouteSpot({ spots, gaps }: Route, distance: number) {
  const ends = gaps.map((_, index) =>
    gaps.slice(0, index + 1).reduce((sum, gap) => sum + gap.length, 0)
  );
  const found = ends.findIndex((end) => distance < end);
  const index = found < 0 ? gaps.length - 1 : found;

  const from = spots[index];
  const to = spots[index + 1];
  const { length, direction } = gaps[index];
  const left = ends[index] - distance;
  const progress = length > 0 ? Math.min(1, 1 - left / length) : 1;
  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
    scale: from.scale + (to.scale - from.scale) * progress,
    direction
  };
}

// Picks up speed at the start and slows down at the end, like a real walk.
export function getTravelled(route: Route, progress: number) {
  return route.length * (progress * 0.6 + easeInOut(progress) * 0.4);
}
