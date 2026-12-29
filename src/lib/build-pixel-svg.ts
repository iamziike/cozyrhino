import { buildPixelPaths } from "@/lib/build-pixel-paths";

export function buildPixelSvg(rows: string[]) {
  const width = rows[0].length;
  const height = rows.length;
  const paths = buildPixelPaths(rows)
    .map(({ color, shape }) => `<path fill="${color}" d="${shape}"/>`)
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${paths}</svg>`;
}
