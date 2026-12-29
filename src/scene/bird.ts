import type { SpriteName } from "@/scene/atlas";
import type { SceneLayout, Spot } from "@/scene/layout";
import { easeInOut, randomAt } from "@/scene/random";

const restSeconds = 8;
const flightSeconds = 3.1;
const legSeconds = restSeconds + flightSeconds;
const scareSeconds = 4.6;

type BirdPose = {
  x: number;
  y: number;
  sprite: SpriteName;
  frame: number;
  isFlipped: boolean;
};

function getPerches(layout: SceneLayout) {
  const { rhino, cabin, human, puddle } = layout;
  const back = { x: rhino.x - 14, y: rhino.y - 44 };
  const roof = { x: cabin.x - 42, y: cabin.y - 118 };
  const hat = { x: human.x - 1, y: human.y - 65 };
  const shore = { x: puddle.x + 27, y: puddle.y + 7 };

  return [back, roof, back, shore, back, roof, hat];
}

function getRestingFrame(mood: number, time: number) {
  if (mood > 0.6) return Math.floor(time * 9) % 8;
  if (mood > 0.25) return 0;
  return Math.floor(time * 6) % 9;
}

function getRestingPose(perch: Spot, time: number, turn: number): BirdPose {
  const mood = randomAt(Math.floor(time / 1.7), turn);

  return {
    ...perch,
    sprite: mood > 0.6 ? "birdPeck" : "birdIdle",
    frame: getRestingFrame(mood, time),
    isFlipped: randomAt(Math.floor(time / 4.3), turn + 5) > 0.6
  };
}

function getFlyingPose(
  from: Spot,
  to: Spot,
  progress: number,
  lift: number,
  time: number
): BirdPose {
  const eased = easeInOut(progress);
  const arc = Math.sin(progress * Math.PI) * lift;
  const isGliding = progress > 0.6 && progress < 0.8;
  const flap = 5 + (Math.floor(time * 15) % 4);

  return {
    x: from.x + (to.x - from.x) * eased,
    y:
      from.y +
      (to.y - from.y) * eased -
      arc +
      Math.sin(time * 15) * (isGliding ? 0.3 : 1.4),
    sprite: "birdFly",
    frame: getFlightFrame(progress, flap, isGliding),
    isFlipped: to.x < from.x
  };
}

function getFlightFrame(progress: number, flap: number, isGliding: boolean) {
  if (progress < 0.08) return Math.floor((progress / 0.08) * 4);
  if (progress > 0.93) return 3 - Math.floor(((progress - 0.93) / 0.071) * 4);
  return isGliding ? 6 : flap;
}

export function getBirdPose(
  layout: SceneLayout,
  time: number,
  scaredAt: number
): BirdPose {
  const perches = getPerches(layout);
  const turn = Math.floor(time / legSeconds);
  const moment = time % legSeconds;
  const perch = perches[turn % perches.length];
  const nextPerch = perches[(turn + 1) % perches.length];
  const scare = (time - scaredAt) / scareSeconds;

  if (moment > restSeconds) {
    const progress = (moment - restSeconds) / flightSeconds;
    return getFlyingPose(perch, nextPerch, progress, 46, time);
  }
  if (scare < 0.5) {
    const above = { x: perch.x + 95, y: perch.y - 60 };
    return getFlyingPose(perch, above, scare * 2, 24, time);
  }
  if (scare < 1) {
    const above = { x: perch.x + 95, y: perch.y - 60 };
    return getFlyingPose(above, perch, scare * 2 - 1, 30, time);
  }
  return getRestingPose(perch, time, turn);
}
