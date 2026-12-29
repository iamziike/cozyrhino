const gustStrengths = [0, 0, 0, 0, 1, 2, 1, 2, 2, 1, 2, 1];

function shiftRight(pixels: string, distance: number) {
  const splitAt = pixels.length - distance;
  return pixels.slice(splitAt) + pixels.slice(0, splitAt);
}

function bendRows(rows: string[], strength: number) {
  return rows.map((pixels, row) => {
    const heightAboveRoots = 1 - row / (rows.length - 1);
    return shiftRight(pixels, Math.round(strength * heightAboveRoots ** 1.5));
  });
}

export function bendInWind(rows: string[]) {
  return gustStrengths.map((strength) => bendRows(rows, strength));
}
