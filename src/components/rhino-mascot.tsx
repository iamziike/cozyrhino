import { PetButton } from "@/components/pet-button";
import { PixelArt } from "@/components/pixel-art";
import { SpriteAnimation } from "@/components/sprite-animation";
import { heart } from "@/sprites/campsite";
import { rhinoEyes, rhinoHead, rhinoLids } from "@/sprites/rhino";

function Rhino() {
  return (
    <>
      <SpriteAnimation
        name="rhinoTail"
        seconds={3}
        className="absolute inset-0"
      />
      <SpriteAnimation name="rhinoBody" seconds={2.4} />
      <SpriteAnimation
        name="rhinoScarf"
        seconds={6}
        delay={-3.5}
        className="absolute inset-0"
      />
      <span className="absolute inset-0 animate-nod">
        <PixelArt rows={rhinoHead} className="absolute inset-0" />
        <PixelArt rows={rhinoEyes} className="absolute inset-0" />
        <PixelArt rows={rhinoLids} className="absolute inset-0 animate-blink" />
      </span>
    </>
  );
}

export function RhinoMascot() {
  return (
    <PetButton
      rhino={<Rhino />}
      restingBird={<SpriteAnimation name="restingBird" seconds={5.6} />}
      flyingBird={<SpriteAnimation name="flyingBird" seconds={0.32} />}
      heart={<PixelArt rows={heart} />}
    />
  );
}
