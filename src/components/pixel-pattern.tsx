import { buildPixelImageUrl } from "@/lib/build-pixel-image-url";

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
        backgroundImage: buildPixelImageUrl(rows),
        backgroundSize: `${width} ${height}`
      }}
    />
  );
}
