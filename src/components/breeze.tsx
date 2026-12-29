import { SpriteAnimation } from "@/components/sprite-animation";

const gusts = [
  { left: "8%", top: "56%", delay: 0 },
  { left: "46%", top: "66%", delay: -2.6 },
  { left: "74%", top: "50%", delay: -4.4 }
];

const leaves = [
  { top: "48%", animationDelay: "-2s", animationDuration: "11s" },
  { top: "60%", animationDelay: "-7s", animationDuration: "9s" },
  { top: "54%", animationDelay: "-11s", animationDuration: "13s" },
  { top: "68%", animationDelay: "-4s", animationDuration: "10s" }
];

export function Breeze() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {gusts.map(({ left, top, delay }) => (
        <div key={left} className="absolute opacity-60" style={{ left, top }}>
          <SpriteAnimation name="windGust" seconds={1.6} delay={delay} />
        </div>
      ))}
      {leaves.map((leaf) => (
        <div
          key={leaf.top}
          className="absolute -left-12 animate-leaf"
          style={leaf}
        >
          <SpriteAnimation name="leafTumble" seconds={0.8} />
        </div>
      ))}
    </div>
  );
}
