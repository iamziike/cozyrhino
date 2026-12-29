import { SpriteAnimation } from "@/components/sprite-animation";

const tiles = Array.from({ length: 20 }, (_, index) => index);

export function Grass() {
  return (
    <div aria-hidden="true" className="absolute bottom-0 flex daylight">
      {tiles.map((index) => (
        <SpriteAnimation
          key={index}
          name="grass"
          seconds={6}
          delay={index * 0.5 - 6}
        />
      ))}
    </div>
  );
}
