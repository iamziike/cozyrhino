import type { ReactNode } from "react";
import { PixelArt } from "@/components/pixel-art";
import { lantern } from "@/sprites/burrow";

type RoomProps = {
  id: string;
  title: string;
  wallClassName: string;
  children: ReactNode;
};

export function Room({ id, title, wallClassName, children }: RoomProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative overflow-hidden rounded-[2rem] text-ink ${wallClassName}`}
    >
      <PixelArt
        rows={lantern}
        className="absolute top-0 right-[calc(8*var(--pixel))]"
      />
      <div className="px-6 pt-10 sm:px-12 sm:pt-14">
        <h2 id={`${id}-title`} className="font-display text-4xl sm:text-6xl">
          {title}
        </h2>
        {children}
      </div>
      <div className="h-[calc(4*var(--pixel))] bg-bark" />
    </section>
  );
}
