import type { SpriteName } from "@/scene/atlas";
import type { SceneLayout, Spot } from "@/scene/layout";
import { clamp, easeInOut, randomAt, randomBetween } from "@/scene/random";

type Perch = "rhino" | "nest" | "hat" | "shore";

export type Bird = {
  perch: Perch;
  from: Spot & { scale: number };
  leftAt: number;
  flightSeconds: number;
  restUntil: number;
  tripCount: number;
};

const favouritePerches: Perch[] = [
  "rhino",
  "nest",
  "rhino",
  "shore",
  "nest",
  "hat"
];

export function createBird(): Bird {
  return {
    perch: "rhino",
    from: { x: 0, y: 0, scale: 1 },
    leftAt: -100,
    flightSeconds: 1,
    restUntil: 35,
    tripCount: 0
  };
}

function getPerchSpot(layout: SceneLayout, perch: Perch) {
  const { rhino, cabin, human, puddle } = layout;
  const spots = {
    rhino: { x: rhino.x - 14, y: rhino.y - 44, scale: 1 },
    // The house is further back, so the bird looks smaller there.
    nest: { x: cabin.x + 12, y: cabin.y - 57, scale: 0.6 },
    hat: { x: human.x - 1, y: human.y - 65, scale: 1 },
    shore: { x: puddle.x + 27, y: puddle.y + puddle.radiusY + 2, scale: 1 }
  };
  return spots[perch];
}

function getRestingFrame(mood: number, time: number) {
  if (mood > 0.75) return Math.floor(time * 9) % 8;
  if (mood > 0.25) return 0;
  return Math.floor(time * 6) % 9;
}

function getFlightFrame(progress: number, time: number, isGliding: boolean) {
  if (progress < 0.08) return Math.floor((progress / 0.08) * 4);
  if (progress > 0.93) return 3 - Math.floor(((progress - 0.93) / 0.071) * 4);
  return isGliding ? 6 : 5 + (Math.floor(time * 15) % 4);
}

export function getBirdPose(
  layout: SceneLayout,
  bird: Bird,
  time: number,
  isDark: boolean
) {
  const { perch, from, leftAt, flightSeconds, tripCount } = bird;
  const to = getPerchSpot(layout, perch);
  const progress = (time - leftAt) / flightSeconds;

  if (progress >= 1 && isDark) {
    return {
      ...to,
      sprite: "birdIdle" as SpriteName,
      frame: 0,
      isFlipped: false
    };
  }
  if (progress >= 1) {
    const mood = randomAt(Math.floor(time / 5), tripCount);
    return {
      ...to,
      sprite: (mood > 0.75 ? "birdPeck" : "birdIdle") as SpriteName,
      frame: getRestingFrame(mood, time),
      isFlipped: randomAt(Math.floor(time / 20), tripCount + 5) > 0.6
    };
  }

  const eased = easeInOut(progress);
  const isGliding = progress > 0.6 && progress < 0.8;
  const scale = from.scale + (to.scale - from.scale) * eased;
  const arc = Math.sin(progress * Math.PI) * 14 * flightSeconds * scale;
  const flutter = Math.sin(time * 15) * (isGliding ? 0.3 : 1.4);
  return {
    scale,
    x: from.x + (to.x - from.x) * eased,
    y: from.y + (to.y - from.y) * eased - arc + flutter,
    sprite: "birdFly" as SpriteName,
    frame: getFlightFrame(progress, time, isGliding),
    isFlipped: to.x < from.x
  };
}

// Takes off from wherever the bird is now, even halfway through another flight.
export function sendBird(
  layout: SceneLayout,
  bird: Bird,
  time: number,
  perch: Perch,
  restSeconds: number
): Bird {
  const { x, y, scale } = getBirdPose(layout, bird, time, false);
  const to = getPerchSpot(layout, perch);
  const flightSeconds = clamp(Math.hypot(to.x - x, to.y - y) / 85, 1.1, 3.2);

  return {
    perch,
    from: { x, y, scale },
    leftAt: time,
    flightSeconds,
    restUntil: time + flightSeconds + restSeconds,
    tripCount: bird.tripCount + 1
  };
}

export function moveBird(
  layout: SceneLayout,
  bird: Bird,
  time: number,
  isDark: boolean
) {
  if (isDark && bird.perch === "nest") return bird;
  if (isDark) return sendBird(layout, bird, time, "nest", 20);
  if (time < bird.restUntil) return bird;

  const choices = favouritePerches.filter((perch) => perch !== bird.perch);
  const choice = Math.floor(randomAt(time, bird.tripCount) * choices.length);
  const restSeconds = randomBetween(time, 3, 45, 100);
  return sendBird(layout, bird, time, choices[choice], restSeconds);
}
