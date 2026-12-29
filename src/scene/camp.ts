import { drawRows, drawSprite } from "@/scene/draw-sprite";
import { jumpLanding } from "@/scene/actors";
import type { SceneLayout } from "@/scene/layout";
import { randomAt, randomBetween } from "@/scene/random";
import { getWind } from "@/scene/wind";

const flameColors = [
  "#fff6cf",
  "#ffe07a",
  "#ffb648",
  "#f57f2e",
  "#d64a2b",
  "#8a2a35"
];

export function getTailFrame(time: number, isExcited: boolean) {
  if (isExcited) return Math.floor(time * 14) % 10;

  // One lazy swish, then the tail hangs still for a while.
  return Math.min(9, Math.floor((time % 5) * 6)) % 10;
}

export function drawLandingDust(
  context: CanvasRenderingContext2D,
  rhino: SceneLayout["rhino"],
  age: number
) {
  const progress = (age - jumpLanding) / 1.1;
  if (progress < 0) return;
  if (progress > 1) return;

  context.fillStyle = "#d8cfa4";
  Array.from({ length: 16 }, (_, index) => index).forEach((index) => {
    const side = index % 2 === 0 ? 1 : -1;
    const reach = randomBetween(5, index, 26, 48);
    const size = Math.round((1 - progress) * randomBetween(6, index, 2, 5));
    context.globalAlpha = (1 - progress) * 0.75;
    context.fillRect(
      Math.round(rhino.x + side * reach * (0.65 + progress * 0.5)),
      Math.round(
        rhino.y - Math.sin(progress * 2) * randomBetween(7, index, 1, 8)
      ),
      size,
      size
    );
  });
  context.globalAlpha = 1;
}

export function drawContactShadow(
  context: CanvasRenderingContext2D,
  { x, y }: { x: number; y: number },
  radiusX: number,
  radiusY: number
) {
  [1, 0.72].forEach((size) => {
    const rows = Math.round(radiusY * size);
    context.globalAlpha = 0.24;
    context.fillStyle = "#12241f";
    Array.from({ length: rows * 2 + 1 }, (_, row) => row - rows).forEach(
      (row) => {
        const halfWidth = Math.round(
          radiusX * size * Math.sqrt(1 - (row / (rows + 0.5)) ** 2)
        );
        context.fillRect(
          Math.round(x) - halfWidth,
          Math.round(y) + row,
          halfWidth * 2,
          1
        );
      }
    );
  });
  context.globalAlpha = 1;
}

export function drawHearts(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  age: number
) {
  if (age > 2) return;

  [0, 0.22, 0.5].forEach((delay, index) => {
    const progress = (age - delay) / 1.4;
    if (progress < 0) return;
    if (progress > 1) return;

    const left = Math.round(x + index * 11 - 8 + Math.sin(age * 5 + index) * 2);
    const top = Math.round(y - progress * 34);
    context.globalAlpha = 1 - progress ** 3;
    context.fillStyle = "#e4504a";
    context.fillRect(left, top + 1, 7, 2);
    context.fillRect(left + 1, top, 2, 4);
    context.fillRect(left + 4, top, 2, 4);
    context.fillRect(left + 2, top + 3, 3, 2);
    context.fillRect(left + 3, top + 5, 1, 1);
    context.fillStyle = "#ffd9cf";
    context.fillRect(left + 1, top + 1, 1, 1);
  });
  context.globalAlpha = 1;
}

const snoreRows = ["zzzz", "..z.", ".z..", "zzzz"];

export function drawSnores(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number
) {
  [0, 0.5].forEach((delay) => {
    const progress = (time / 6 + delay) % 1;
    context.globalAlpha = Math.sin(progress * Math.PI) * 0.8;
    drawRows(
      context,
      snoreRows,
      { z: "#fff1dc" },
      x + progress * 9 + Math.sin(progress * 9) * 2,
      y - progress * 24
    );
  });
  context.globalAlpha = 1;
}

export function drawFlames(
  context: CanvasRenderingContext2D,
  fire: SceneLayout["fire"],
  time: number,
  blaze: number
) {
  const wind = getWind(fire.x, time);
  const flameCount = Math.round(84 + blaze * 190);
  const sparkCount = Math.round(9 + blaze * 50);
  const flames = Array.from({ length: flameCount }, (_, index) => {
    const life = time * randomBetween(1, index, 1.1, 1.9) + randomAt(2, index);
    const turn = Math.floor(life);
    return {
      age: life - turn,
      start: randomBetween(turn + 3, index, -9, 9),
      height: randomBetween(turn + 4, index, 18, 46)
    };
  }).sort((first, second) => second.age - first.age);

  flames.forEach(({ age, start, height }) => {
    const reach = height * (1 - Math.abs(start) / 14) * (1 + blaze * 2.1);
    const size = Math.max(1, Math.round((1 - age) * (5.4 + blaze * 5)));
    const x =
      start * (1 + blaze * 0.9) * (1 - age * 0.75) + wind * age * age * 8;
    const colorPosition = age * 0.85 + Math.abs(start) * 0.028;
    const color = Math.min(5, Math.floor(colorPosition * flameColors.length));

    context.fillStyle = flameColors[color];
    context.fillRect(
      Math.round(fire.x + x - size / 2),
      Math.round(fire.y - 5 - age * reach - size / 2),
      size,
      size
    );
  });

  Array.from({ length: sparkCount }, (_, index) => index).forEach((index) => {
    const life = time * 0.42 + randomAt(8, index);
    const age = life % 1;
    const turn = Math.floor(life);
    context.globalAlpha = 1 - age;
    context.fillStyle = age < 0.4 ? "#ffe07a" : "#f57f2e";
    context.fillRect(
      Math.round(
        fire.x +
          randomBetween(turn, index, -6, 6) * (1 + blaze * 2) +
          Math.sin(age * 9 + index) * 5 +
          wind * age * 34
      ),
      Math.round(
        fire.y - 16 - age * randomBetween(turn, index + 9, 34, 80) * (1 + blaze)
      ),
      1,
      1
    );
  });
  context.globalAlpha = 1;
}

export function drawShadow(
  context: CanvasRenderingContext2D,
  shadowSheet: CanvasImageSource,
  name: Parameters<typeof drawSprite>[2],
  spot: { x: number; y: number; scale?: number },
  frame: number,
  isFlipped: boolean,
  shadow: { lean: number; length: number; strength: number }
) {
  if (shadow.strength <= 0) return;

  context.save();
  context.globalAlpha = shadow.strength;
  context.translate(Math.round(spot.x), Math.round(spot.y - 2));
  context.transform(1, 0, shadow.lean, -shadow.length, 0, 0);
  drawSprite(context, shadowSheet, name, 0, 0, {
    frame,
    isFlipped,
    scale: spot.scale
  });
  context.restore();
}
