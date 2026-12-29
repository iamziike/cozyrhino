import { drawSprite } from "@/scene/draw-sprite";
import type { SceneLayout } from "@/scene/layout";
import { getWind } from "@/scene/wind";

const middleFrame = 4;
const radiansPerFrame = 0.13;

// The two lanterns swing in opposite directions, so they meet and part.
export function getLanterns({ lamp }: SceneLayout, time: number) {
  const reach = 0.34 + getWind(lamp.x, time) * 0.16;

  return [-1, 1].map((side) => {
    const angle = Math.sin(time * 2.1) * reach * side;
    const hook = { x: lamp.x + side * 14, y: lamp.y - 50 };
    return {
      hook,
      frame: middleFrame + Math.round(angle / radiansPerFrame),
      flame: {
        x: hook.x + Math.sin(angle) * 14,
        y: hook.y + Math.cos(angle) * 14
      }
    };
  });
}

export function drawLanterns(
  context: CanvasRenderingContext2D,
  sheet: CanvasImageSource,
  name: "lantern" | "lanternLight",
  layout: SceneLayout,
  time: number
) {
  getLanterns(layout, time).forEach(({ hook, frame }) =>
    drawSprite(context, sheet, name, hook.x, hook.y, { frame })
  );
}
