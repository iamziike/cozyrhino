import { PixelArt } from "@/components/pixel-art";
import { Shadow } from "@/components/shadow";
import { cabin, cabinLights } from "@/sprites/cabin";
import { path } from "@/sprites/landscape";

const smokePuffDelays = ["0s", "1.1s", "2.2s", "3.3s"];

export function Cabin() {
  return (
    <div className="relative">
      <div className="daylight">
        <Shadow width={92} height={8} />
        <PixelArt
          rows={path}
          className="absolute top-full pixel-left-16 max-w-none"
        />
        {smokePuffDelays.map((animationDelay) => (
          <span
            key={animationDelay}
            style={{ animationDelay }}
            className="absolute top-0 pixel-left-69 pixel-size-4 animate-smoke bg-[#d5d5e4] opacity-0"
          />
        ))}
        <PixelArt rows={cabin} className="relative" />
      </div>
      <PixelArt
        rows={cabinLights}
        className="absolute inset-0 opacity-(--lamps)"
      />
    </div>
  );
}
