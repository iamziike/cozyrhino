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
    <section className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-night-sky">
      <NightSky />
      <div className="relative mx-auto w-full max-w-6xl px-6 pt-[14svh] pb-10 text-cream">
        <h1 className="font-pixel text-7xl leading-[0.85] sm:text-8xl lg:text-9xl">
          {site.name}
        </h1>
        <p className="mt-5 max-w-sm text-lg text-balance sm:text-xl">
          {site.description}
        </p>
        <a href="#contact" className="mt-8 pixel-button">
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
