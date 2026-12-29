import { AtlasSprite } from "@/components/atlas-sprite";

export function Lantern() {
  return (
    <div className="absolute top-0 right-[calc(8*var(--pixel))] origin-top animate-swing">
      <span className="absolute top-[calc(44*var(--pixel))] left-1/2 size-[calc(300*var(--pixel))] -translate-1/2 opacity-(--lamps) bg-lantern-glow">
        <span className="block size-full animate-flicker bg-lantern-glow" />
      </span>
      <AtlasSprite name="lantern" className="relative" />
      <AtlasSprite
        name="lanternLight"
        className="absolute top-0 animate-flicker opacity-(--lamps)"
      />
    </div>
  );
}
