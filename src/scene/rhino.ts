import type { SpriteName } from "@/scene/atlas";
import {
  addPause,
  addTurn,
  addWalk,
  findLeg,
  getJourneyPose,
  getStepFrame,
  type Journey,
  startJourney,
  stayUntil
} from "@/scene/journey";
import type { SceneLayout, Spot } from "@/scene/layout";
import { getProgress, isBlinking } from "@/scene/random";
import { getCoarseDirection, type Obstacle } from "@/scene/route";

type RhinoMove =
  | "wake"
  | "jump"
  | "flop"
  | "sit"
  | "run"
  | "hide"
  | "turn"
  | "walk"
  | "shiver"
  | "settle";

export type Rhino = {
  journey: Journey<RhinoMove> | null;
  pettedAt: number;
  stirredAt: number;
  scareCount: number;
};

export const cabinScale = 0.5;

const homeDirection = 2;
const peekDirection = 14;
const runStride = 84;
const walkStride = 58;

const jumpStart = 0.2;
const jumpLanding = 0.88;
const jumpSeconds = 1.3;
const liesDownAfter = 5;
const fallsAsleepAfter = 6.6;
const wakeSeconds = 0.55;

export function createRhino(): Rhino {
  return { journey: null, pettedAt: -100, stirredAt: -100, scareCount: 0 };
}

function getRhinoScale({ rhino, cabin }: SceneLayout, y: number) {
  const depth = getProgress(rhino.y - y, 0, rhino.y - cabin.y);
  return 1 - depth * (1 - cabinScale);
}

function getJumpFrame(age: number) {
  if (age < jumpStart) return 16;
  if (age < 0.34) return 17;
  if (age < 0.6) return 18;
  if (age < jumpLanding) return 19;
  if (age < 1.08) return 20;
  return 21;
}

function getJumpHeight(age: number) {
  const progress = getProgress(age, jumpStart, jumpLanding);
  return progress * (1 - progress) * 4 * 19;
}

function getRestingFrame(clock: number) {
  const breath = Math.floor(clock * 1.4) % 6;
  const moment = clock % 48;
  if (moment < 14 && isBlinking(clock, 1)) return 6;
  if (moment < 14 && isBlinking(clock * 0.7, 2)) return 7;
  if (moment < 14) return breath;
  if (moment < 16) return 9 + Math.floor(((moment - 14) / 2) * 5);
  if (moment < 26) return moment % 1.6 < 1.1 ? 14 : 15;
  if (moment < 28) return 14 - Math.floor(((moment - 26) / 2) * 5);
  return isBlinking(clock, 1) ? 6 : breath;
}

function getSleepingFrame(time: number, stirredAt: number) {
  const age = time - stirredAt;
  if (age > 2.2) return 4 + (Math.floor(time) % 6);
  return age > 0.25 && age < 1.8 ? 11 : 10;
}

function getHomePose(
  layout: SceneLayout,
  { journey, pettedAt, stirredAt }: Rhino,
  time: number,
  darkAt: number
) {
  const petAge = time - pettedAt;
  const homeAge = journey ? time - journey.endsAt : 100 + time;
  const clock = Math.min(petAge, homeAge);
  const isDark = time >= darkAt;
  const calmSeconds = Math.min(clock, time - darkAt);
  const pose = {
    ...layout.rhino,
    sprite: "rhino" as SpriteName,
    scale: 1,
    direction: homeDirection,
    height: 0,
    isHome: true,
    isDrinking: false,
    isAsleep: false,
    landedAgo: petAge - jumpLanding
  };

  if (petAge < jumpSeconds) {
    return {
      ...pose,
      frame: getJumpFrame(petAge),
      height: getJumpHeight(petAge)
    };
  }
  if (petAge < 2.8) return { ...pose, frame: 6 };
  if (isDark && calmSeconds > liesDownAfter) {
    const lying = getProgress(calmSeconds, liesDownAfter, fallsAsleepAfter);
    const isAsleep = lying === 1;
    return {
      ...pose,
      sprite: "rhinoSleep" as SpriteName,
      frame: isAsleep
        ? getSleepingFrame(time, stirredAt)
        : Math.floor(lying * 4),
      isAsleep
    };
  }
  const moment = clock % 48;
  return {
    ...pose,
    frame: getRestingFrame(isDark ? calmSeconds : clock),
    isDrinking: !isDark && moment > 16 && moment < 26
  };
}

function getFlopFrame(age: number, left: number) {
  return Math.min(3, Math.floor(age / 0.05), Math.floor(left / 0.07));
}

function getSitFrame(age: number, left: number) {
  return Math.min(2, Math.floor(age / 0.05), Math.floor(left / 0.06));
}

function getAwayPose(journey: Journey<RhinoMove>, time: number) {
  const place = getJourneyPose(journey, time);
  const { move, direction, age, left, progress } = place;
  const pose = {
    ...place,
    height: 0,
    isHome: false,
    isDrinking: false,
    isAsleep: false,
    landedAgo: ["flop", "sit"].includes(move) ? age - 0.15 : -1
  };
  const show = (sprite: SpriteName, frame: number) => ({
    ...pose,
    sprite,
    frame
  });
  const walk = (frame: number) => show("rhinoWalk", direction * 8 + frame);

  const poses = {
    wake: () => show("rhinoSleep", 3 - Math.floor(progress * 3.99)),
    jump: () => ({
      ...show("rhino", getJumpFrame(age)),
      height: getJumpHeight(age)
    }),
    flop: () =>
      show(
        "rhinoFall",
        getCoarseDirection(direction) * 4 + getFlopFrame(age, left)
      ),
    sit: () => show("rhinoSit", getSitFrame(age, left)),
    run: () =>
      show("rhinoRun", direction * 6 + getStepFrame(place, runStride, 6)),
    walk: () => walk(getStepFrame(place, walkStride, 8)),
    turn: () => walk(Math.floor(age * 9) % 8),
    hide: () => walk(0),
    shiver: () => ({ ...walk(0), x: place.x + (Math.floor(age * 11) % 2) }),
    settle: () => show("rhinoSettle", Math.floor(progress * 3.99))
  };
  return poses[move]();
}

