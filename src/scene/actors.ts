import type { SpriteName } from "@/scene/atlas";
import type { SceneLayout, Spot } from "@/scene/layout";
import { createRoute, getRouteSpot, getTravelled } from "@/scene/route";
import { clamp, easeInOut, randomAt } from "@/scene/random";

// How big someone looks at the cabin, compared with beside the fire.
const cabinScale = 0.5;

const camperRunSpeed = 150;
const camperRunStride = 56;
const camperWalkSpeed = 54;
const camperWalkStride = 40;

const rhinoRunSpeed = 200;
const rhinoRunStride = 84;
const rhinoWalkSpeed = 80;
const rhinoWalkStride = 64;
const rhinoLeavesAt = 11.8;

const liesDownAfter = 5;
const fallsAsleepAfter = 6.6;

const jumpStart = 0.2;
export const jumpLanding = 0.88;
const jumpSeconds = 1.3;

function getProgress(age: number, start: number, end: number) {
  return clamp((age - start) / (end - start), 0, 1);
}

export function getBlazeSize(age: number) {
  return getProgress(age, 0, 0.5) * (1 - easeInOut(getProgress(age, 5, 12)));
}

function isBlinking(time: number, offset: number) {
  return randomAt(Math.floor(time * 7), offset) > 0.965;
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

function getJumpPose(age: number, isDark: boolean) {
  const height = getJumpHeight(age);
  // Scrambles up from its sleep before it can jump.
  if (isDark && age < 0.12) {
    return { sprite: "rhinoSleep" as SpriteName, frame: 1, height };
  }
  return { sprite: "rhino" as SpriteName, frame: getJumpFrame(age), height };
}

function getRestingRhinoFrame(clock: number) {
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

type RhinoPose = Spot & {
  sprite: SpriteName;
  scale: number;
  height: number;
  frame: number;
  isFlipped: boolean;
  isHome: boolean;
  isDrinking: boolean;
  isAsleep: boolean;
};

function getRhinoRoute({ rhino, hideout, cabin }: SceneLayout) {
  // Gets behind the fire early, so the rhino runs around it.
  const bend = {
    x: rhino.x + (hideout.x - rhino.x) * 0.3,
    y: hideout.y + 6
  };
  const cabinDistance = (rhino.y - hideout.y) / (rhino.y - cabin.y);
  const farScale = 1 - Math.min(1, cabinDistance) * (1 - cabinScale);
  return createRoute(rhino, bend, hideout, farScale);
}

function getRhinoBackAt(layout: SceneLayout) {
  return rhinoLeavesAt + getRhinoRoute(layout).length / rhinoWalkSpeed;
}

function getFleeingRhinoPose(
  layout: SceneLayout,
  age: number,
  isDark: boolean
): RhinoPose {
  const { rhino, hideout } = layout;
  const pose = {
    sprite: "rhino" as SpriteName,
    height: 0,
    isHome: false,
    isDrinking: false,
    isAsleep: false
  };

  if (age < jumpSeconds) {
    return {
      ...pose,
      ...rhino,
      ...getJumpPose(age, isDark),
      scale: 1,
      isFlipped: false,
      isHome: true
    };
  }

  const route = getRhinoRoute(layout);
  const hiddenAt = jumpSeconds + route.length / rhinoRunSpeed;
  if (age < hiddenAt) {
    const progress = getProgress(age, jumpSeconds, hiddenAt);
    const travelled = getTravelled(route, progress);
    return {
      ...pose,
      ...getRouteSpot(route, travelled),
      frame: 22 + (Math.floor((travelled / rhinoRunStride) * 6) % 6),
      isFlipped: hideout.x < rhino.x
    };
  }

  const peeked = easeInOut(getProgress(age, hiddenAt + 1.2, hiddenAt + 2.2));
  if (age < rhinoLeavesAt) {
    const shiver = Math.floor(age * 11) % 2;
    return {
      ...pose,
      ...getRouteSpot(route, route.length),
      x: hideout.x - hideout.peek * peeked + shiver,
      frame: isBlinking(age, 4) ? 6 : 7 + (Math.floor(age * 1.5) % 2),
      isFlipped: true
    };
  }

  const progress = getProgress(age, rhinoLeavesAt, getRhinoBackAt(layout));
  const travelled = getTravelled(route, progress);
  const spot = getRouteSpot(route, route.length - travelled);
  return {
    ...pose,
    ...spot,
    x: spot.x - hideout.peek * (1 - progress) ** 3,
    frame: 22 + (Math.floor((travelled / rhinoWalkStride) * 6) % 6),
    isFlipped: rhino.x < hideout.x
  };
}

export function getRhinoPose(
  layout: SceneLayout,
  time: number,
  pettedAt: number,
  blazedAt: number,
  darkAt: number
): RhinoPose {
  const blazeAge = time - blazedAt;
  const backAt = getRhinoBackAt(layout);
  const isDark = time >= darkAt;
  if (blazeAge < backAt) return getFleeingRhinoPose(layout, blazeAge, isDark);

  const petAge = time - pettedAt;
  const clock = Math.min(petAge, blazeAge - backAt);
  const moment = clock % 48;
  const pose = {
    ...layout.rhino,
    sprite: "rhino" as SpriteName,
    scale: 1,
    height: 0,
    isFlipped: false,
    isHome: true,
    isDrinking: false,
    isAsleep: false
  };
  if (petAge < jumpSeconds) {
    return { ...pose, ...getJumpPose(petAge, isDark) };
  }
  const calmSeconds = Math.min(clock, time - darkAt);
  if (isDark && calmSeconds > liesDownAfter) {
    const lying = getProgress(calmSeconds, liesDownAfter, fallsAsleepAfter);
    const isAsleep = lying === 1;
    return {
      ...pose,
      sprite: "rhinoSleep",
      frame: isAsleep ? 4 + (Math.floor(time) % 6) : Math.floor(lying * 4),
      isAsleep
    };
  }
  return {
    ...pose,
    frame:
      petAge < 2.8 ? 6 : getRestingRhinoFrame(isDark ? calmSeconds : clock),
    isDrinking: !isDark && moment > 16 && moment < 26
  };
}

function getRestingHumanFrame(clock: number) {
  const breath = Math.floor(clock * 2) % 8;
  const moment = clock % 42;
  if (moment < 13) return isBlinking(clock, 3) ? 8 : breath;
  if (moment < 13.3) return 9;
  if (moment < 17) return 10;
  if (moment < 17.3) return 9;
  if (moment < 29) return isBlinking(clock, 3) ? 8 : breath;
  if (moment < 29.5) return 11;
  if (moment < 35.5) return (moment - 29.5) % 2 < 0.8 ? 12 : 13;
  if (moment < 36) return 11;
  return breath;
}

type HumanPose = Spot & {
  sprite: SpriteName;
  frame: number;
  scale: number;
  isFlipped: boolean;
  isHome: boolean;
  isInDoorway: boolean;
  isInside: boolean;
};

// Just in front of the log, where the camper's feet are when sitting.
function getStandingSpot({ human }: SceneLayout) {
  return { x: human.x - 10, y: human.y + 2 };
}

function getDoorstep({ cabin }: SceneLayout) {
  return { x: cabin.x + 1, y: cabin.y - 4 };
}

function getCamperRoute(layout: SceneLayout) {
  const start = getStandingSpot(layout);
  // Steps around the end of the log instead of through it.
  const bend = { x: start.x - 5, y: start.y - 20 };
  return createRoute(start, bend, getDoorstep(layout), cabinScale);
}

export function getCamperTimes(layout: SceneLayout) {
  const { length } = getCamperRoute(layout);
  const runsAt = 0.55;
  const arrivesAt = runsAt + length / camperRunSpeed;
  const comesOutAt = 13.4;
  const isBackAt = comesOutAt + length / camperWalkSpeed;
  return {
    standsUpAt: 0.15,
    turnsAt: 0.4,
    runsAt,
    arrivesAt,
    isInsideAt: arrivesAt + 0.55,
    leavesRoomAt: comesOutAt - 0.65,
    comesOutAt,
    isBackAt,
    isSeatedAt: isBackAt + 1.1
  };
}

export function getBlazeSeconds(layout: SceneLayout) {
  return getCamperTimes(layout).isSeatedAt;
}

export function getDoorOpenness(layout: SceneLayout, age: number) {
  const times = getCamperTimes(layout);
  const { arrivesAt, isInsideAt, leavesRoomAt, comesOutAt } = times;
  return (
    getProgress(age, arrivesAt - 0.5, arrivesAt) -
    getProgress(age, isInsideAt + 0.1, isInsideAt + 0.7) +
    getProgress(age, leavesRoomAt - 0.6, leavesRoomAt) -
    getProgress(age, comesOutAt + 0.6, comesOutAt + 1.2)
  );
}

function getSittingHumanPose(layout: SceneLayout, frame: number): HumanPose {
  return {
    ...layout.human,
    sprite: "human",
    frame,
    scale: 1,
    isFlipped: false,
    isHome: true,
    isInDoorway: false,
    isInside: false
  };
}

function getDoorwayPose(layout: SceneLayout, entered: number) {
  const doorstep = getDoorstep(layout);
  // The room is behind the wall to the right of the door.
  return {
    x: doorstep.x + easeInOut(entered) * 20,
    y: doorstep.y - Math.min(1, entered * 2) * 5,
    scale: cabinScale,
    isInDoorway: true,
    isInside: entered >= 1
  };
}

function getStridingFrame(travelled: number, stride: number) {
  return Math.floor((travelled / stride) * 8) % 8;
}

function getFleeingHumanPose(layout: SceneLayout, age: number): HumanPose {
  const times = getCamperTimes(layout);
  // It takes a moment to notice the fire.
  if (age < times.standsUpAt) return getSittingHumanPose(layout, 10);

  const pose = {
    scale: 1,
    isFlipped: false,
    isHome: false,
    isInDoorway: false,
    isInside: false
  };
  const isHouseOnLeft = layout.cabin.x < layout.human.x;
  const route = getCamperRoute(layout);

  if (age < times.turnsAt) {
    const progress = getProgress(age, times.standsUpAt, times.turnsAt);
    return {
      ...pose,
      ...layout.human,
      sprite: "humanStand",
      frame: Math.floor(progress * 7.99)
    };
  }
  if (age < times.runsAt) {
    const progress = getProgress(age, times.turnsAt, times.runsAt);
    return {
      ...pose,
      ...getStandingSpot(layout),
      sprite: "humanTurn",
      frame: Math.floor(progress * 2.99)
    };
  }
  if (age < times.arrivesAt) {
    const progress = getProgress(age, times.runsAt, times.arrivesAt);
    const travelled = getTravelled(route, progress);
    return {
      ...pose,
      ...getRouteSpot(route, travelled),
      sprite: "humanRun",
      frame: getStridingFrame(travelled, camperRunStride),
      isFlipped: isHouseOnLeft
    };
  }
  if (age < times.leavesRoomAt) {
    const entered = getProgress(age, times.arrivesAt, times.isInsideAt);
    return {
      ...pose,
      ...getDoorwayPose(layout, entered),
      sprite: "humanRun",
      frame: Math.floor(age * 18) % 8
    };
  }
  if (age < times.comesOutAt) {
    const left = getProgress(age, times.leavesRoomAt, times.comesOutAt);
    return {
      ...pose,
      ...getDoorwayPose(layout, 1 - left),
      sprite: "humanWalk",
      frame: Math.floor(age * 11) % 8,
      isFlipped: isHouseOnLeft
    };
  }
  if (age < times.isBackAt) {
    const progress = getProgress(age, times.comesOutAt, times.isBackAt);
    const travelled = getTravelled(route, progress);
    return {
      ...pose,
      ...getRouteSpot(route, route.length - travelled),
      sprite: "humanWalk",
      frame: getStridingFrame(travelled, camperWalkStride),
      isFlipped: isHouseOnLeft
    };
  }
  const seated = getProgress(age, times.isBackAt, times.isSeatedAt);
  return {
    ...pose,
    ...layout.human,
    sprite: "humanStand",
    frame: 7 - Math.floor(easeInOut(seated) * 7.99)
  };
}

export function getHumanPose(
  layout: SceneLayout,
  time: number,
  wavedAt: number,
  blazedAt: number
): HumanPose {
  const blazeAge = time - blazedAt;
  const blazeSeconds = getBlazeSeconds(layout);
  if (blazeAge < blazeSeconds) return getFleeingHumanPose(layout, blazeAge);

  const waveAge = time - wavedAt;
  const clock = Math.min(waveAge, blazeAge - blazeSeconds);
  const waveFrame = 14 + (Math.floor(waveAge * 6) % 3);
  return getSittingHumanPose(
    layout,
    waveAge < 2.5 ? waveFrame : getRestingHumanFrame(clock)
  );
}
