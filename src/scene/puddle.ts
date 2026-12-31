import { getPuddleHalfWidth, type SceneLayout } from "@/scene/layout";
import type { PeriodSettings } from "@/scene/periods";
import { randomAt } from "@/scene/random";
import type { getRhinoPose } from "@/scene/rhino";
import { atlas } from "@/scene/atlas";

const skyStretch = 5;
const rhinoStretch = 2.3;

function drawRipple(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  progress: number
) {
  const radius = progress * 24;
  context.globalAlpha = (1 - progress) * 0.75;
  context.fillStyle = "#f2f7ff";

  Array.from({ length: 44 }, (_, index) => (index / 44) * Math.PI * 2).forEach(
    (angle) =>
      context.fillRect(
        Math.round(x + Math.cos(angle) * radius),
        Math.round(y + Math.sin(angle) * radius * 0.24),
        1,
        1
      )
  );
  context.globalAlpha = 1;
}

function drawFireStreaks(
  context: CanvasRenderingContext2D,
  { puddle }: SceneLayout,
  strength: number,
  time: number
) {
  Array.from({ length: puddle.radiusY * 2 }, (_, row) => row).forEach((row) => {
    const flicker = randomAt(Math.floor(time * 10), row);
    const width = Math.round(2 + flicker * 8);
    context.globalAlpha = strength * (0.2 + flicker * 0.4);
    context.fillStyle = flicker > 0.6 ? "#ffd97a" : "#f57f2e";
    context.fillRect(
      Math.round(puddle.x + puddle.radiusX * 0.68 - width / 2),
      puddle.y - puddle.radiusY + row,
      width,
      1
    );
  });
  context.globalAlpha = 1;
}

export function drawPuddle(
  context: CanvasRenderingContext2D,
  images: { rhino: CanvasImageSource; sky: HTMLCanvasElement },
  layout: SceneLayout,
  settings: PeriodSettings,
  rhino: ReturnType<typeof getRhinoPose>,
  time: number
) {
  const { puddle, horizon } = layout;
  const sprite = atlas[rhino.sprite];
  const top = puddle.y - puddle.radiusY;
  const rows = Array.from({ length: puddle.radiusY * 2 }, (_, index) => {
    const row = index + 0.5;
    const fromCenter = row - puddle.radiusY;
    const left = puddle.x - getPuddleHalfWidth(puddle, fromCenter, 0);
    const right = puddle.x + getPuddleHalfWidth(puddle, fromCenter, 1);
    return {
      y: top + index,
      left,
      width: right - left,
      sway: Math.round(Math.sin(time * 2.3 + row * 1.1) * (0.5 + row * 0.09))
    };
  });

  context.clearRect(0, 0, layout.width, layout.height);
  rows.forEach(({ y, left, width }, index) =>
    context.drawImage(
      images.sky,
      left,
      Math.round(horizon * 0.96 - index * skyStretch),
      width,
      1,
      left,
      y,
      width,
      1
    )
  );

  context.globalCompositeOperation = "source-atop";
  const frameX = sprite.x + (rhino.frame % sprite.perRow) * sprite.width;
  const frameY =
    sprite.y + Math.floor(rhino.frame / sprite.perRow) * sprite.height;
  rows.forEach(({ y, sway }) => {
    const depth = ((y - rhino.y) * rhinoStretch - rhino.height) / rhino.scale;
    const row = Math.round(sprite.anchorY - depth);
    if (row < 0) return;
    if (row >= sprite.height) return;

    context.drawImage(
      images.rhino,
      frameX,
      frameY + row,
      sprite.width,
      1,
      Math.round(rhino.x - sprite.anchorX * rhino.scale + sway),
      y,
      Math.round(sprite.width * rhino.scale),
      1
    );
  });

  const [red, green, blue] = settings.ambient;
  const darkness = 1 - (red + green + blue) / 3 / 255;
  context.globalAlpha = 0.15 + darkness * 0.8;
  context.fillStyle = settings.sky[1];
  context.fillRect(0, top, layout.width, puddle.radiusY * 2);
  context.globalAlpha = 1;
  drawFireStreaks(context, layout, settings.fire, time);

  const drops = rhino.isDrinking
    ? [0, 0.5].map((delay) => ({
        x: puddle.x - 14,
        y: puddle.y - 1,
        progress: (time * 0.6 + delay) % 1
      }))
    : [0, 1].map((index) => {
        const life = time * 0.23 + index * 0.5;
        const turn = Math.floor(life) + index * 40;
        return {
          x: puddle.x + (randomAt(turn, 1) - 0.5) * puddle.radiusX * 1.3,
          y: puddle.y + (randomAt(turn, 2) - 0.5) * puddle.radiusY,
          progress: Math.min(1, (life % 1) * 2)
        };
      });
  drops.forEach(({ x, y, progress }) => drawRipple(context, x, y, progress));

  context.fillStyle = "#f2f7ff";
  rows.forEach(({ y, left, width }, index) => {
    const shimmer = Math.sin(time * 1.7 + index * 2.4);
    context.globalAlpha = Math.max(0, shimmer - 0.5);
    context.fillRect(
      Math.round(left + width * (0.5 + Math.sin(index * 5.1) * 0.35)),
      y,
      Math.round(3 + shimmer * 6),
      1
    );
  });
  context.globalAlpha = 0.55;
  rows.forEach(({ y, left, width }) => {
    context.fillRect(left, y, 1, 1);
    context.fillRect(left + width - 1, y, 1, 1);
  });
  context.globalAlpha = 1;
  context.globalCompositeOperation = "source-over";
}