export function isRhinoAway({ journey }: Rhino, time: number) {
  return journey ? time < journey.endsAt : false;
}

function isRhinoFleeing({ journey }: Rhino, time: number) {
  return journey ? time < findLeg(journey, "shiver").endsAt : false;
}

export function getRhinoPose(
  layout: SceneLayout,
  rhino: Rhino,
  time: number,
  darkAt: number
) {
  return isRhinoAway(rhino, time)
    ? getAwayPose(rhino.journey, time)
    : getHomePose(layout, rhino, time, darkAt);
}

export function petRhino(
  layout: SceneLayout,
  rhino: Rhino,
  time: number,
  darkAt: number
): Rhino {
  const { sprite } = getRhinoPose(layout, rhino, time, darkAt);
  return sprite === "rhinoSleep"
    ? { ...rhino, stirredAt: time }
    : { ...rhino, pettedAt: time };
}

export function getRhinoObstacles({ fire, puddle }: SceneLayout): Obstacle[] {
  return [
    { ...fire, radiusX: 45, radiusY: 12 },
    { ...puddle, y: puddle.y + 2 }
  ];
}

function getWays(layout: SceneLayout) {
  const { hideout, isNarrow, rhino } = layout;
  const shared = {
    obstacles: getRhinoObstacles(layout),
    getScale: (y: number) => getRhinoScale(layout, y)
  };
  // Comes back in a wide curve, so it is already facing the fire when it arrives.
  const wayHome = isNarrow
    ? [{ x: rhino.x - 14, y: rhino.y - 13 }]
    : [
        { x: rhino.x + 52, y: rhino.y - 20 },
        { x: rhino.x + 8, y: rhino.y - 18 }
      ];
  return {
    run: (...stops: Spot[]) => ({
      ...shared,
      stops,
      speed: 190,
      turningRadius: 30
    }),
    creep: (...stops: Spot[]) => ({
      ...shared,
      stops,
      speed: 48,
      turningRadius: 14
    }),
    walkHome: {
      ...shared,
      stops: [...wayHome, { x: rhino.x, y: rhino.y }],
      speed: 74,
      turningRadius: 36
    },
    // Gets behind the house before it reaches the wall.
    toHideout: (from: Spot) => {
      const gate = { x: hideout.x - 72, y: hideout.y + 3 };
      const isPastGate = isNarrow ? true : from.x > gate.x - 8;
      return isPastGate ? [hideout] : [gate, hideout];
    }
  };
}

// Falls over once in one of three ways, then runs behind the cabin. Someone who
// is already running or hiding only stays away for longer.
export function scareRhino(
  layout: SceneLayout,
  rhino: Rhino,
  time: number,
  hideSeconds: number,
  darkAt: number
): Rhino {
  if (isRhinoFleeing(rhino, time)) {
    const journey = stayUntil(rhino.journey, "shiver", time + hideSeconds);
    return { ...rhino, journey };
  }

  const { hideout } = layout;
  const { run, creep, walkHome, toHideout } = getWays(layout);
  const pose = getRhinoPose(layout, rhino, time, darkAt);
  const { x, y, scale, direction } = pose;
  const place = { x, y, scale, direction };

  const isLying = pose.sprite === "rhinoSleep";
  const wokenPart = isLying ? 1 - Math.min(4, pose.frame + 1) / 4 : 0;
  const start = startJourney<RhinoMove>(time - wokenPart * wakeSeconds, place);
  const awake = isLying ? addPause(start, "wake", wakeSeconds) : start;
  const stumble = {
    x: x + (hideout.x - x) * 0.25,
    y: y + (hideout.y - y) * 0.45
  };
  const mishaps = [
    () => addPause(addPause(awake, "jump", jumpLanding), "flop", 0.85),
    () => addPause(awake, "sit", 1),
    () => addPause(addWalk(awake, "run", run(stumble)), "flop", 0.9)
  ];
  const startled = pose.isHome ? mishaps[rhino.scareCount % 3]() : awake;
  const arrived = addWalk(startled, "run", run(...toHideout(startled.place)));

  const hidden = addPause(arrived, "hide", 0.7);
  const corner = { x: hideout.x - hideout.peek, y: hideout.y };
  const peeking = hideout.peek
    ? addWalk(hidden, "walk", creep(corner))
    : hidden;
  const looking = addTurn(peeking, "turn", peekDirection, 0.05);
  const waited = addPause(looking, "shiver", hideSeconds);
  const back = addWalk(waited, "walk", walkHome);
  const facing = addTurn(back, "turn", homeDirection, 0.06);
  return {
    ...rhino,
    journey: addPause(facing, "settle", 0.45),
    scareCount: rhino.scareCount + (pose.isHome ? 1 : 0)
  };
}
