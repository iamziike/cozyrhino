const periods = [
  "sunrise",
  "morning",
  "afternoon",
  "sunset",
  "evening",
  "night"
];

// The layout sends this function to the browser as text, so it can't use anything outside itself.
export function getPeriod(hour: number) {
  if (hour < 5) return "night";
  if (hour < 7) return "sunrise";
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 19) return "sunset";
  if (hour < 21) return "evening";
  return "night";
}

export function getNextPeriod(period: string) {
  return periods[(periods.indexOf(period) + 1) % periods.length];
}
