import type { CSSProperties } from "react";
import { atlas, atlasSize, type SpriteName } from "@/scene/atlas";

type AtlasSpriteProps = {
  name: SpriteName;
  className?: string;
};

function toPixels(count: number) {
  return `calc(${count} * var(--pixel))`;
}

export function AtlasSprite({ name, className = "" }: AtlasSpriteProps) {
  const { x, y, width, height } = atlas[name];
  const style = {
    "--sprite-start": toPixels(-x),
    "--sprite-width": toPixels(width),
    width: toPixels(width),
    height: toPixels(height),
    backgroundPositionY: toPixels(-y),
    backgroundSize: `${toPixels(atlasSize.width)} ${toPixels(atlasSize.height)}`
  } as CSSProperties;

  return (
    <span
      aria-hidden="true"
      className={`block shrink-0 atlas-sprite ${className}`}
      style={style}
    />
  );
}
