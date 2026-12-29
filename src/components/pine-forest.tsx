import { PixelArt } from "@/components/pixel-art";
import { smallPine, tallPine } from "@/sprites/campsite";

const treePairs = Array.from({ length: 10 }, (_, index) => index);

export function PineForest() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 flex items-end justify-center [&_path]:fill-[#6a3763]"
    >
      {treePairs.map((index) => (
        <div key={index} className="flex shrink-0 items-end">
          <PixelArt rows={tallPine} className="shrink-0" />
          <PixelArt rows={smallPine} className="-mx-(--pixel) shrink-0" />
        </div>
      ))}
    </div>
  );
}
