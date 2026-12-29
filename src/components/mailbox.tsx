import { AtlasSprite } from "@/components/atlas-sprite";

export function Mailbox() {
  return (
    <div className="relative self-end">
      <AtlasSprite
        name="mailbox"
        className="transition-[background-position-x] duration-300 ease-[steps(2,end)] group-focus-within:[--frame:2] group-hover:[--frame:2]"
      />
      <AtlasSprite
        name="birdIdle"
        className="absolute top-0 left-[calc(18*var(--pixel))] animate-bird"
      />
    </div>
  );
}
