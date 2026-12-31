import type { SpriteName } from "@/scene/atlas";
import type { SceneLayout, Spot } from "@/scene/layout";
import {
  clamp,
  easeInOut,
  isBlinking,
  randomAt,
  randomBetween
} from "@/scene/random";
import { getDirection } from "@/scene/route";

export type Perch = "rhino" | "nest" | "hat" | "shore";

export type Bird = {
  perch: Perch;
  from: Spot & { scale: number };
  leftAt: number;
  flightSeconds: number;
  restUntil: number;
  tripCount: number;
};

const nestScale = 0.6;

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
    nest: { x: cabin.x + 12, y: cabin.y - 57, scale: nestScale },
    hat: { x: human.x - 1, y: human.y - 65, scale: 1 },
    shore: { x: puddle.x + 27, y: puddle.y + puddle.radiusY + 2, scale: 1 }
  };
  return spots[perch];
}

const lookingDirections = [1, 2, 3, 5, 6, 7];

function getPerchedPose(bird: Bird, time: number) {
  const turn = Math.floor(time / 8);
  const choice = Math.floor(randomAt(turn, bird.tripCount) * 6);
  const mood = randomAt(Math.floor(time / 5), bird.tripCount);
  const isPecking = mood > 0.75 && time % 5 < 1.6;
  const pecking = [0, 2, 3, 2][Math.floor(time * 7) % 4];
  const blinking = isBlinking(time, 6) ? 1 : 0;
  // A little hop every time it looks another way.
  const hop = Math.sin(Math.min(1, (time % 8) / 0.2) * Math.PI) * 2;
  return {
    sprite: "birdSit" as SpriteName,
    frame: lookingDirections[choice] * 4 + (isPecking ? pecking : blinking),
    hop
  };
}

function getNestPose(time: number, isDark: boolean) {
  const glance = Math.floor(time / 4) % 3 === 0 ? 2 : 0;
  const awake = isBlinking(time, 6) ? 1 : glance;
  return {
    sprite: "birdNest" as SpriteName,
    frame: isDark ? 3 : awake,
    // The nest picture is already as small as things look at the house.
    scale: 1
  };
}

export function getBirdPose(
  layout: SceneLayout,
  bird: Bird,
  time: number,
  isDark: boolean
) {
  const { perch, from, leftAt, flightSeconds } = bird;
  const to = getPerchSpot(layout, perch);
  const progress = (time - leftAt) / flightSeconds;

  if (progress >= 1 && perch === "nest") {
    return { ...to, ...getNestPose(time, isDark) };
  }
  if (progress >= 1) {
    const { hop, ...pose } = getPerchedPose(bird, time);
    return { ...to, ...pose, y: to.y - hop };
  }

  const eased = easeInOut(progress);
  const scale = from.scale + (to.scale - from.scale) * eased;
  const arc = Math.sin(progress * Math.PI) * 14 * flightSeconds * scale;
  const wingBeat = time * 3.2;
  const isGliding = progress > 0.55 && progress < 0.8;
  // Each push of the wings lifts the body a little.
  const lift = isGliding ? 0 : Math.sin(wingBeat * Math.PI * 2) * 1.2 * scale;
  const direction = getDirection(to.x - from.x, (to.scale - from.scale) * 100);
  return {
    x: from.x + (to.x - from.x) * eased,
    y: from.y + (to.y - from.y) * eased - arc - lift,
    scale,
    sprite: "birdFly" as SpriteName,
    frame: direction * 9 + (isGliding ? 8 : Math.floor(wingBeat * 8) % 8)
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
  const isInNest =
    time > bird.leftAt + bird.flightSeconds && bird.perch === "nest";
  const to = getPerchSpot(layout, perch);
  const flightSeconds = clamp(Math.hypot(to.x - x, to.y - y) / 85, 1.1, 3.2);

  return {
    perch,
    from: { x, y, scale: isInNest ? nestScale : scale },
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
  isDark: boolean,
  awayPerches: Perch[]
) {
  if (isDark && bird.perch === "nest") return bird;
  if (isDark) return sendBird(layout, bird, time, "nest", 20);
  if (time < bird.restUntil) return bird;

  const choices = favouritePerches.filter(
    (perch) => perch !== bird.perch && !awayPerches.includes(perch)
  );
  const choice = Math.floor(randomAt(time, bird.tripCount) * choices.length);
  const restSeconds = randomBetween(time, 3, 45, 100);
  return sendBird(layout, bird, time, choices[choice], restSeconds);
}
