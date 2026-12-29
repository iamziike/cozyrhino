import { Cabin } from "@/components/cabin";
import { Camp } from "@/components/camp";
import { Grass } from "@/components/grass";
import { MeadowCreatures } from "@/components/meadow-creatures";
import { PixelArt } from "@/components/pixel-art";
import { Woods } from "@/components/woods";
import { wildflowers } from "@/sprites/landscape";

export function Landscape() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <Woods />
      <div className="absolute inset-x-0 bottom-0 -z-10 pixel-h-44 bg-meadow daylight" />
      <div className="absolute pixel-bottom-27 left-[calc(50%-40*var(--pixel))] md:left-[calc(50%+18*var(--pixel))]">
        <Cabin />
      </div>
      <div className="absolute inset-x-0 pixel-bottom-11 md:pixel-right-36">
        <Camp />
      </div>
      <div className="absolute inset-0 daylight">
        <PixelArt
          rows={wildflowers}
          className="absolute pixel-bottom-9 left-[5%]"
        />
        <PixelArt
          rows={wildflowers}
          className="absolute right-[6%] pixel-bottom-12 hidden md:block"
        />
      </div>
      <MeadowCreatures />
      <Grass />
    </div>
  );
}
