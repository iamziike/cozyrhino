import { SpriteAnimation } from "@/components/sprite-animation";

const birds = [
  { left: "0", top: "3rem", seconds: 1 },
  { left: "3.5rem", top: "1.25rem", seconds: 1.15 },
  { left: "7rem", top: "0", seconds: 0.95 },
  { left: "4.5rem", top: "4.75rem", seconds: 1.05 }
];

const bats = [
  { top: "34%", animationDelay: "-1s", animationDuration: "13s" },
  { top: "44%", animationDelay: "-5s", animationDuration: "11s" },
  { top: "28%", animationDelay: "-8s", animationDuration: "15s" },
  { top: "52%", animationDelay: "-10s", animationDuration: "12s" },
  { top: "40%", animationDelay: "-3s", animationDuration: "17s" }
];

export function SkyCreatures() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      <div className="opacity-(--birds)">
        <div className="absolute top-[40%] -left-48 animate-flock">
          {birds.map(({ left, top, seconds }) => (
            <div key={left} className="absolute" style={{ left, top }}>
              <SpriteAnimation name="farBird" seconds={seconds} />
            </div>
          ))}
        </div>
      </div>
      <div className="opacity-(--bats)">
        {bats.map((bat) => (
          <div
            key={bat.top}
            className="absolute -right-24 animate-bat"
            style={bat}
          >
            <SpriteAnimation name="bat" seconds={0.36} />
          </div>
        ))}
      </div>
    </div>
  );
}
