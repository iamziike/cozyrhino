import { PixelArt } from "@/components/pixel-art";
import { cabin } from "@/sprites/campsite";

const smokePuffDelays = ["0s", "1.5s", "3s"];

export function Cabin() {
  return (
    <div className="relative">
      {smokePuffDelays.map((animationDelay) => (
        <span
          key={animationDelay}
          style={{ animationDelay }}
          className="absolute top-0 left-[calc(37*var(--pixel))] size-[calc(3*var(--pixel))] animate-smoke bg-[#bcbdd2] opacity-0"
        />
      ))}
      <PixelArt rows={cabin} className="relative" />
    </div>
  );
}
