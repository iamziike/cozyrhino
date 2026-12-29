import { PixelArt } from "@/components/pixel-art";
import { SpriteAnimation } from "@/components/sprite-animation";
import { mailbox, mailboxFlag } from "@/sprites/burrow";

export function Mailbox() {
  return (
    <div className="relative mt-[calc(10*var(--pixel))] self-end">
      <PixelArt rows={mailbox} />
      <PixelArt
        rows={mailboxFlag}
        className="absolute top-0 left-[calc(17*var(--pixel))] origin-bottom-left rotate-90 transition-transform duration-300 ease-pixel group-focus-within:rotate-0 group-hover:rotate-0"
      />
      <SpriteAnimation
        name="restingBird"
        seconds={5.6}
        className="absolute -top-[calc(9*var(--pixel))] left-[calc(3*var(--pixel))]"
      />
    </div>
  );
}
