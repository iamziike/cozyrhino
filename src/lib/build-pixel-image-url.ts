import { buildPixelPaths } from "@/lib/build-pixel-paths";

export function buildPixelImageUrl(rows: string[]) {
  const paths = buildPixelPaths(rows)
    .map(({ color, shape }) => `<path fill="${color}" d="${shape}"/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges">${paths}</svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
