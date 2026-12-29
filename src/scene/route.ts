import type { Spot } from "@/scene/layout";
import { easeInOut } from "@/scene/random";

const sampleCount = 24;
// The ground is seen at a low angle, so one step up the screen is a long way to walk.
const depthStretch = 4;

function getCurvePoint(from: Spot, bend: Spot, to: Spot, progress: number) {
  const rest = 1 - progress;
  const mix = (start: number, middle: number, end: number) =>
    rest * rest * start +
    2 * rest * progress * middle +
    progress * progress * end;
  return { x: mix(from.x, bend.x, to.x), y: mix(from.y, bend.y, to.y) };
}

// A curved way over the ground. Size depends on how far back a point is, and
// length is measured on the ground, so steps get shorter in the distance.
export function createRoute(
  from: Spot,
  bend: Spot,
  to: Spot,
  farScale: number
) {
  const spots = Array.from({ length: sampleCount + 1 }, (_, index) => {
    const { x, y } = getCurvePoint(from, bend, to, index / sampleCount);
    const depth = (from.y - y) / (from.y - to.y);
    return { x, y, scale: 1 - depth * (1 - farScale) };
  });
  const gaps = spots.slice(1).map((spot, index) => {
    const previous = spots[index];
    const across = spot.x - previous.x;
    const away = (spot.y - previous.y) * depthStretch;
    return Math.hypot(across, away) / ((spot.scale + previous.scale) / 2);
  });
  return { spots, gaps, length: gaps.reduce((sum, gap) => sum + gap, 0) };
}

type Route = ReturnType<typeof createRoute>;

export function getRouteSpot({ spots, gaps }: Route, distance: number) {
  const ends = gaps.map((_, index) =>
    gaps.slice(0, index + 1).reduce((sum, gap) => sum + gap, 0)
  );
  const index = ends.findIndex((end) => distance < end);
  if (index < 0) return spots[spots.length - 1];

  const from = spots[index];
  const to = spots[index + 1];
  const progress = 1 - (ends[index] - distance) / gaps[index];
  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
    scale: from.scale + (to.scale - from.scale) * progress
  };
}

// Picks up speed at the start and slows down at the end, like a real walk.
export function getTravelled(route: Route, progress: number) {
  return route.length * (progress * 0.6 + easeInOut(progress) * 0.4);
}
