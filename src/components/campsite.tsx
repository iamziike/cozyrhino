import { Cabin } from "@/components/cabin";
import { Campfire } from "@/components/campfire";
import { NightSky } from "@/components/night-sky";
import { PineForest } from "@/components/pine-forest";
import { PixelArt } from "@/components/pixel-art";
import { PixelPattern } from "@/components/pixel-pattern";
import { RhinoMascot } from "@/components/rhino-mascot";
import { site } from "@/constants/site";
import { grass, smallPine, tallPine } from "@/sprites/campsite";

export function Campsite() {
  return (
    <section className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-sunset">
      <NightSky />
      <div className="relative mx-auto w-full max-w-6xl px-6 pt-[11svh] pb-10 text-cream sm:px-10">
        <h1 className="font-display text-[clamp(3.75rem,11vw,9.5rem)] leading-[0.95]">
          {site.name}
        </h1>
        <p className="mt-5 max-w-sm text-xl text-balance sm:mt-8 sm:text-2xl">
          {site.description}
        </p>
        <a href="#contact" className="mt-8 button">
          Say hello
        </a>
      </div>
      <div className="relative">
        <div className="relative">
          <PineForest />
          <div className="relative flex items-end justify-center gap-[calc(2*var(--pixel))] sm:gap-[calc(8*var(--pixel))]">
            <PixelArt rows={tallPine} className="hidden shrink-0 lg:block" />
            <Cabin />
            <RhinoMascot />
            <Campfire />
            <PixelArt rows={smallPine} className="hidden shrink-0 lg:block" />
          </div>
        </div>
        <PixelPattern rows={grass} className="relative -mt-(--pixel)" />
      </div>
    </section>
  );
}
