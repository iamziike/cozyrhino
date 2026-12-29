import { PixelArt } from "@/components/pixel-art";
import { campfire1, campfire2, campfire3 } from "@/sprites/campsite";

export function Campfire() {
  return (
    <div className="relative">
      <PixelArt rows={campfire1} />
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
