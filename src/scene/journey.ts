import { clamp } from "@/scene/random";
import {
  createRoute,
  directionCount,
  getRouteSpot,
  getTravelled,
  type Place,
  type Route
} from "@/scene/route";

type Leg<Move extends string> = {
  move: Move;
  startsAt: number;
  endsAt: number;
  from: Place;
  turn: number;
  route?: Route;
};

export type Journey<Move extends string> = {
  legs: Leg<Move>[];
  endsAt: number;
  place: Place;
};

export function startJourney<Move extends string>(
  startsAt: number,
  place: Place
): Journey<Move> {
  return { legs: [], endsAt: startsAt, place };
}

export function addPause<Move extends string>(
  { legs, endsAt, place }: Journey<Move>,
  move: Move,
  seconds: number
): Journey<Move> {
  const end = endsAt + seconds;
  const leg = { move, startsAt: endsAt, endsAt: end, from: place, turn: 0 };
  return { legs: [...legs, leg], endsAt: end, place };
}

export function addTurn<Move extends string>(
  { legs, endsAt, place }: Journey<Move>,
  move: Move,
  direction: number,
  secondsPerStep: number
): Journey<Move> {
  const half = directionCount / 2;
  const difference = direction - place.direction + directionCount + half;
  const turn = (difference % directionCount) - half;
  const end = endsAt + Math.abs(turn) * secondsPerStep;
  const leg = { move, startsAt: endsAt, endsAt: end, from: place, turn };
  return {
    legs: [...legs, leg],
    endsAt: end,
    place: { ...place, direction }
  };
}

type Walk = Parameters<typeof createRoute>[1] & { speed: number };

export function addWalk<Move extends string>(
  { legs, endsAt, place }: Journey<Move>,
  move: Move,
  { speed, ...way }: Walk
): Journey<Move> {
  const route = createRoute(place, way);
  const end = endsAt + route.length / speed;
  const leg = {
    move,
    startsAt: endsAt,
    endsAt: end,
    from: place,
    turn: 0,
    route
  };
  return {
    legs: [...legs, leg],
    endsAt: end,
    place: getRouteSpot(route, route.length)
  };
}

export function findLeg<Move extends string>(
  { legs }: Journey<Move>,
  move: Move
) {
  return legs.find((leg) => leg.move === move);
}

export function stayUntil<Move extends string>(
  journey: Journey<Move>,
  move: Move,
  time: number
): Journey<Move> {
  const waiting = findLeg(journey, move);
  const extra = Math.max(0, time - waiting.endsAt);
  const legs = journey.legs.map((leg) => ({
    ...leg,
    startsAt: leg.startsAt + (leg.startsAt >= waiting.endsAt ? extra : 0),
    endsAt: leg.endsAt + (leg.endsAt >= waiting.endsAt ? extra : 0)
  }));
  return { ...journey, legs, endsAt: journey.endsAt + extra };
}

export function getJourneyPose<Move extends string>(
  { legs }: Journey<Move>,
  time: number
) {
  const { move, startsAt, endsAt, from, turn, route } =
    legs.find((leg) => time < leg.endsAt) ?? legs[legs.length - 1];
  const age = time - startsAt;
  const seconds = endsAt - startsAt;
  const progress = seconds > 0 ? clamp(age / seconds, 0, 1) : 1;
  const travelled = route ? getTravelled(route, progress) : 0;
  const turned = from.direction + Math.round(turn * progress);
  const place = route
    ? getRouteSpot(route, travelled)
    : { ...from, direction: (turned + directionCount) % directionCount };
  return {
    ...place,
    move,
    age,
    left: endsAt - time,
    progress,
    travelled,
    distance: route?.length ?? 0
  };
}

// Fits whole strides into the way, so everyone arrives on the same foot.
export function getStepFrame(
  { travelled, distance }: { travelled: number; distance: number },
  stride: number,
  frameCount: number,
  firstStep = 0
) {
  if (distance === 0) return 0;
  const strides = Math.max(1, Math.round(distance / stride));
  const step = (travelled / distance) * strides + firstStep;
  return Math.floor(step * frameCount) % frameCount;
}
