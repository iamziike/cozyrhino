import { palette } from "@/sprites/palette";

function drawPixel(column: number, row: number) {
  return `M${column} ${row}h1v1h-1z`;
}

function drawSymbolInRow(symbol: string, pixels: string, row: number) {
  return [...pixels]
    .map((pixel, column) => (pixel === symbol ? drawPixel(column, row) : ""))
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
