import { atlas, type SpriteName } from "@/scene/atlas";

type SpriteOptions = {
  frame?: number;
  scale?: number;
};

export function drawSprite(
  context: CanvasRenderingContext2D,
  sheet: CanvasImageSource,
  name: SpriteName,
  x: number,
  y: number,
  { frame = 0, scale = 1 }: SpriteOptions = {}
) {
  const sprite = atlas[name];
  const row = Math.floor(frame / sprite.perRow);

  context.save();
  context.translate(Math.round(x), Math.round(y));
  context.drawImage(
    sheet,
    sprite.x + (frame % sprite.perRow) * sprite.width,
    sprite.y + row * sprite.height,
    sprite.width,
    sprite.height,
    Math.round(-sprite.anchorX * scale),
    Math.round(-sprite.anchorY * scale),
    Math.round(sprite.width * scale),
    Math.round(sprite.height * scale)
  );
  context.restore();
}

export function drawRows(
  context: CanvasRenderingContext2D,
  rows: string[],
  colors: Record<string, string>,
  x: number,
  y: number
) {
  rows.forEach((row, rowIndex) =>
    [...row].forEach((symbol, column) => {
      if (!colors[symbol]) return;
      context.fillStyle = colors[symbol];
      context.fillRect(Math.round(x) + column, Math.round(y) + rowIndex, 1, 1);
    })
  );
}
