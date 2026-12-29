// Gusts travel from left to right, so neighbours bend one after the other.
export function getWind(x: number, time: number) {
  const gust = Math.sin((x - time * 58) / 74) * 0.5 + 0.5;
  const swell = Math.sin(time * 0.31) * Math.sin(time * 0.17 + 1) * 0.5 + 0.5;
  const flutter = Math.sin(time * 3.1 + x * 0.21) * 0.08;

  return 0.12 + gust * gust * (0.3 + swell * 0.7) + flutter;
}
