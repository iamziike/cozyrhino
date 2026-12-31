import type { Spot } from "@/scene/layout";
import {
  createRoute,
  directionCount,
  getRouteSpot,
  getTravelled,
  type Route
} from "@/scene/route";
import { clamp } from "@/scene/random";

type Place = Spot & { scale: number; direction: number };

type Leg<Move extends string> = {
  move: Move;
  seconds: number;
  from: Place;
  turn: number;
  route?: Route;
};

// Everything someone does from being scared until they are home again, planned
// from wherever they are. A new scare simply starts a new journey from there.
export type Journey<Move extends string> = {
  startedAt: number;
  legs: Leg<Move>[];
  place: Place;
};

export function startJourney<Move extends string>(
  startedAt: number,
  place: Place
): Journey<Move> {
  return { startedAt, legs: [], place };
}

export function addPause<Move extends string>(
  journey: Journey<Move>,
  move: Move,
  seconds: number
): Journey<Move> {
  const leg = { move, seconds, from: journey.place, turn: 0 };
  return { ...journey, legs: [...journey.legs, leg] };
}

export function addTurn<Move extends string>(
  journey: Journey<Move>,
  move: Move,
  direction: number,
  secondsPerStep: number
): Journey<Move> {
  const half = directionCount / 2;
  const { place } = journey;
  const difference = direction - place.direction + directionCount + half;
  const turn = (difference % directionCount) - half;
  const seconds = Math.abs(turn) * secondsPerStep;
  const leg = { move, seconds, from: place, turn };
  return {
    ...journey,
    legs: [...journey.legs, leg],
    place: { ...place, direction }
  };
}

export function addWalk<Move extends string>(
  journey: Journey<Move>,
  move: Move,
  speed: number,
  bend: Spot,
  to: Spot,
  getScale: (y: number) => number
): Journey<Move> {
  const route = createRoute(journey.place, bend, to, getScale);
  const seconds = route.length / speed;
  const leg = { move, seconds, from: journey.place, turn: 0, route };
  return {
    ...journey,
    legs: [...journey.legs, leg],
    place: getRouteSpot(route, route.length)
  };
}

export function getStartDirection(
  from: Spot,
  bend: Spot,
  to: Spot,
  getScale: (y: number) => number
) {
  return createRoute(from, bend, to, getScale).gaps[0].direction;
}

export function getJourneyEnd({ startedAt, legs }: Journey<string>) {
  return legs.reduce((end, leg) => end + leg.seconds, startedAt);
}

export function getLegStart(
  { startedAt, legs }: Journey<string>,
  index: number
) {
  return legs
    .slice(0, index)
    .reduce((start, leg) => start + leg.seconds, startedAt);
}

export function getJourneyPose<Move extends string>(
  journey: Journey<Move>,
  time: number
) {
  const ends = journey.legs.map((_, index) => getLegStart(journey, index + 1));
  const found = ends.findIndex((end) => time < end);
  const index = found < 0 ? ends.length - 1 : found;
  const { move, seconds, from, turn, route } = journey.legs[index];
  const age = time - getLegStart(journey, index);
  const progress = seconds > 0 ? clamp(age / seconds, 0, 1) : 1;
  const travelled = route ? getTravelled(route, progress) : 0;
  const turned = Math.round(turn * progress);
  const place = route
    ? getRouteSpot(route, travelled)
    : {
        ...from,
        direction: (from.direction + turned + directionCount) % directionCount
      };
  return { ...place, move, index, age, progress, travelled };
}
