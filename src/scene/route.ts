import type { Spot } from "@/scene/layout";
import { clamp, easeInOut } from "@/scene/random";

// The ground is seen at a low angle, so one step up the screen is a long way to walk.
const depthStretch = 4;
const stepLength = 2;
const mostSteps = 1500;

export const directionCount = 32;

export type Place = Spot & { scale: number; direction: number };
export type Obstacle = Spot & { radiusX: number; radiusY: number };

type Way = {
  stops: Spot[];
  turningRadius: number;
  obstacles: Obstacle[];
  getScale: (y: number) => number;
};

// 0 faces right, a quarter round the viewer, half way left and three quarters away.
export function getDirection(across: number, down: number) {
  const angle = Math.atan2(down * depthStretch, across);
  const step = Math.round((angle / (Math.PI * 2)) * directionCount);
  return (step + directionCount) % directionCount;
}

// Falls and flights are too quick to need more than half of the directions.
export function getCoarseDirection(direction: number) {
  return Math.round(direction / 2) % (directionCount / 2);
}

function pushOut(spot: Spot, { x, y, radiusX, radiusY }: Obstacle) {
  const across = (spot.x - x) / radiusX;
  const down = (spot.y - y) / radiusY;
  const distance = Math.hypot(across, down);
  if (distance >= 1) return spot;
  return {
    x: x + (across / distance) * radiusX,
    y: y + (down / distance) * radiusY
  };
}

function findWay(from: Place, way: Way) {
  const { stops, turningRadius, obstacles, getScale } = way;
  const walker = {
    x: from.x,
    y: from.y,
    angle: (from.direction / directionCount) * Math.PI * 2
  };
  const spots: Spot[] = [{ x: from.x, y: from.y }];

  const getDistance = (stop: Spot) =>
    Math.hypot(stop.x - walker.x, (stop.y - walker.y) * depthStretch) /
    getScale(walker.y);
  const takeStep = (stop: Spot) => {
    const target = Math.atan2(
      (stop.y - walker.y) * depthStretch,
      stop.x - walker.x
    );
    const turn = Math.atan2(
      Math.sin(target - walker.angle),
      Math.cos(target - walker.angle)
    );
    // Turns tighter when a stop is close, or it would circle around it forever.
    const sharpest =
      stepLength * Math.max(1 / turningRadius, 2.4 / getDistance(stop));
    walker.angle += clamp(turn, -sharpest, sharpest);

    const step = stepLength * getScale(walker.y);
    const { x, y } = obstacles.reduce(pushOut, {
      x: walker.x + Math.cos(walker.angle) * step,
      y: walker.y + (Math.sin(walker.angle) * step) / depthStretch
    });
    walker.x = x;
    walker.y = y;
    spots.push({ x, y });
  };

  stops.forEach((stop, index) => {
    const nearEnough = index === stops.length - 1 ? stepLength : stepLength * 4;
    while (getDistance(stop) > nearEnough && spots.length < mostSteps) {
      takeStep(stop);
    }
  });
  return [...spots, stops[stops.length - 1]];
}

function smoothWay(spots: Spot[]) {
  return spots.map((_, index) => {
    const reach = Math.min(index, spots.length - 1 - index, 5);
    const nearby = spots.slice(index - reach, index + reach + 1);
    const getMiddle = (key: "x" | "y") =>
      nearby.reduce((sum, spot) => sum + spot[key], 0) / nearby.length;
    return { x: getMiddle("x"), y: getMiddle("y") };
  });
}

export function createRoute(from: Place, way: Way) {
  const spots = smoothWay(findWay(from, way));
  const isTooShortToTurn = spots.length < 6;
  const gaps = spots.slice(1).map((spot, index) => {
    const across = spot.x - spots[index].x;
    const down = spot.y - spots[index].y;
    const scale = way.getScale(spot.y);
    return {
      length: Math.hypot(across, down * depthStretch) / scale,
      direction: isTooShortToTurn ? from.direction : getDirection(across, down)
    };
  });
  const start = { ...from, at: 0 };
  const steps = gaps.reduce(
    (walked, { length, direction }, index) => {
      const spot = spots[index + 1];
      const at = walked[index].at + length;
      walked.push({ ...spot, scale: way.getScale(spot.y), direction, at });
      return walked;
    },
    [start]
  );
  return { steps, length: steps[steps.length - 1].at };
}

export type Route = ReturnType<typeof createRoute>;

// The distance is measured on the ground, so far away the same steps look smaller.
export function getRouteSpot({ steps }: Route, distance: number): Place {
  const found = steps.findIndex(({ at }) => at > distance);
  if (found < 0) return steps[steps.length - 1];

  const from = steps[Math.max(0, found - 1)];
  const to = steps[found];
  const progress = clamp((distance - from.at) / (to.at - from.at), 0, 1);
  const mix = (key: "x" | "y" | "scale") =>
    from[key] + (to[key] - from[key]) * progress;
  return {
    x: mix("x"),
    y: mix("y"),
    scale: mix("scale"),
    direction: to.direction
  };
}

export function getTravelled(route: Route, progress: number) {
  return route.length * (progress * 0.55 + easeInOut(progress) * 0.45);
}
