import { Breeze } from "@/components/breeze";
import { Landscape } from "@/components/landscape";
import { PixelArt } from "@/components/pixel-art";
import { Sky } from "@/components/sky";
import { site } from "@/constants/site";
import { wordCozy, wordRhino } from "@/sprites/lettering";

export function Campsite() {
  return (
    <section className="relative isolate min-h-svh overflow-hidden bg-sky pixel-pb-96 md:pixel-pb-46">
      <Sky />
      <Landscape />
      <Breeze />
      <div className="pointer-events-none relative mx-auto max-w-6xl px-6 pt-[9svh] sm:px-10">
        <h1 className="flex flex-wrap items-start pixel-gap-6 gap-y-0">
          <span className="sr-only">{site.name}</span>
          <PixelArt rows={wordCozy} />
          <PixelArt rows={wordRhino} />
        </h1>
        <p className="mt-4 max-w-sm text-2xl font-medium text-balance text-(--sky-text)">
          {site.description}
        </p>
        <a href="#contact" className="pointer-events-auto mt-6 pixel-button">
          Say hello
        </a>
      </div>
    </section>
  );
}
