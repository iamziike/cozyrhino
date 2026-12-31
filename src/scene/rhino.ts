import type { SpriteName } from "@/scene/atlas";
import {
  addPause,
  addTurn,
  addWalk,
  getJourneyEnd,
  getJourneyPose,
  getStartDirection,
  type Journey,
  startJourney
} from "@/scene/journey";
import type { SceneLayout, Spot } from "@/scene/layout";
import { getProgress, isBlinking } from "@/scene/random";

type RhinoMove =
  | "jump"
  | "flop"
  | "sit"
  | "turnFast"
  | "run"
  | "hide"
  | "turn"
  | "walk"
  | "shiver";

export type Rhino = {
  journey: Journey<RhinoMove> | null;
  pettedAt: number;
  scareCount: number;
};

// How big someone looks at the cabin, compared with beside the fire.
export const cabinScale = 0.5;

const homeDirection = 1;
const peekDirection = 7;
const runSpeed = 190;
const runStride = 84;
const walkSpeed = 74;
const walkStride = 58;

const jumpStart = 0.2;
const jumpLanding = 0.88;
const jumpSeconds = 1.3;
const liesDownAfter = 5;
const fallsAsleepAfter = 6.6;

export function createRhino(): Rhino {
  return { journey: null, pettedAt: -100, scareCount: 0 };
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

function getHomePose(
  layout: SceneLayout,
  { journey, pettedAt }: Rhino,
  time: number,
  darkAt: number
) {
  const petAge = time - pettedAt;
  const homeAge = journey ? time - getJourneyEnd(journey) : 100 + time;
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

  // Scrambles up from its sleep before it can jump.
  if (isDark && petAge < 0.12) {
    return { ...pose, sprite: "rhinoSleep" as SpriteName, frame: 1 };
  }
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
      frame: isAsleep ? 4 + (Math.floor(time) % 6) : Math.floor(lying * 4),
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

function getStep(travelled: number, stride: number) {
  return Math.floor((travelled / stride) * 6) % 6;
}

// Goes down fast, lies there for a moment and scrambles up again.
function getFlopFrame(progress: number) {
  if (progress < 0.12) return 0;
  return progress > 0.82 ? 0 : 1;
}

function getAwayPose(journey: Journey<RhinoMove>, time: number) {
  const place = getJourneyPose(journey, time);
  const { move, direction, age, progress, travelled } = place;
  const pose = {
    ...place,
    height: 0,
    isHome: false,
    isDrinking: false,
    isAsleep: false,
    landedAgo: ["flop", "sit"].includes(move) ? age - 0.1 : -1
  };
  const show = (sprite: SpriteName, frame: number, count: number) => ({
    ...pose,
    sprite,
    frame: direction * count + frame
  });

  const poses = {
    jump: () => ({
      ...pose,
      sprite: "rhino" as SpriteName,
      frame: getJumpFrame(age),
      height: getJumpHeight(age)
    }),
    flop: () => show("rhinoFall", getFlopFrame(progress), 3),
    sit: () => show("rhinoFall", progress < 0.1 ? 0 : 2, 3),
    turnFast: () => show("rhinoRun", Math.floor(age * 16) % 6, 6),
    run: () => show("rhinoRun", getStep(travelled, runStride), 6),
    turn: () => show("rhinoWalk", Math.floor(age * 8) % 6, 6),
    walk: () => show("rhinoWalk", getStep(travelled, walkStride), 6),
    hide: () => show("rhinoWalk", 0, 6),
    shiver: () => {
      const shiver = Math.floor(age * 11) % 2;
      return { ...show("rhinoWalk", 0, 6), x: place.x + shiver };
    }
  };
  return poses[move]();
}

export function isRhinoAway({ journey }: Rhino, time: number) {
  return journey ? time < getJourneyEnd(journey) : false;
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

export function petRhino(rhino: Rhino, time: number): Rhino {
  return { ...rhino, pettedAt: time };
}

function addRunToHideout(
  journey: Journey<RhinoMove>,
  layout: SceneLayout,
  hasTrip: boolean
) {
  const { hideout } = layout;
  const getScale = (y: number) => getRhinoScale(layout, y);
  const getBend = (from: Spot) => ({
    x: from.x + (hideout.x - from.x) * 0.3,
    y: hideout.y + 6
  });
  const start = journey.place;
  const direction = getStartDirection(start, getBend(start), hideout, getScale);
  const turned = addTurn(journey, "turnFast", direction, 0.07);
  if (!hasTrip) {
    const bend = getBend(start);
    return addWalk(turned, "run", runSpeed, bend, hideout, getScale);
  }

  const stumble = {
    x: start.x + (hideout.x - start.x) * 0.2,
    y: start.y + (hideout.y - start.y) * 0.4
  };
  const middle = {
    x: (start.x * 3 + stumble.x) / 4,
    y: (start.y + stumble.y) / 2
  };
  const ran = addWalk(turned, "run", runSpeed, middle, stumble, getScale);
  const fallen = addPause(ran, "flop", 0.9);
  const bend = getBend(stumble);
  return addWalk(fallen, "run", runSpeed, bend, hideout, getScale);
}

// Runs behind the cabin from wherever it is, falling over in one of three ways.
export function scareRhino(
  layout: SceneLayout,
  rhino: Rhino,
  time: number,
  hideSeconds: number,
  darkAt: number
): Rhino {
  const { hideout } = layout;
  const home = layout.rhino;
  const { x, y, scale, direction } = getRhinoPose(layout, rhino, time, darkAt);
  const isAtHome = !isRhinoAway(rhino, time);
  const isHidden = Math.abs(y - hideout.y) < 2;
  const mishap = isAtHome ? rhino.scareCount % 3 : 0;
  const start = startJourney<RhinoMove>(time, { x, y, scale, direction });

  const mishaps = [
    () =>
      addPause(isAtHome ? addPause(start, "jump", 0.86) : start, "flop", 0.85),
    () => addPause(start, "sit", 1),
    () => start
  ];
  const startled = isHidden ? start : mishaps[mishap]();
  const arrived = addRunToHideout(startled, layout, mishap === 2 && !isHidden);
  const getScale = (spotY: number) => getRhinoScale(layout, spotY);

  const hidden = addPause(arrived, "hide", 0.9);
  const facing = addTurn(hidden, "turn", 8, 0.1);
  const corner = { x: hideout.x - hideout.peek, y: hideout.y };
  const peeking = hideout.peek
    ? addWalk(facing, "walk", 45, corner, corner, getScale)
    : facing;
  const looking = addTurn(peeking, "turn", peekDirection, 0.1);
  const waited = addPause(looking, "shiver", hideSeconds);

  const bend = {
    x: home.x + (corner.x - home.x) * 0.3,
    y: hideout.y + 6
  };
  const direct = getStartDirection(corner, bend, home, getScale);
  const leaving = addTurn(waited, "turn", direct, 0.12);
  const back = addWalk(leaving, "walk", walkSpeed, bend, home, getScale);
  return {
    ...rhino,
    journey: addTurn(back, "turn", homeDirection, 0.13),
    scareCount: rhino.scareCount + 1
  };
}
