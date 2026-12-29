import { PixelArt } from "@/components/pixel-art";
import { campfire1, campfire2, campfire3 } from "@/sprites/campsite";

export function Campfire() {
  return (
    <div className="relative">
      <span className="absolute -inset-[calc(16*var(--pixel))] bg-firelight" />
      <PixelArt rows={campfire1} className="relative" />
      <PixelArt
        rows={campfire2}
        className="absolute inset-0 animate-flame-second"
      />
      <PixelArt
        rows={campfire3}
        className="absolute inset-0 animate-flame-third"
      />
    </div>
  );
}
