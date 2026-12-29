import { PixelArt } from "@/components/pixel-art";
import { bird } from "@/sprites/bird";
import { mailbox, mailboxFlag } from "@/sprites/burrow";

export function Mailbox() {
  return (
    <div className="relative mt-[calc(10*var(--pixel))] self-end">
      <PixelArt rows={mailbox} />
      <PixelArt
        rows={mailboxFlag}
        className="absolute top-0 left-[calc(17*var(--pixel))] origin-bottom-left rotate-90 transition-transform duration-300 ease-pixel group-focus-within:rotate-0 group-hover:rotate-0"
      />
      <PixelArt
        rows={bird}
        className="absolute -top-[calc(6*var(--pixel))] left-[calc(4*var(--pixel))] animate-peck"
      />
    </div>
  );
}
