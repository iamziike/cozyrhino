import { createContext, getDither, paintPixels } from "@/scene/canvas-tools";
import { getLanterns } from "@/scene/lamp";
import type { SceneLayout } from "@/scene/layout";
import type { PeriodSettings } from "@/scene/periods";

const lightSteps = 9;

function createLight(radius: number, color: number[]) {
  const context = createContext(radius * 2, radius * 2);

  paintPixels(context, (x, y) => {
    const distance = Math.hypot(x - radius, y - radius) / radius;
    if (distance >= 1) return null;

    const strength = (1 - distance) ** 1.45;
    const step = Math.floor(strength * lightSteps + getDither(x, y));
    return color.map((channel) => (channel * step) / lightSteps);
  });
  return context.canvas;
}

export function createLights() {
  return {
    fire: [168, 174, 180].map((radius) => createLight(radius, [255, 158, 82])),
    window: createLight(46, [255, 190, 104]),
    lamp: [54, 57].map((radius) => createLight(radius, [255, 196, 112])),
    pointer: createLight(52, [255, 206, 140]),
    firefly: createLight(9, [214, 255, 120]),
    orb: createLight(90, [255, 214, 150]),
    moon: createLight(70, [120, 150, 210])
  };
}

export type Lights = ReturnType<typeof createLights>;

export function drawLight(
  context: CanvasRenderingContext2D,
  light: HTMLCanvasElement,
  x: number,
  y: number,
  strength: number
) {
  context.globalCompositeOperation = "lighter";
  context.globalAlpha = strength;
  context.drawImage(
    light,
    Math.round(x - light.width / 2),
    Math.round(y - light.height / 2)
  );
  context.globalAlpha = 1;
  context.globalCompositeOperation = "source-over";
}

export function getFlicker(time: number, offset: number) {
  return (
    0.86 +
    Math.sin(time * 9.1 + offset) * 0.05 +
    Math.sin(time * 5.3 + offset * 2) * 0.06 +
    Math.sin(time * 17.7 + offset) * 0.03
  );
}

export function drawLightMap(
  context: CanvasRenderingContext2D,
  layout: SceneLayout,
  lights: Lights,
  settings: PeriodSettings,
  time: number
) {
  const { fire, cabin } = layout;

  context.fillStyle = `rgb(${settings.ambient.join(",")})`;
  context.fillRect(0, 0, layout.width, layout.height);

  drawLight(
    context,
    lights.fire[Math.floor(time * 11) % lights.fire.length],
    fire.x + Math.sin(time * 7) * 2,
    fire.y - 12,
    settings.fire * getFlicker(time, 0)
  );
  [
    { x: -66, y: -34 },
    { x: 0, y: -30 },
    { x: 34, y: -34 },
    { x: 65, y: -38 },
    { x: 36, y: 2 },
    { x: 4, y: 8 }
  ].forEach((window, index) =>
    drawLight(
      context,
      lights.window,
      cabin.x + window.x,
      cabin.y + window.y,
      settings.lamps * 0.62 * getFlicker(time * 0.4, index)
    )
  );
  getLanterns(layout, time).forEach(({ flame }, index) =>
    drawLight(
      context,
      lights.lamp[Math.floor(time * 6 + index) % lights.lamp.length],
      flame.x,
      flame.y + 6,
      settings.lamps * 0.75 * getFlicker(time * 0.7, index * 4)
    )
  );
}
