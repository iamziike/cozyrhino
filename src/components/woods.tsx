import { PixelArt } from "@/components/pixel-art";
import { SpriteAnimation } from "@/components/sprite-animation";
import { mountains, tinyPine } from "@/sprites/landscape";

const mountainRanges = [0, 1, 2, 3];
const farTrees = Array.from({ length: 34 }, (_, index) => index);

const middleTrees = [
  { left: "3%", delay: -5.9 },
  { left: "13%", delay: -5.5 },
  { left: "31%", delay: -4.8 },
  { left: "46%", delay: -4.2 },
  { left: "88%", delay: -2.5 }
];

export function Woods() {
  return (
    <div aria-hidden="true">
      <div className="absolute pixel-bottom-43 flex">
        {mountainRanges.map((index) => (
          <PixelArt
            key={index}
            rows={mountains}
            className="max-w-none shrink-0 [&_path]:fill-(--mountains)"
          />
        ))}
      </div>
      <div className="absolute pixel-bottom-41 flex opacity-60 daylight">
        {farTrees.map((index) => (
          <PixelArt
            key={index}
            rows={tinyPine}
            className="mr-[calc(-3*var(--pixel))] max-w-none shrink-0 even:translate-y-(--pixel)"
          />
        ))}
      </div>
      <div className="absolute inset-0 daylight">
        {middleTrees.map(({ left, delay }) => (
          <div key={left} className="absolute pixel-bottom-34" style={{ left }}>
            <SpriteAnimation name="smallPine" seconds={6} delay={delay} />
          </div>
        ))}
        <SpriteAnimation
          name="tallPine"
          seconds={6}
          delay={-5.8}
          className="absolute pixel-bottom-24 -pixel-left-8 md:left-[7%]"
        />
        <SpriteAnimation
          name="tallPine"
          seconds={6}
          delay={-2}
          className="absolute -pixel-right-9 pixel-bottom-20"
        />
      </div>
      <div className="absolute pixel-bottom-49 left-[calc(13%+9*var(--pixel))] flex pixel-gap-2 opacity-(--night-life)">
        <span className="size-(--pixel) animate-watch bg-[#ffcf6b]" />
        <span className="size-(--pixel) animate-watch bg-[#ffcf6b]" />
      </div>
    </div>
  );
}
