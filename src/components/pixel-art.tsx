import { buildPixelPaths } from "@/lib/build-pixel-paths";

type PixelArtProps = {
  rows: string[];
  className?: string;
};

export function PixelArt({ rows, className }: PixelArtProps) {
  const columnCount = rows[0].length;

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${columnCount} ${rows.length}`}
      shapeRendering="crispEdges"
      className={className}
      style={{
        width: `calc(${columnCount} * var(--pixel))`,
        height: `calc(${rows.length} * var(--pixel))`
      }}
    >
      {buildPixelPaths(rows).map(({ color, shape }) => (
        <path key={color} fill={color} d={shape} />
      ))}
    </svg>
  );
}
