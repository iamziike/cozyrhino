import { SpriteAnimation } from "@/components/sprite-animation";

const butterflies = [
  { left: "16%", animationDelay: "-2s" },
  { left: "71%", animationDelay: "-6s" },
  { left: "84%", animationDelay: "-9s" }
];

const fireflies = [
  { left: "6%", bottom: "24%", animationDelay: "-1s" },
  { left: "18%", bottom: "60%", animationDelay: "-4s" },
  { left: "29%", bottom: "95%", animationDelay: "-7s" },
  { left: "44%", bottom: "78%", animationDelay: "-2.5s" },
  { left: "58%", bottom: "30%", animationDelay: "-5.5s" },
  { left: "69%", bottom: "50%", animationDelay: "-8s" },
  { left: "81%", bottom: "85%", animationDelay: "-3.2s" },
  { left: "93%", bottom: "38%", animationDelay: "-6.4s" }
];

export function MeadowCreatures() {
  return (
    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 pixel-h-44">
      <div className="opacity-(--butterflies)">
        {butterflies.map((butterfly) => (
          <div
            key={butterfly.left}
            className="absolute pixel-bottom-18 animate-wander"
            style={butterfly}
          >
            <SpriteAnimation name="butterfly" seconds={0.5} />
          </div>
        ))}
      </div>
      <div className="opacity-(--night-life)">
        {fireflies.map((firefly) => (
          <span
            key={firefly.left}
            className="absolute size-(--pixel) animate-firefly bg-[#ffe58a]"
            style={firefly}
          />
        ))}
      </div>
    </div>
  );
}
