import { PixelPattern } from "@/components/pixel-pattern";
import { ladder } from "@/sprites/burrow";

export function Ladder() {
  return (
    <div className="ml-[12%] w-fit bg-ink px-[calc(2*var(--pixel))]">
      <PixelPattern rows={ladder} className="h-[calc(30*var(--pixel))]" />
    </div>
  );
}
