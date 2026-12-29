import { AtlasSprite } from "@/components/atlas-sprite";
import { CampScene } from "@/components/camp-scene";
import { site } from "@/constants/site";

export function Campsite() {
  return (
    <section className="relative h-svh min-h-120 overflow-hidden bg-(image:--sky)">
      <CampScene />
      <div className="pointer-events-none relative flex flex-col items-center px-4 pt-[4svh] sm:pt-[7svh]">
        <h1 className="flex flex-wrap items-start justify-center gap-x-[calc(6*var(--pixel))]">
          <span className="sr-only">{site.name}</span>
          <AtlasSprite name="wordCozy" />
          <AtlasSprite name="wordRhino" />
        </h1>
        <a
          href={`mailto:${site.email}`}
          className="pointer-events-auto mt-3 pixel-button max-sm:px-5 max-sm:py-2 max-sm:text-xl sm:mt-6"
        >
          Say hello
        </a>
      </div>
    </section>
  );
}
