import { drawRows } from "@/scene/draw-sprite";
import type { SceneLayout } from "@/scene/layout";
import { randomAt, randomBetween } from "@/scene/random";
import { getWind } from "@/scene/wind";

const batFrames = [
  ["b.........b", "bb.......bb", ".bbb.b.bbb.", "..bbbbbbb..", "....bbb...."],
  ["...........", "....b.b....", "bbbbbbbbbbb", ".bb.bbb.bb.", ".....b....."],
  ["...........", "....b.b....", "..bbbbbbb..", ".bbbbbbbbb.", "bb..bbb..bb"]
];
const gullFrames = [
  ["b.....b", ".bb.bb.", "...b..."],
  [".......", "bbb.bbb", "...b..."],
  [".......", "..bbb..", "bb...bb"]
];
const butterflyFrames = [
  ["w...w", "wwbww", ".wbw."],
  [".w.w.", ".wbw.", "..b.."],
  ["..w..", "..b..", "..b.."]
];
const wingColors = ["#ffb648", "#fff6e0", "#8fb4ff", "#f7a8b8"];
const leafColors = ["#5a9651", "#7db35a", "#3f7a4b", "#a3c766"];

export function drawFarBirds(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  seed: number,
  time: number
) {
  Array.from({ length: 5 }, (_, index) => index).forEach((index) => {
    const distance = layout.width + 160;
    const lead = (time * 11 + randomAt(seed, 60) * distance) % distance;
    const row = Math.ceil(index / 2);
    const side = index % 2 === 0 ? 1 : -1;
    const x = lead - 60 - row * 14 - Math.sin(time * 0.5 + index) * 4;
    const y =
      layout.horizon * 0.52 +
      side * row * 6 +
      Math.sin(time * 0.35) * 14 +
      Math.sin(time * 0.9 + index * 2) * 3;
    const isGliding = Math.sin(time * 0.8 + index) > 0.5;
    const flap = [0, 1, 2, 1][Math.floor(time * 6 + index * 1.7) % 4];
    const frame = isGliding ? 1 : flap;
    drawRows(context, gullFrames[frame], { b: "#3b3556" }, x, y);
  });
}

export function drawBats(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  seed: number,
  time: number
) {
  Array.from({ length: 2 }, (_, index) => index).forEach((index) => {
    const pace = randomBetween(seed, index + 70, 0.2, 0.3);
    const phase = randomAt(seed, index + 80) * 20;
    const moment = time * pace + phase;
    const x =
      layout.width *
      (0.5 + 0.56 * Math.sin(moment * 0.9) * Math.cos(moment * 0.37 + index));
    const y =
      layout.horizon *
      (0.5 + 0.26 * Math.sin(moment * 1.7) + 0.09 * Math.sin(moment * 5.3));
    const frame = [0, 1, 2, 1][Math.floor(time * 9 + index) % 4];
    drawRows(context, batFrames[frame], { b: "#17122b" }, x, y);
  });
}

export function drawButterflies(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  seed: number,
  time: number
) {
  Array.from({ length: 6 }, (_, index) => index).forEach((index) => {
    const moment = time * 0.32 + randomAt(seed, index + 110) * 50;
    const home = randomAt(seed, index + 120) * layout.width;
    const x = home + Math.sin(moment * 1.3) * 34 + Math.sin(moment * 4.1) * 7;
    const y =
      layout.horizon +
      layout.ground * randomBetween(seed, index + 130, 0.3, 0.8) -
      14 +
      Math.sin(moment * 2.2) * 11 +
      Math.sin(time * 9 + index) * 1.5;
    const isResting = Math.sin(moment * 0.9) > 0.85;
    const frame = isResting ? 2 : [0, 1, 2, 1][Math.floor(time * 12) % 4];
    drawRows(
      context,
      butterflyFrames[frame],
      { w: wingColors[index % wingColors.length], b: "#2a1f3d" },
      x,
      y
    );
  });
}

export function getFireflies(layout: SceneLayout, seed: number, time: number) {
  const count = Math.round(layout.width / 17);

  return Array.from({ length: count }, (_, index) => {
    const moment = time * 0.25 + randomAt(seed, index + 140) * 30;
    const glow = Math.sin(time * randomBetween(seed, index, 0.8, 1.9) + index);
    return {
      x:
        randomAt(seed, index + 150) * layout.width +
        Math.sin(moment * 1.7) * 17 +
        Math.cos(moment * 0.8) * 9,
      y:
        layout.horizon -
        12 +
        randomAt(seed, index + 160) * layout.ground +
        Math.sin(moment * 2.3) * 9,
      glow: Math.max(0, glow) ** 3
    };
  });
}

export function drawLeaves(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  seed: number,
  time: number
) {
  Array.from({ length: 11 }, (_, index) => index).forEach((index) => {
    const life =
      time * randomBetween(seed, index + 170, 0.05, 0.1) +
      randomAt(seed, index + 180);
    const progress = life % 1;
    const turn = Math.floor(life);
    const x = progress * (layout.width + 40) - 20;
    const y =
      layout.horizon * randomBetween(seed + turn, index, 0.5, 1) +
      progress * layout.ground * 0.8 +
      Math.sin(progress * 21 + index) * 9;
    const isEdgeOn = Math.floor(time * 6 + index) % 3 === 0;

    context.fillStyle = leafColors[index % leafColors.length];
    context.fillRect(
      Math.round(x + getWind(x, time) * 10),
      Math.round(y),
      isEdgeOn ? 1 : 3,
      isEdgeOn ? 3 : 2
    );
  });
}

export function drawSmoke(
  context: CanvasRenderingContext2D,
  chimney: { x: number; y: number },
  time: number
) {
  Array.from({ length: 34 }, (_, index) => index).forEach((index) => {
    const life = time * 0.13 + index / 34;
    const age = life % 1;
    const radius = Math.round(2 + age * 9);
    const x =
      chimney.x +
      age * age * 74 +
      Math.sin(age * 8 + index) * (1 + age * 5) +
      getWind(chimney.x, time) * age * 20;
    const y = chimney.y - age * 62 + (index % 3);

    context.globalAlpha = 0.2 * (1 - age) ** 1.2;
    context.fillStyle = "#ded5dc";
    Array.from({ length: radius * 2 + 1 }, (_, row) => row - radius).forEach(
      (row) => {
        const halfWidth = Math.round(Math.sqrt(radius * radius - row * row));
        context.fillRect(
          Math.round(x) - halfWidth,
          Math.round(y) + row,
          halfWidth * 2 + 1,
          1
        );
      }
    );
  });
  context.globalAlpha = 1;
}

export function drawMoths(
  context: CanvasRenderingContext2D,
  lantern: { x: number; y: number },
  time: number
) {
  Array.from({ length: 5 }, (_, index) => index).forEach((index) => {
    const angle = time * (1.9 + index * 0.37) + index * 2;
    const reach = 7 + Math.sin(time * 1.3 + index * 3) * 5;
    const areWingsOpen = Math.floor(time * 14 + index) % 2 === 0;

    context.fillStyle = "#fff1c9";
    context.fillRect(
      Math.round(lantern.x + Math.cos(angle) * reach),
      Math.round(lantern.y + Math.sin(angle * 1.4) * reach * 0.8),
      areWingsOpen ? 2 : 1,
      1
    );
  });
}
