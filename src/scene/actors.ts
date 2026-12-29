import type { SpriteName } from "@/scene/atlas";
import type { SceneLayout, Spot } from "@/scene/layout";
import { clamp, easeInOut, randomAt } from "@/scene/random";

export const blazeSeconds = 18;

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

function walkBetween(from: Spot, to: Spot, progress: number): Spot {
  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * easeInOut(progress)
  };
}

type RhinoPose = Spot & {
  height: number;
  frame: number;
  isFlipped: boolean;
  isHome: boolean;
  isDrinking: boolean;
};

function getFleeingRhinoPose(
  { rhino, hideout }: SceneLayout,
  age: number
): RhinoPose {
  const pose = { height: 0, isHome: false, isDrinking: false };
  const runFrame = 22 + (Math.floor(age * 13) % 6);

  if (age < jumpSeconds) {
    return {
      ...pose,
      ...rhino,
      height: getJumpHeight(age),
      frame: getJumpFrame(age),
      isFlipped: false,
      isHome: true
    };
  }
  if (age < 3.6) {
    return {
      ...pose,
      // Gets above the fire early, so the rhino runs around it.
      x: walkBetween(rhino, hideout, getProgress(age, jumpSeconds, 3.6)).x,
      y: walkBetween(rhino, hideout, getProgress(age, jumpSeconds, 2.5)).y,
      frame: runFrame,
      isFlipped: hideout.x < rhino.x
    };
  }

  const peek = { x: hideout.x - hideout.peek, y: hideout.y };
  if (age < 11.8) {
    const progress = easeInOut(getProgress(age, 4.8, 6));
    const shiver = Math.floor(age * 11) % 2;
    return {
      ...pose,
      x: walkBetween(hideout, peek, progress).x + shiver,
      y: hideout.y,
      frame: isBlinking(age, 4) ? 6 : 7 + (Math.floor(age * 1.5) % 2),
      isFlipped: true
    };
  }
  return {
    ...pose,
    x: walkBetween(peek, rhino, getProgress(age, 11.8, 17.6)).x,
    y: walkBetween(peek, rhino, getProgress(age, 14, 17.6)).y,
    frame: 22 + (Math.floor(age * 6.5) % 6),
    isFlipped: rhino.x < peek.x
  };
}

export function getRhinoPose(
  layout: SceneLayout,
  time: number,
  pettedAt: number,
  blazedAt: number
): RhinoPose {
  const blazeAge = time - blazedAt;
  if (blazeAge < blazeSeconds) return getFleeingRhinoPose(layout, blazeAge);

  const petAge = time - pettedAt;
  const clock = Math.min(petAge, blazeAge - blazeSeconds);
  const moment = clock % 48;
  const pose = { ...layout.rhino, height: 0, isFlipped: false, isHome: true };
  if (petAge < jumpSeconds) {
    return {
      ...pose,
      height: getJumpHeight(petAge),
      frame: getJumpFrame(petAge),
      isDrinking: false
    };
  }
  return {
    ...pose,
    frame: petAge < 2.8 ? 6 : getRestingRhinoFrame(clock),
    isDrinking: moment > 16 && moment < 26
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

export function getDoorOpenness(age: number) {
  const goingIn = getProgress(age, 1.9, 2.4) - getProgress(age, 3.1, 3.7);
  const comingOut = getProgress(age, 12.2, 12.8) - getProgress(age, 14, 14.6);
  return goingIn + comingOut;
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

function getFleeingHumanPose(layout: SceneLayout, age: number): HumanPose {
  // It takes a moment to notice the fire.
  if (age < 0.3) return getSittingHumanPose(layout, 10);

  const { human, cabin } = layout;
  const doorstep = { x: cabin.x + 2, y: cabin.y - 4 };
  // Out of sight behind the wall, to the right of the door.
  const room = { x: cabin.x + 21, y: cabin.y - 9 };
  const isReturning = age > 8;
  const walked = isReturning
    ? 1 - getProgress(age, 13.5, 17.6)
    : getProgress(age, 0.5, 2.4);
  const entered = isReturning
    ? 1 - getProgress(age, 12.8, 13.5)
    : getProgress(age, 2.4, 3);
  const isInDoorway = entered > 0;
  const path = isInDoorway
    ? { from: doorstep, to: room, progress: entered }
    : { from: human, to: doorstep, progress: walked };
  const speed = isReturning ? 6.5 : 13;

  return {
    ...walkBetween(path.from, path.to, path.progress),
    sprite: isReturning ? "humanWalk" : "humanRun",
    frame: Math.floor(age * speed) % 6,
    // The cabin is further away, so the camper gets smaller on the way there.
    scale: 1 - walked * 0.45,
    isFlipped: path.to.x > path.from.x !== isReturning,
    isHome: false,
    isInDoorway,
    isInside: entered >= 1
  };
}

export function getHumanPose(
  layout: SceneLayout,
  time: number,
  wavedAt: number,
  blazedAt: number
): HumanPose {
  const blazeAge = time - blazedAt;
  if (blazeAge < blazeSeconds) return getFleeingHumanPose(layout, blazeAge);

  const waveAge = time - wavedAt;
  const clock = Math.min(waveAge, blazeAge - blazeSeconds);
  const waveFrame = 14 + (Math.floor(waveAge * 6) % 3);
  return getSittingHumanPose(
    layout,
    waveAge < 2.5 ? waveFrame : getRestingHumanFrame(clock)
  );
}
