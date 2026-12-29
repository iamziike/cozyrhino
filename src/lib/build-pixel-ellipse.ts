function isInsideEllipse(
  column: number,
  row: number,
  width: number,
  height: number
) {
  const horizontal = (column - (width - 1) / 2) / (width / 2);
  const vertical = (row - (height - 1) / 2) / (height / 2);
  return Math.hypot(horizontal, vertical) <= 1;
}

export function buildPixelEllipse(
  width: number,
  height: number,
  symbol: string
) {
  return Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, column) =>
      isInsideEllipse(column, row, width, height) ? symbol : "."
    ).join("")
  );
}
