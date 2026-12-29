import { PixelArt } from "@/components/pixel-art";
import { SpriteAnimation } from "@/components/sprite-animation";
import { buildPixelEllipse } from "@/lib/build-pixel-ellipse";

const lightLayers = [
  { width: 84, height: 64, symbol: "f", animationDelay: "0s" },
  { width: 62, height: 48, symbol: "f", animationDelay: "-0.4s" },
  { width: 42, height: 34, symbol: "l", animationDelay: "-0.8s" },
  { width: 112, height: 20, symbol: "l", animationDelay: "-0.2s" },
  { width: 74, height: 13, symbol: "l", animationDelay: "-0.6s" }
];

export function Campfire() {
  return (
    <div className="relative -pixel-mb-4 shrink-0">
      <div className="absolute inset-0 -z-10 opacity-(--firelight)">
        {lightLayers.map(({ width, height, symbol, animationDelay }) => (
          <div
            key={width}
            className="absolute inset-x-0 -pixel-bottom-7 flex animate-glow justify-center"
            style={{ animationDelay }}
          >
            <PixelArt
              rows={buildPixelEllipse(width, height, symbol)}
              className="max-w-none shrink-0"
            />
          </div>
        ))}
      </div>
      <SpriteAnimation name="campfire" seconds={0.6} />
    </div>
  );
}
