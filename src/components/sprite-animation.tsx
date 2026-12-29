import type { CSSProperties } from "react";
import { type AnimationName, animations } from "@/sprites/animations";

type SpriteAnimationProps = {
  name: AnimationName;
  seconds: number;
  delay?: number;
  className?: string;
};

export function SpriteAnimation({
  name,
  seconds,
  delay = 0,
  className = ""
}: SpriteAnimationProps) {
  const frames = animations[name];
  const columnCount = frames[0][0].length;
  const rowCount = frames[0].length;
  const stripWidth = `calc(${columnCount * frames.length} * var(--pixel))`;

  const style = {
    "--strip-width": stripWidth,
    width: `calc(${columnCount} * var(--pixel))`,
    height: `calc(${rowCount} * var(--pixel))`,
    backgroundImage: `url(/sprites/${name})`,
    backgroundSize: `${stripWidth} 100%`,
    animation: `play-frames ${seconds}s steps(${frames.length}) ${delay}s infinite`
  } as CSSProperties;

  return (
    <span
      aria-hidden="true"
      className={`block shrink-0 ${className}`}
      style={style}
    />
  );
}
