import { atlas, atlasSize, type SpriteName } from "@/scene/atlas";

type AtlasSpriteProps = {
  name: SpriteName;
};

function toPixels(count: number) {
  return `calc(${count} * var(--pixel))`;
}

export function AtlasSprite({ name }: AtlasSpriteProps) {
  const { x, y, width, height } = atlas[name];
  const style = {
    width: toPixels(width),
    height: toPixels(height),
    backgroundPosition: `${toPixels(-x)} ${toPixels(-y)}`,
    backgroundSize: `${toPixels(atlasSize.width)} ${toPixels(atlasSize.height)}`
  };

  return (
    <span
      aria-hidden="true"
      data-sprite={name}
      className="block shrink-0 atlas-sprite"
      style={style}
    />
  );
}
