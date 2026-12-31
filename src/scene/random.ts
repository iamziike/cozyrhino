export function randomAt(seed: number, index: number) {
  const value = Math.sin(seed * 127.1 + index * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

export function randomBetween(
  seed: number,
  index: number,
  lowest: number,
  highest: number
) {
  return lowest + randomAt(seed, index) * (highest - lowest);
}

export function clamp(value: number, lowest: number, highest: number) {
  return Math.min(highest, Math.max(lowest, value));
}

export function easeInOut(progress: number) {
  return progress * progress * (3 - 2 * progress);
}

export function getProgress(age: number, start: number, end: number) {
  return clamp((age - start) / (end - start), 0, 1);
}

export function isBlinking(time: number, offset: number) {
  return randomAt(Math.floor(time * 7), offset) > 0.965;
}
