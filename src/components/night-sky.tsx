import { PixelArt } from "@/components/pixel-art";
import { cloud, moon } from "@/sprites/campsite";

const stars = [
  { left: "6%", top: "12%", animationDelay: "0s" },
  { left: "14%", top: "38%", animationDelay: "1.2s" },
  { left: "23%", top: "7%", animationDelay: "2.1s" },
  { left: "35%", top: "22%", animationDelay: "0.6s" },
  { left: "44%", top: "5%", animationDelay: "1.8s" },
  { left: "53%", top: "31%", animationDelay: "2.7s" },
  { left: "61%", top: "11%", animationDelay: "0.3s" },
  { left: "69%", top: "40%", animationDelay: "1.5s" },
  { left: "90%", top: "36%", animationDelay: "2.4s" },
  { left: "95%", top: "8%", animationDelay: "0.9s" }
];

export function NightSky() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      {stars.map((star) => (
        <span
          key={star.left}
          style={star}
          className="absolute size-(--pixel) animate-twinkle bg-cream"
        />
      ))}
      <PixelArt rows={moon} className="absolute top-[7%] right-[8%]" />
      <PixelArt
        rows={cloud}
        className="absolute top-[20%] right-[12%] hidden animate-drift opacity-70 sm:block"
      />
      <PixelArt
        rows={cloud}
        className="absolute top-[46%] left-[4%] animate-drift opacity-30 [animation-delay:-20s]"
      />
    </div>
  );
}
