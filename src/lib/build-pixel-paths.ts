import { palette } from "@/sprites/palette";

function drawSymbolInRow(symbol: string, pixels: string, row: number) {
  return [...pixels.matchAll(new RegExp(`${symbol}+`, "g"))]
    .map((run) => `M${run.index} ${row}h${run[0].length}v1h-${run[0].length}z`)
    .join("");
}

function drawSymbol(symbol: string, rows: string[]) {
  return rows
    .map((pixels, row) => drawSymbolInRow(symbol, pixels, row))
    .join("");
}

export function buildPixelPaths(rows: string[]) {
  return Object.entries(palette)
    .map(([symbol, color]) => ({ color, shape: drawSymbol(symbol, rows) }))
    .filter(({ shape }) => shape !== "");
}
