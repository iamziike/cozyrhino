import { PixelArt } from "@/components/pixel-art";
import { SkyCreatures } from "@/components/sky-creatures";
import { SunAndMoon } from "@/components/sun-and-moon";
import { cloud, moon } from "@/sprites/campsite";
import { sun } from "@/sprites/landscape";

const stars = [
  { left: "4%", top: "12%", animationDelay: "0s" },
  { left: "11%", top: "43%", animationDelay: "1.2s" },
  { left: "19%", top: "5%", animationDelay: "2.1s" },
  { left: "33%", top: "8%", animationDelay: "0.6s" },
  { left: "41%", top: "46%", animationDelay: "1.8s" },
  { left: "52%", top: "4%", animationDelay: "2.7s" },
  { left: "58%", top: "36%", animationDelay: "0.3s" },
  { left: "66%", top: "9%", animationDelay: "1.5s" },
  { left: "73%", top: "31%", animationDelay: "0.8s" },
  { left: "79%", top: "15%", animationDelay: "2.2s" },
  { left: "90%", top: "38%", animationDelay: "2.4s" },
  { left: "96%", top: "8%", animationDelay: "0.9s" }
];

export function Sky() {
  return (
    <div className="absolute inset-0">
      <div aria-hidden="true" className="opacity-(--stars)">
        {stars.map((star) => (
          <span
            key={star.left}
            style={star}
            className="absolute size-(--pixel) animate-twinkle bg-cream"
          />
        ))}
        <span className="absolute top-[6%] left-[30%] h-(--pixel) pixel-w-9 animate-shooting-star bg-cream opacity-0" />
      </div>
      <SunAndMoon
        sun={<PixelArt rows={sun} />}
        moon={<PixelArt rows={moon} />}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 daylight"
      >
        <PixelArt
          rows={cloud}
          className="absolute top-[38%] -pixel-left-34 animate-cloud opacity-80 [animation-delay:-95s]"
        />
        <PixelArt
          rows={cloud}
          className="absolute top-[47%] -pixel-left-34 animate-cloud opacity-50 [animation-delay:-30s]"
        />
      </div>
      <SkyCreatures />
    </div>
  );
}
