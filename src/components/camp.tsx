import { Campfire } from "@/components/campfire";
import { RhinoMascot } from "@/components/rhino-mascot";
import { Shadow } from "@/components/shadow";
import { SpriteAnimation } from "@/components/sprite-animation";

export function Camp() {
  return (
    <div className="isolate flex items-end justify-center pixel-gap-2 md:pixel-gap-5">
      <div className="pointer-events-auto relative shrink-0 beside-fire">
        <Shadow width={46} height={6} />
        <RhinoMascot />
      </div>
      <Campfire />
      <div aria-hidden="true" className="relative shrink-0 beside-fire">
        <Shadow width={36} height={5} />
        <SpriteAnimation name="human" seconds={7} className="relative" />
      </div>
    </div>
  );
}
