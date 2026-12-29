import type { SpriteName } from "@/scene/atlas";
import type { SceneLayout, Spot } from "@/scene/layout";
import { clamp, easeInOut, randomAt } from "@/scene/random";

export const blazeSeconds = 11;

const jumpStart = 0.16;
export const jumpLanding = 0.64;
const jumpSeconds = 0.92;

function getProgress(age: number, start: number, end: number) {
  return clamp((age - start) / (end - start), 0, 1);
}

export function getBlazeSize(age: number) {
  if (age > 6.6) return 0;
  return (
    getProgress(age, 0, 0.35) * (1 - easeInOut(getProgress(age, 4.6, 6.6)))
  );
}

function isBlinking(time: number, offset: number) {
  return randomAt(Math.floor(time * 7), offset) > 0.965;
}

function getJumpFrame(age: number) {
  if (age < jumpStart) return 16;
  if (age < 0.27) return 17;
  if (age < 0.44) return 18;
  if (age < jumpLanding) return 19;
  if (age < 0.78) return 20;
  return 21;
}

function getJumpHeight(age: number) {
  const progress = getProgress(age, jumpStart, jumpLanding);
  return progress * (1 - progress) * 4 * 19;
}

function getRestingRhinoFrame(clock: number) {
  const breath = Math.floor(clock * 4.5) % 6;
  const moment = clock % 19;
  if (moment < 10 && isBlinking(clock, 1)) return 6;
  if (moment < 10 && isBlinking(clock * 0.7, 2)) return 7;
  if (moment < 10) return breath;
  if (moment < 11.2) return 9 + Math.floor(((moment - 10) / 1.2) * 5);
  if (moment < 16) return Math.floor(moment * 2.6) % 2 === 0 ? 14 : 15;
  if (moment < 17.2) return 14 - Math.floor(((moment - 16) / 1.2) * 5);
  return breath;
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
  const runFrame = 22 + (Math.floor(age * 14) % 6);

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
  if (age < 2.9) {
    return {
      ...pose,
      // Gets above the fire early, so the rhino runs around it.
      x: walkBetween(rhino, hideout, getProgress(age, jumpSeconds, 2.9)).x,
      y: walkBetween(rhino, hideout, getProgress(age, jumpSeconds, 1.9)).y,
      frame: runFrame,
      isFlipped: hideout.x < rhino.x
    };
  }

  const peek = { x: hideout.x - hideout.peek, y: hideout.y };
  if (age < 7.4) {
    const progress = easeInOut(getProgress(age, 3.7, 4.4));
    const shiver = Math.floor(age * 16) % 2;
    return {
      ...pose,
      x: walkBetween(hideout, peek, progress).x + shiver,
      y: hideout.y,
      frame: isBlinking(age, 4) ? 6 : 7 + (Math.floor(age * 5) % 2),
      isFlipped: true
    };
  }
  return {
    ...pose,
    x: walkBetween(peek, rhino, getProgress(age, 7.4, 10.8)).x,
    y: walkBetween(peek, rhino, getProgress(age, 9, 10.8)).y,
    frame: 22 + (Math.floor(age * 9) % 6),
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
  const moment = clock % 19;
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
    frame: petAge < 2 ? 6 : getRestingRhinoFrame(clock),
    isDrinking: moment > 11.2 && moment < 16
  };
}

function getRestingHumanFrame(clock: number) {
  const breath = Math.floor(clock * 3.6) % 8;
  const moment = clock % 23;
  if (moment < 9) return isBlinking(clock, 3) ? 8 : breath;
  if (moment < 9.4) return 9;
  if (moment < 12.6) return 10;
  if (moment < 13) return 9;
  if (moment < 16) return breath;
  if (moment < 16.4) return 11;
  if (moment < 19) return Math.floor(clock * 2) % 3 === 0 ? 12 : 13;
  if (moment < 19.4) return 11;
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
  const goingIn = getProgress(age, 1.95, 2.25) - getProgress(age, 2.75, 3.05);
  const comingOut = getProgress(age, 7.8, 8.1) - getProgress(age, 8.8, 9.1);
  return goingIn + comingOut;
}

function getFleeingHumanPose(layout: SceneLayout, age: number): HumanPose {
  const { human, cabin } = layout;
  const doorstep = { x: cabin.x + 2, y: cabin.y - 4 };
  // Out of sight behind the wall, to the right of the door.
  const room = { x: cabin.x + 21, y: cabin.y - 9 };
  const isReturning = age > 5;
  const walked = isReturning
    ? 1 - getProgress(age, 8.5, 10.8)
    : getProgress(age, 0.6, 2.3);
  const entered = isReturning
    ? 1 - getProgress(age, 8.1, 8.5)
    : getProgress(age, 2.3, 2.7);
  const isInDoorway = entered > 0;
  const path = isInDoorway
    ? { from: doorstep, to: room, progress: entered }
    : { from: human, to: doorstep, progress: walked };
  const speed = isReturning ? 10 : 16;

  return {
    ...walkBetween(path.from, path.to, path.progress),
    sprite: "humanRun",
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
  return {
    ...layout.human,
    sprite: "human",
    frame:
      waveAge < 2.4
        ? 14 + (Math.floor(time * 6) % 3)
        : getRestingHumanFrame(clock),
    scale: 1,
    isFlipped: false,
    isHome: true,
    isInDoorway: false,
    isInside: false
  };
}
