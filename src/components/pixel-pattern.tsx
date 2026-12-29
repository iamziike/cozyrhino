import { buildPixelSvg } from "@/lib/build-pixel-svg";

type PixelPatternProps = {
  rows: string[];
  className?: string;
};

export function PixelPattern({ rows, className }: PixelPatternProps) {
  const width = `calc(${rows[0].length} * var(--pixel))`;
  const height = `calc(${rows.length} * var(--pixel))`;

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        minWidth: width,
        minHeight: height,
        backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(buildPixelSvg(rows))}")`,
        backgroundSize: `${width} ${height}`
      }}
    />
  );
}
