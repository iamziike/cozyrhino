import { drawSprite } from "@/scene/draw-sprite";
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

function isBlinking(time: number, offset: number) {
  return randomAt(Math.floor(time * 7), offset) > 0.965;
}

export function isDrinking(time: number) {
  const moment = time % 19;
  return moment > 11.2 && moment < 16;
}

export function getRhinoFrame(time: number, pettedAt: number) {
  const breath = Math.floor(time * 4.5) % 6;
  const petAge = time - pettedAt;
  if (petAge < 0.92) return getJumpFrame(petAge);
  if (petAge < 2) return 6;

  const moment = time % 19;
  if (moment < 10 && isBlinking(time, 1)) return 6;
  if (moment < 10 && isBlinking(time * 0.7, 2)) return 7;
  if (moment < 10) return breath;
  if (moment < 11.2) return 9 + Math.floor(((moment - 10) / 1.2) * 5);
  if (moment < 16) return Math.floor(moment * 2.6) % 2 === 0 ? 14 : 15;
  if (moment < 17.2) return 14 - Math.floor(((moment - 16) / 1.2) * 5);
  return breath;
}

export function getHumanFrame(time: number, wavedAt: number) {
  if (time - wavedAt < 2.4) return 14 + (Math.floor(time * 6) % 3);

  const moment = time % 23;
  if (moment < 9) return isBlinking(time, 3) ? 8 : Math.floor(time * 3.6) % 8;
  if (moment < 9.4) return 9;
  if (moment < 12.6) return 10;
  if (moment < 13) return 9;
  if (moment < 16) return Math.floor(time * 3.6) % 8;
  if (moment < 16.4) return 11;
  if (moment < 19) return Math.floor(time * 2) % 3 === 0 ? 12 : 13;
  if (moment < 19.4) return 11;
  return Math.floor(time * 3.6) % 8;
}

const jumpStart = 0.16;
const jumpLanding = 0.64;

function getJumpFrame(age: number) {
  if (age < jumpStart) return 16;
  if (age < 0.27) return 17;
  if (age < 0.44) return 18;
  if (age < jumpLanding) return 19;
  if (age < 0.78) return 20;
  return 21;
}

export function getRhinoHop(time: number, pettedAt: number) {
  const age = time - pettedAt;
  const progress = (age - jumpStart) / (jumpLanding - jumpStart);
  if (progress > 1) return 0;
  return Math.max(0, progress * (1 - progress)) * 4 * 19;
}

export function getTailFrame(time: number, pettedAt: number) {
  const speed = time - pettedAt < 3 ? 17 : 5;
  return Math.floor(time * speed) % 10;
}

export function drawLandingDust(
  context: CanvasRenderingContext2D,
  rhino: SceneLayout["rhino"],
  age: number
) {
  const progress = (age - jumpLanding) / 0.55;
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

export function drawFlames(
  context: CanvasRenderingContext2D,
  fire: SceneLayout["fire"],
  time: number
) {
  const wind = getWind(fire.x, time);
  const flames = Array.from({ length: 84 }, (_, index) => {
    const life = time * randomBetween(1, index, 1.1, 1.9) + randomAt(2, index);
    const turn = Math.floor(life);
    return {
      age: life - turn,
      start: randomBetween(turn + 3, index, -9, 9),
      height: randomBetween(turn + 4, index, 18, 46)
    };
  }).sort((first, second) => second.age - first.age);

  flames.forEach(({ age, start, height }) => {
    const reach = height * (1 - Math.abs(start) / 14);
    const size = Math.max(1, Math.round((1 - age) * 5.4));
    const x = start * (1 - age * 0.75) + wind * age * age * 8;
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

  Array.from({ length: 9 }, (_, index) => index).forEach((index) => {
    const life = time * 0.42 + randomAt(8, index);
    const age = life % 1;
    const turn = Math.floor(life);
    context.globalAlpha = 1 - age;
    context.fillStyle = age < 0.4 ? "#ffe07a" : "#f57f2e";
    context.fillRect(
      Math.round(
        fire.x +
          randomBetween(turn, index, -6, 6) +
          Math.sin(age * 9 + index) * 5 +
          wind * age * 34
      ),
      Math.round(fire.y - 16 - age * randomBetween(turn, index + 9, 34, 80)),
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
  spot: { x: number; y: number },
  frame: number,
  shadow: { lean: number; length: number; strength: number }
) {
  if (shadow.strength <= 0) return;

  context.save();
  context.globalAlpha = shadow.strength;
  context.translate(Math.round(spot.x), Math.round(spot.y - 2));
  context.transform(1, 0, shadow.lean, -shadow.length, 0, 0);
  drawSprite(context, shadowSheet, name, 0, 0, { frame });
  context.restore();
}
